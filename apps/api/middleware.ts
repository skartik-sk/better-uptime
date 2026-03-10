import type { Request, Response, NextFunction } from "express";

export function authmid(req: Request, res: Response, next: NextFunction) {
 const authHeader = req.headers.authorization;
 const userid = authHeader?.split(" ")[1];
 if (!userid) {
  return res.status(401).json({ message: "Unauthorized" });
 }
 req.userId = userid;
 next();
}
