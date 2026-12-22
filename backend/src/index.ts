import sql from "./config/dbConfig.js";
import express from "express";
import { createHub } from "./websocket/hub.js";
import { replay, startSimulator } from "./simulator/runner.js";

const app = express();
const server = app.listen(3000);
const broadcast = createHub(server, replay);
startSimulator(broadcast);