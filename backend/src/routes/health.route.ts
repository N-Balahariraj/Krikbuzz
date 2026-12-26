import type { Express } from "express";
import healthCheck from "../controllers/health.controller.js";

export default function healthRoute(app: Express){
    app.get('/api/health',healthCheck);
}