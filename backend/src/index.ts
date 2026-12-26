import express from "express";
import cors from "cors";

import { createHub } from "./websocket/hub.js";
import { simulator } from "./simulator/simulator.js";
import userRoutes from "./routes/user.route.js";
import matchRoutes from "./routes/match.route.js";
import healthRoute from "./routes/health.route.js";

const app = express();

app.use(express.json());
app.use(cors({credentials : true}))

const server = app.listen(3000);
userRoutes(app);
matchRoutes(app);
healthRoute(app);

const broadcast = createHub(server, simulator.replay.bind(simulator));
simulator.startSimulator(broadcast);
