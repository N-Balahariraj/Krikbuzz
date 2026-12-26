import type { Express } from "express";
import { matchActions } from "../controllers/match.controller.js";
import verifyAccessToken from "../middlewares/verifyJWT.js";

export default function matchRoutes(app: Express){
    app.get('/api/matches', matchActions.fetchAllMatches);
    app.get('/api/matches/:id/balls', matchActions.fetchBalls);
    app.get('/api/matches/:id/leaderboard',verifyAccessToken, matchActions.fetchLeaderboard);
    app.post('/api/matches/:id/predictions',verifyAccessToken, matchActions.putPrediction);
}