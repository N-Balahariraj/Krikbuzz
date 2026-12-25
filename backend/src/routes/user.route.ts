import type { Express } from "express";
import { adminActions, userAuthentication } from "../controllers/user.controller.js";
import verifyAccessToken from "../middlewares/verifyJWT.js";
import isAdmin from "../middlewares/isAdmin.js";

export default function userRoutes(app: Express){
    app.post('/api/auth/signup',userAuthentication.signup);
    app.post('/api/auth/login', userAuthentication.login);
    app.post('/api/matches/:id/simulate', verifyAccessToken, isAdmin, adminActions.simulate);
}