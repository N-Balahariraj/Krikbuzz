import type { Request, Response } from "express"
import { buildFacts, type ball, type match } from "../simulator/store.js";
import sql from "../config/dbConfig.js"
import { simulator } from "../simulator/simulator.js";
import postgres from "postgres";
import isAbusive from "../ai/moderation.js";
import { broadcast } from "../websocket/hub.js";
import askMatch from "../ai/askMatch.js";

export const matchActions = {
    fetchAllMatches: async function(req: Request, res: Response){
        try{
            const dead = await sql`SELECT * FROM Matches WHERE id <> 'demo'`;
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
            const live = simulator.balls.filter((b)=> b.seq > seq);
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
    },

    fetchLeaderboard: async function(req:Request<{id: string}>, res:Response){
        const match_id = req.params.id;

        try {
            const leaderboard = await sql`
                SELECT 
                    (ROW_NUMBER() OVER (ORDER BY l.points DESC, u.name, u.id))::int AS s_no,
                    (RANK() OVER (ORDER BY l.points DESC))::int AS rank,
                    u.name,l.points,u.id AS user_id 
                FROM Leaderboards l JOIN Users u
                    ON l.user_id = u.id
                WHERE l.match_id = ${match_id}
                ORDER BY s_no
            `;
            return res.status(200).send({leaderboard});
        } 
        catch (error) {
            console.error(error);
            res.status(500).send({message: "Server error"})
        }
    },

    putPrediction: async function(req:Request, res:Response){
        const {innings, over, bucket} = req.body;
        const {id: user_id} = req.user;
        const match_id = req.params.id;

        const isValidInning = innings === 1 || innings === 2;
        const isValidOver = Number.isInteger(over) && over > 0;
        const isValidBucket = bucket === '0-5' || bucket === '6-10' || bucket === '11+';

        if(!isValidInning || !isValidOver || !isValidBucket || match_id !== "demo")
            return res.status(400).send({message: "Bad Request"});

        const next = simulator.nextOver();
        if (!next || innings !== next.innings || over !== next.over) {
            return res.status(409).send({ message: "predictions closed for this over" });
        }

        try {
            await sql`
                INSERT INTO Predictions (user_id, match_id, inning_no, over_no, bucket)
                VALUES (${user_id}, ${match_id}, ${innings}, ${over}, ${bucket})
            `;
            res.status(201).send({message: "Prediction registered"});
        } 
        catch (error) {
              if (error instanceof postgres.PostgresError && error.code === "23505") {
                console.error("Duplicate composite key");
                return res.status(409).send({ message: "duplicate prediction" });
              }
              console.error(error);
              res.status(500).send({message: "prediction not registered"});
        }
    },

    storeChat: async function(req:Request, res:Response){
        const match_id = req.params.id;
        const user_id = req.user.id;
        const {text: chat} = req.body;

        if(match_id !== "demo"){
            return res.status(400).send({message: "Expired match"});
        }

        if(typeof chat !== "string" || !chat.trim() || chat.trim().length > 500){
            return res.status(400).send({message: "Empty chat"});
        }

        const abusive = await isAbusive(chat);

        if(abusive){
            return res.status(422).send({message: "Abusive words found"});
        }

        try {
            const storedChat = await sql`
                INSERT INTO Chats ${sql({match_id, user_id, chat})}
                RETURNING *
            `;
            broadcast({type: "chat", ...storedChat[0], name: req.user.name})
            res.status(201).send({message: "Chat stored"});
        } 
        catch (error) {
            console.error(error);
            res.status(500).send({message: "Server error"});
        }
    },

    askAboutMatch: async function(req: Request, res: Response){
        const id = req.params.id;
        const { question } = req.body;

        if(typeof question !== "string" || !question.trim() || question.length > 300){
            return res.status(400).send({message: "Invalid question"});
        }

        try {
            // Live match: read from memory
            let match: match = simulator.liveMatch;
            let balls: ball[] = simulator.balls;

            // Finished match: read from the database
            if(typeof id === "string" && id !== "demo"){
                [match] = await sql`SELECT * FROM Matches WHERE id = ${id}`;
                if(!match) 
                    return res.status(404).send({message: "Match not found"});
                balls = await sql`SELECT * FROM Balls WHERE match_id = ${id} ORDER BY seq`;
            }
            const facts = buildFacts(match, balls);
            const answer = await askMatch(question, facts);
            res.status(200).send({answer});
        }
        catch (error) {
            console.error(error);
            res.status(503).send({message: "Could not answer right now"});
        }
    }

}