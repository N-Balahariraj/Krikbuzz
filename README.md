# Krikbuzz Live

A mobile-first, real-time match centre for a simulated cricket match, with next-over predictions, a leaderboard, moderated fan chat, AI commentary and “Ask the match”.

## Features

- Built-in simulator: one delivery every 2.5 s, two innings, 10 overs by default, loops forever
- WebSocket feed with replay of missed balls (`since=<seq>`)
- JWT auth with `fan` and `admin` roles
- Next-over predictions (`0-5`, `6-10`, `11+`) with a per-match leaderboard
- Live chat: 5 messages per 10 s, word-list and AI moderation
- AI commentary for fours, sixes and wickets; template lines for other balls
- “Ask the match”, answered from computed match facts

## Stack

| Layer | Tech |
| --- | --- |
| Frontend | React 18, TypeScript, Vite |
| Backend | Node, Express 5, `ws`, TypeScript |
| Database | Supabase Postgres (`postgres` client) |
| AI | Gemini (commentary, moderation), Groq (Ask) |

## Setup

Requires Node 22.12+, a Postgres database with SSL (e.g. Supabase), and Gemini and Groq API keys.

### 1. Database

Run the files in `backend/src/models/` in this order:

`users.sql`, `matches.sql`, `balls.sql`, `predictions.sql`, `leaderboards.sql`, `chats.sql`

Then add the live match row. Predictions, chats and leaderboard rows reference it.

```sql
INSERT INTO Matches (id, status, last_seq) VALUES ('demo', 'live', 0);
```

### 2. Backend

Create `backend/.env`:

```env
DATABASE_URL=postgres://...
ACCESS_TOKEN_SECRET=long-random-string
REFRESH_TOKEN_SECRET=another-long-random-string
GEMINI_API_KEY=...
GROQ_API_KEY=...
```

```bash
cd backend
npm install
npm run dev                     # http://localhost:3000
# production: npm run build && npm start
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

For a deployed backend, set `VITE_API_URL=https://your-backend` (no trailing slash) in `frontend/.env`.

### Admin user

Sign up, promote the account, then log in again so the token carries the new role.

```sql
UPDATE Users SET role = 'admin' WHERE email = 'you@example.com';
```

## API

Protected routes need `Authorization: Bearer <token>`. Tokens last 24 h.

| Method | Path | Auth | Body / query | Success |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | – | | `{status:"ok"}` |
| POST | `/api/auth/signup` | – | `{email,password,name}` | 201 `{token,user}` |
| POST | `/api/auth/login` | – | `{email,password}` | `{token,user}` |
| GET | `/api/matches` | – | | `{matches}` |
| GET | `/api/matches/:id/balls` | – | `?since=<seq>` | `{balls}` |
| GET | `/api/matches/:id/leaderboard` | user | | `{leaderboard}` |
| POST | `/api/matches/:id/predictions` | user | `{innings,over,bucket}` | 201 |
| POST | `/api/matches/:id/chat` | user | `{text}` (max 500 chars) | 201 |
| POST | `/api/matches/:id/ask` | user | `{question}` (max 300 chars) | `{answer}` |
| POST | `/api/matches/:id/simulate` | admin | `?overs=<n>` | ends the current match and starts a new one |

The live match id is `demo`. Balls, predictions, chat and simulate work on `demo`; finished matches (`demo<startSeq>`) can be listed, asked about and have their leaderboard read.

Errors: `400` bad input, `401` bad token, `403` wrong credentials or not admin, `409` duplicate or closed prediction, `422` abusive chat, `429` chat too fast.

## WebSocket

`/ws?matchId=demo&since=<seq>`

```json
{"type":"ball","seq":42,"match_id":"demo","inning_no":1,"over_no":7,"ball_no":3,"runs":4,"kind":"run","free_hit":false}
{"type":"commentary","seq":42,"text":"..."}
{"type":"chat","id":"...","user_id":"...","chat":"...","created_at":"..."}
```

Try it:

```bash
npx wscat -c "ws://localhost:3000/ws?matchId=demo&since=0"
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for design decisions and known limitations.