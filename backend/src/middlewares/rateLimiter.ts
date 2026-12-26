import type { Request, Response, NextFunction } from "express";

const hits = new Map<string, {start:number, count:number}>();

export default function limitChatRate(req:Request, res:Response, next:NextFunction){

    const key = req.params.id + req.user.id;
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || now - entry.start >= 10_000) {
        hits.set(key, { start: now, count: 1 }); 
        return next();                           
    }
    
    if (entry.count >= 5) {
        return res.status(429).send({ message: "Too many requests" });
    }
    
    entry.count++;
    next();
}