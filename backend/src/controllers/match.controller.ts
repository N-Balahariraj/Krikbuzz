import type { Request, Response } from "express"
import sql from "../config/dbConfig.js"

export const matchActions = {
    fetchAllMatches: async function(req: Request, res: Response){
        try{
            const matches = await sql`SELECT * FROM Matches`;
            res.status(200).send({matches})
        }
        catch(err){
            console.error(err);
            res.status(500).send({message: "Internal server error"});
        }
    },

    fetchBalls: async function(req: Request<{id: string}>, res: Response){
        const matchId = req.params.id;
        const seq: number = Number(req.query.since) || 0;

        try{
            const balls = await sql`
                SELECT * FROM Balls
                WHERE match_id = ${matchId} AND seq > ${seq}
                ORDER BY seq ASC
            `;
            res.status(200).send({balls});
        }
        catch(err){
            console.error(err);
            res.status(500).send({message: "Internal server error"});
        }
    }
}