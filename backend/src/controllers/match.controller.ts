import type { Request, Response } from "express"
import sql from "../config/dbConfig.js"
import { simulator } from "../simulator/simulator.js";

export const matchActions = {
    fetchAllMatches: async function(req: Request, res: Response){
        try{
            const dead = await sql`SELECT * FROM Matches`;
            const live = simulator.liveMatch;
            res.status(200).send({matches: [...dead, live]})
        }
        catch(err){
            console.error(err);
            res.status(500).send({message: "Internal server error"});
        }
    },

    fetchBalls: async function(req: Request<{id: string}>, res: Response){
        const matchId = req.params.id;
        const seq: number = Number(req.query.since) || 0;

        if(matchId !== 'demo')
            return res.status(400).send({message: "No such match exist"});

        try{
            const dead = await sql`
                SELECT * FROM Balls
                WHERE seq > ${seq}
                ORDER BY seq ASC
            `;
            const live = simulator.balls;
            const balls = [...dead, ...live].map((b)=>({
                type: 'ball', 
                ...b, 
                match_id: 'demo'
            }));
            res.status(200).send({balls});
        }
        catch(err){
            console.error(err);
            res.status(500).send({message: "Internal server error"});
        }
    }
}