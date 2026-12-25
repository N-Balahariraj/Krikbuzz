import type { Request, Response } from "express";
import getTokenSecret from "../utils/tokenSecret.js";
import sql from "../config/dbConfig.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { simulator } from "../simulator/simulator.js";

export const userAuthentication = {

  signup: async function (req: Request, res: Response) {
    const { name, email, password } = req.body;

    if(!name || !email || !password)
      return res.status(400).send({message: "Incomplete fields"});

    try {
      const [user] = await sql`SELECT * FROM Users WHERE email = ${email} LIMIT 1`;

      if (user) {
        res
          .status(409)
          .send({ message: "The user already exist, try logging in" });
        return;
      }

      const [newUser] = await sql` 
        INSERT INTO Users (email, name, password_hash)
        VALUES (${email}, ${name}, ${await bcrypt.hash(password, 10)})
        RETURNING id, email, name, role, points
      `;

      if (!newUser) {
        res.status(500).send({ message: "Server error. Try again later" });
        return;
      }

      const accessToken = jwt.sign(
        { user: newUser }, 
        getTokenSecret("access_token"), 
        { expiresIn: "24h" }
      );

      res.status(201).send({
        token: accessToken,
        user: newUser
      });
    } 
    catch (error: unknown) {
      console.error(error);
      res.status(500).send({ message: "Server error. Try again later" });
    }
  },

  login: async function (req: Request, res: Response) {
    const { email, password } = req.body;

    if(!email || !password)
      return res.status(400).send({message: "Incomplete fields"});

    try {
      const [user] = await sql`SELECT * FROM Users WHERE email = ${email} LIMIT 1`;

      if (!user) {
        res
          .status(403)
          .send({ message: "Invalid email or password" });
        return;
      }

      const {password_hash, created_at, ...safeUser} = user

      const validPass = await bcrypt.compare(password, password_hash);

      if (!validPass) {
        return res.status(403).send({ message: "Invalid email or password" });
      }

      const accessToken = jwt.sign(
        { user: safeUser } , 
        getTokenSecret("access_token"), 
        { expiresIn: "24h" }
      );

      res.status(200).send({
        token: accessToken,
        user: safeUser
      });
    } 
    catch (error: unknown) {
      console.error(error);
      res.status(500).send({ message: "Server error. Try again later" });
    }
  },

};

export const adminActions = {

  simulate: function (req: Request, res: Response){
    const {id: matchId} = req.params;
    const overs = Number(req.query.overs) || 10;

    if(matchId !== "demo")
      return res.status(404).send({message: "No such match exist"});

    if(!Number.isInteger(overs) || overs <= 0)
      return res.status(400).send({message: "Invalid Overs"});

    if(simulator.gameOver || simulator.balls.length <= 0)
      return res.status(409).send({message: "Try again in a moment"});

    simulator.overs = overs;
    simulator.endMatch();
    
    res.status(200).send({message: "Simulation Successful"});
  },

}
