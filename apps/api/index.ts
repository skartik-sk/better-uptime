import express from "express"
import type {Request,Response} from "express"
import { prismaClient } from "db/client"
import { authmid } from "./middleware"
import cors from 'cors'
            import {
                address,
                airdropFactory,
    appendTransactionMessageInstructions,
    createKeyPairSignerFromPrivateKeyBytes,
    createSolanaRpc,
    createSolanaRpcSubscriptions,
    createTransactionMessage,
    getSignatureFromTransaction,
    lamports,
    pipe,
    sendAndConfirmTransactionFactory,
    setTransactionMessageFeePayerSigner,
    setTransactionMessageLifetimeUsingBlockhash,
    signTransactionMessageWithSigners,
    getBase64EncodedWireTransaction, // Added import

} from '@solana/kit';
import { getTransferSolInstruction } from "@solana-program/system"
 
const app = express()
app.use(express.json())
app.use(cors())

app.post("/api/v1/website",authmid,async (req: Request, res: Response) => {
    const userId = req.userId;
    const {url,name}=req.body;
const data = await prismaClient.website.create({
        data:{
            userId:userId,
            name,
            url:url
        }
    })
    res.json({
        id:data.id
    })
})


app.get("/api/v1/website/status",authmid, async(req: Request, res: Response) => {
    const websiteId = req.query.websiteId! as string;
    const userId = req.userId;
    const data= await prismaClient.website.findFirst({
        where:{
            id:websiteId,
            userId:userId,
            disabled:false
        },
        include:
        {
            ticks:true
        }
    })
    res.json({
        data:data
    })
  
})

app.get("/api/v1/website",authmid, async(req: Request, res: Response) => {
  const user = req.userId;
  const websitedata = await prismaClient.website.findMany({
where:{
    userId:user,
    disabled:false
},
include:{
    ticks:true
}
  })
  res.json({
    website:websitedata
  })
})

app.delete("/api/v1/website",authmid,async (req: Request, res: Response) => {
const websiteId = req.body.websiteId as string;
const userId = req.userId;
// First verify ownership, then soft-delete
const website = await prismaClient.website.findFirst({
    where: { id: websiteId, userId: userId, disabled: false }
});
if (!website) {
    res.status(404).json({ message: "Website not found" });
    return;
}
await prismaClient.website.update({
    where:{  
        id:websiteId,
        userId:userId
    },
    data:{
        disabled:true
    }
})
res.json({
    message:"Deleted Successfully" 
})
})



app.post("/api/v1/payout/:validatorId", async (req, res) => {
  const validatorId = req.params.validatorId;

  // 1. Lock: Check eligibility and set payoutInProgress atomically
  const locked = await prismaClient.validator.updateMany({
    where: {
      id: validatorId,
      payoutInProgress: false,
      pendingAmount: { gt: 0 },
    },
    data: { payoutInProgress: true },
  });

  if (locked.count === 0) {
    return res.status(409).json({ message: "Payout already in progress or nothing to pay" });
  }

  try {
    const validator = await prismaClient.validator.findUnique({ where: { id: validatorId } });
    if (!validator) {
      // Release lock if data inconsistency
      await prismaClient.validator.update({ where: { id: validatorId }, data: { payoutInProgress: false } });
      return res.status(404).json({ message: "Validator not found" });
    }

    const rpc = createSolanaRpc("http://localhost:8899");
    const sender = await createKeyPairSignerFromPrivateKeyBytes
    ( Uint8Array.from(JSON.parse(process.env.PRIVATE_KEY!)));
    const recipient = validator.publicKey

    const transferAmount = lamports(BigInt(validator.pendingAmount));

    const transferInstruction = getTransferSolInstruction({
      source: sender,
      destination: address(recipient),
      amount: transferAmount
    });

    const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();
    
    const transactionMessage = pipe(
      createTransactionMessage({ version: 0 }),
      (tx) => setTransactionMessageFeePayerSigner(sender, tx),
      (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
      (tx) => appendTransactionMessageInstructions([transferInstruction], tx),
    );

    // 2. Get Signature BEFORE submitting
    const signedTransaction = await signTransactionMessageWithSigners(transactionMessage);
    const signature = getSignatureFromTransaction(signedTransaction);
    const serializedTx = getBase64EncodedWireTransaction(signedTransaction);

    // 3. Save Payout Record (Pending)
    // Assumes Payout model exists. If not, strictly add it to schema.prisma
    await prismaClient.payout.create({
      data: {
        validatorId: validator.id,
        signature: signature,
        amount: validator.pendingAmount.toString(),
        status: 'Pending'
      }
    });

    // 4. Send Transaction (Fire and forget, handled by poller)
    await rpc.sendTransaction(serializedTx, { encoding: 'base64' }).send();

    return res.json({ 
        message: `Payout initiated. Signature: ${signature}`, 
        status: "Processing" 
    });

  } catch (error) {
    console.error("Payout initiation failed:", error);
    // Release lock on immediate failure
    await prismaClient.validator.update({
      where: { id: validatorId },
      data: { payoutInProgress: false },
    });
    return res.status(500).json({ message: "Payout initiation failed" });
  }
});


// 5. Background Poller
const rpc = createSolanaRpc("http://localhost:8899");

setInterval(async () => {
    try {
        const pendingPayouts = await prismaClient.payout.findMany({
            where: { status: 'Pending' },
            take: 50
        });

        for (const payout of pendingPayouts) {
            const signature = payout.signature;
            const statusResponse = await rpc.getSignatureStatuses([signature as any]).send();
            const status = statusResponse.value[0];

            if (status && status.confirmationStatus === 'finalized') {
                if (status.err) {
                    console.log(`Transaction ${signature} failed on-chain.`);
                    // Mark as failed, release lock, do NOT deduct balance
                    await prismaClient.$transaction([
                        prismaClient.payout.update({
                            where: { id: payout.id },
                            data: { status: 'Failed' }
                        }),
                        prismaClient.validator.update({
                            where: { id: payout.validatorId },
                            data: { payoutInProgress: false }
                        })
                    ]);
                } else {
                    console.log(`Transaction ${signature} succeeded.`);
                    // Success: Mark success, deduct balance, release lock
                    await prismaClient.$transaction([
                        prismaClient.payout.update({
                            where: { id: payout.id },
                            data: { status: 'Success' }
                        }),
                        prismaClient.validator.update({
                            where: { id: payout.validatorId },
                            data: { 
                                pendingAmount: 0, // Reset balance
                                payoutInProgress: false 
                            }
                        })
                    ]);
                }
            } else {
                // Check for expiry (simplified: if created > 2 mins ago and not found, fail it)
                const processingTime = Date.now() - new Date(payout.createdAt).getTime();
                if (processingTime > 120000 && !status) { // 2 mins timeout
                     await prismaClient.$transaction([
                        prismaClient.payout.update({
                            where: { id: payout.id },
                            data: { status: 'Failed' }
                        }),
                        prismaClient.validator.update({
                            where: { id: payout.validatorId },
                            data: { payoutInProgress: false }
                        })
                    ]);
                }
            }
        }
    } catch (e) {
        console.error("Poller error", e);
    }
}, 10 * 1000); // Poll every 10 seconds

app.listen(8080);
