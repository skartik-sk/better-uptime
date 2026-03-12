import { randomUUIDv7 } from "bun";
import type { OutgoingMessages
    , HubOutgoingSignupMessage
    , ValidatorOutgoingMessage

 } from "common/types";

import nacl from "tweetnacl";
import nacl_util from "tweetnacl-util";
import {createKeyPairSignerFromPrivateKeyBytes} from '@solana/kit'

const CALLBACKS: {[callbackId: string]: (data: HubOutgoingSignupMessage

) => void} = {}

let validatorId: string | null = null;

async function main() {
    const keypair = await createKeyPairSignerFromPrivateKeyBytes(
        Uint8Array.from(JSON.parse(process.env.PRIVATE_KEY!))
    );
    const ws = new WebSocket("ws://localhost:8081");

    ws.onmessage = async (event) => {
        const data: OutgoingMessages
         = JSON.parse(event.data);
        if (data.type === 'signup') {
            CALLBACKS[data.data.callbackId]?.(data.data)
            delete CALLBACKS[data.data.callbackId];
        } else if (data.type === 'validator') {
            await validateHandler(ws, data.data, keypair.keyPair);
        }
    }
keypair.signMessages
    ws.onopen = async () => {

        const callbackId = randomUUIDv7();
        CALLBACKS[callbackId] = (data: HubOutgoingSignupMessage

        ) => {
            validatorId = data.validatorId;
        }
        const signedMessage = await signMessage(`Signed message for ${callbackId}, ${keypair.keyPair.publicKey}`, keypair.keyPair);

        ws.send(JSON.stringify({
            type: 'signup',
            data: {
                callbackId,
                ip: '127.0.0.1',
                publicKey: keypair.keyPair.publicKey,
                signedMessage,
            },
        }));
    }
}

async function validateHandler(ws: WebSocket, { url, callbackId, websiteId }: ValidatorOutgoingMessage
    , keypair: CryptoKeyPair) {
        
    console.log(`Validating ${url}`);
    const startTime = Date.now();
    const signature = await signMessage(`Replying to ${callbackId}`, keypair);

    try {
        const response = await fetch(url);
        const endTime = Date.now();
        const latency = endTime - startTime;
        const status = response.status;

        console.log(url);
        console.log(status);
        ws.send(JSON.stringify({
            type: 'validate',
            data: {
                callbackId,
                status: status === 200 ? 'Good' : 'Bad',
                latency,
                websiteId,
                validatorId,
                signedMessage: signature,
            },
        }));
    } catch (error) {
        ws.send(JSON.stringify({
            type: 'validate',
            data: {
                callbackId,
                status:'Bad',
                latency: 1000,
                websiteId,
                validatorId,
                signedMessage: signature,
            },
        }));
        console.error(error);
    }
}

async function signMessage(message: string, keypair: CryptoKeyPair) {
    const messageBytes = nacl_util.decodeUTF8(message);
    const signature = nacl.sign.detached(messageBytes, new Uint8Array(await crypto.subtle.exportKey('raw', keypair.privateKey)));

    return JSON.stringify(Array.from(signature));
}

main();

setInterval(async () => {

}, 10000);