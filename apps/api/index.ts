import express from "express"
import type {Request,Response} from "express"
import { prismaClient } from "db/client"
import { authmid } from "./middleware"
import cors from 'cors'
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
app.listen(8080);
