import type { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";
import getTokenSecret from "../utils/tokenSecret.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: any;
  }
}

export default function verifyAccessToken (
  req: Request,
  res: Response,
  next: NextFunction,
){
  if (
    !req.headers.authorization ||
    req.headers.authorization?.split(" ")?.[0] !== "Bearer"
  ) {
    return res.status(401).send({ message: "Invalid Bearer Token" });
  }

  const accessToken = req.headers.authorization?.split(" ")?.[1]!;
  const accessSecret = getTokenSecret("access_token");

  jwt.verify(accessToken, accessSecret, (err, payload) => {
    if (err || !payload || typeof payload === "string") {
      res.status(401).send({ message: "Invalid Bearer Token" });
      return;
    }
    req.user = payload.user;
    next();
  });
};
