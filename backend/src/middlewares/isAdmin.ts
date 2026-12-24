import type { Request, Response, NextFunction } from "express";

export default function isAdmin(req: Request, res: Response, next: NextFunction){
    if(req.user?.role !== 'admin') {
        return res.status(403).send({message: "Access Denied | Admin only route"});
    }
    next();
}