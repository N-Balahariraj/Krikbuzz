import type { Request, Response } from "express";
import sql from "../config/dbConfig.js";

export default async function healthCheck(_:Request, res:Response){
    try {
        const [date] = await sql`SELECT NOW()`;

        if(!date || !date.now)
            return res.status(500).send({status: "not ok"});

        res.status(200).send({status: "ok"});
    } 
    catch (error) {
        console.log("Health check failed");
        console.error(error);
        res.status(500).send({status: "not ok"});
    }
} 