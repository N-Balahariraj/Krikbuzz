import type { Express } from "express";
import { matchActions } from "../controllers/match.controller.js";

export default function matchRoutes(app: Express){
    app.get('/api/matches', matchActions.fetchAllMatches);
    app.get('/api/matches/:id/balls', matchActions.fetchBalls);
}