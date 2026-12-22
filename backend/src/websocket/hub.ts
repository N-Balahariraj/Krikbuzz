import type { Server } from "node:http";
import { WebSocketServer, WebSocket } from "ws";

export function createHub(server: Server, replay: (since: number) => object[]) {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (socket, req) => {
    const params = new URL(req.url ?? "", "http://localhost").searchParams;
    if (params.get("matchId") !== "demo") return socket.close(1008, "unknown match");
    for (const msg of replay(Number(params.get("since")) || 0)) socket.send(JSON.stringify(msg));
  });

  return (msg: object) => {
    const data = JSON.stringify(msg);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) client.send(data);
    }
  };
}