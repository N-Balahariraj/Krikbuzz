# Architecture

```mermaid
flowchart LR
  UI[React client] -->|REST| API[Express API]
  UI <-->|WebSocket| HUB[WS hub]
  SIM[Simulator] --> HUB
  API --> SIM
  API --> DB[(Postgres)]
  SIM --> DB
  SIM --> GEM[Gemini]
  API --> GEM
  API --> GROQ[Groq]
```

One Node process serves REST, WebSocket and the simulator.

## Layout

```
backend/src/
  routes/ controllers/ middlewares/   HTTP layer
  simulator/                          match state, rules, persistence
  websocket/hub.ts                    replay and broadcast
  ai/                                 moderation, commentary, ask
  config/                             database and AI clients
  models/                             SQL schema
frontend/src/
  components/ hooks/ api.ts types/
```

## State and storage

| Data | Where |
| --- | --- |
| Live match and its balls | Server memory |
| Finished matches and balls | Postgres, written in one transaction at match end |
| Users, predictions, leaderboard, chat | Postgres, written as they happen |
| Chat rate limit | Server memory |

Rows for the live match use `match_id = 'demo'`. When it ends, they move to `demo<startSeq>` in the same transaction that saves the match.

On boot, unfinished `demo` predictions, points and chats are deleted, and `seq` continues from the last saved match.

## Simulator

Every 2.5 s it picks a weighted random outcome (run, wide, no-ball, wicket) and applies the rules:

- Wides and no-balls add a run and do not count as legal balls.
- A no-ball gives a free hit, on which a wicket does not count.
- An innings ends at 10 wickets or the over limit; the second also ends when the target is reached.

Each delivery gets the next `seq`, is broadcast, then gets a commentary line.

## Reconnect and replay

1. The client remembers the last `seq` it received.
2. It reconnects with `since=<seq>`.
3. The hub sends saved balls, then live balls, with `seq > since`.
4. Only then is the socket marked ready for broadcasts, so live balls never arrive ahead of the replay.
5. If the client sees `seq` go backwards (server restart), it clears its state and resyncs.

Replay covers balls only, not chat or commentary.

## Predictions

Only the next over is open, so it locks when that over starts. The server rejects any other over, and a unique constraint allows one prediction per fan per over. At over end, one upsert scores every prediction: 10 for the right bucket, 3 for a neighbouring one.

## AI

| Task | Model provider | Guard |
| --- | --- | --- |
| Commentary | Gemini, with fallbacks | Big moments only; never awaited by the simulator; template line on failure |
| Moderation | Gemini | Word list runs first; if the AI fails, the message is allowed |
| Ask the match | Groq, with fallback | See below |

**Preventing invented stats:** code computes the facts (score, overs, run rate, boundaries, runs per over, result) from stored balls. The model receives only those facts and is told not to calculate or guess, to refuse what they don't cover, and to ignore instructions in the question. This limits invention but cannot guarantee it, as answers are not checked afterwards.

## Security

- Passwords hashed with bcrypt
- Role checked on the server for admin routes
- Parameterised SQL through tagged templates

## Known limitations

- A restart loses the match in progress, and `seq` restarts from the last saved match, so numbers can repeat.
- Balls are persisted at match end, not per delivery. If that save fails, the match is lost.
- Replay returns all saved balls after `since`, so `since=0` grows with history.
- One instance only: match state, sockets and rate limits live in memory.
- No automated tests yet.

## Scaling to 100,000 fans

What breaks first: the single process. It holds every socket and sends each message in one loop, and a mass reconnect triggers one database query per client.

Next steps (not implemented):

1. Run the simulator as one separate service.
2. Run many WebSocket instances fed by Redis pub/sub.
3. Cache recent balls so replay skips the database.
4. Move rate limits to Redis.
5. Queue AI moderation and drop slow sockets.