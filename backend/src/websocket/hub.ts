import type { Server } from "node:http";
import { WebSocketServer, WebSocket } from "ws";

export let broadcast: (msg: object) => void = () => {};
export let hasViewers: () => boolean;

export function createHub(server: Server, replay: (since: number) => Promise<object[]>) {

  const wss = new WebSocketServer({ server, path: "/ws" });
  const ready = new WeakSet<WebSocket>();

  hasViewers = () => wss.clients.size > 0;

  wss.on("connection", async (socket, req) => {
    const params = new URL(req.url ?? "", "http://localhost").searchParams;
    const matchId = params.get("matchId");
    const since = Number(params.get("since"));

    socket.on("error", console.error);

    if (matchId != "demo") 
      return socket.close(1008, "unknown match");

    if(!Number.isInteger(since) || since < 0)
      return socket.close(1008, "Invalid 'Since'");

    try { 
      for (const msg of await replay(since)) 
        socket.send(JSON.stringify(msg));

      ready.add(socket);
    } 
    catch (error) {
      console.error(error);
      socket.close(1011, "replay failed");
    }

  });

  broadcast = (msg: object) => {
    const data = JSON.stringify(msg);
    for (const client of wss.clients) {
      if (ready.has(client) && client.readyState === WebSocket.OPEN) 
        client.send(data);
    }
  };

  return broadcast
}