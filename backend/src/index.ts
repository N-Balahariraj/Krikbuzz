import express from "express";
import cors from "cors";

import { createHub } from "./websocket/hub.js";
import { replay, startSimulator } from "./simulator/runner.js";
import userRoutes from "./routes/user.route.js";
import matchRoutes from "./routes/match.route.js";

const app = express();

const server = app.listen(3000);
const broadcast = createHub(server, replay);
startSimulator(broadcast);

app.use(express.json());
app.use(cors({credentials : true}))
userRoutes(app);
matchRoutes(app)