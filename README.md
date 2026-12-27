# Krikbuzz Live
 
A mobile-first, real-time match centre for a simulated cricket match, with next-over predictions, a leaderboard, moderated fan chat, AI commentary and “Ask the match”.
 
## Live demo

| | URL |
| --- | --- |
| Web app (Netlify) | https://krikbuzz-bhr.netlify.app |
| API (Render) | https://krikbuzz-yiz0.onrender.com |
| Health check | https://krikbuzz-yiz0.onrender.com/api/health |

The API runs on Render. If it has been idle, the first request can take up to a minute.

## Test users

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@mail.com` | `admin` |
| Fan | `test1@gmail.com` | `tester1` |
| Fan | `test2@gmail.com` | `tester2` |

These are demo accounts for evaluation only.

## How to try it

1. Open the web app and log in as `test1@gmail.com`. The live match is already running.
2. Pick a bucket for the next over. Points appear on the leaderboard when that over ends.
3. Log in as `test2@gmail.com` in a private window and chat between the two. Six quick messages show the rate limit.
4. In “Ask Match”, try “What is the score?”.
5. Click the bell and allow notifications to get wicket alerts. Click it again to turn them off.
6. Restart the match as admin (API only):

```bash
# log in and copy "token" from the response
curl -X POST https://krikbuzz-yiz0.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mail.com","password":"admin"}'

curl -X POST "https://krikbuzz-yiz0.onrender.com/api/matches/demo/simulate?overs=5" \
  -H "Authorization: Bearer PASTE_TOKEN"
```

## Features
 
**Match centre**
- Built-in simulator: one delivery every 2.5 s, two innings, 10 overs by default, loops forever
- Live scoreboard: score, wickets, overs, balls left, run rate, target and required rate
- Ball-by-ball strip with the newest ball first
- Commentary line for the latest ball (AI for fours, sixes and wickets)
- Live / reconnecting status, with automatic replay of missed balls
 
**Fans**
- Sign up, log in and log out; the session survives a refresh
- Next-over predictions (`0-5`, `6-10`, `11+`) with an over-progress bar and a per-match leaderboard showing your rank and points
- Live chat with word-list and AI moderation, limited to 5 messages per 10 s with a countdown ring
- “Ask the match”, answered from computed match facts
- Web Push notifications for wickets; the bell button turns them on and off
- Login prompts over predictions, chat and Ask for guests
 
**Interface**
- Three colour themes (mint, rose, dawn), each in light and dark mode
  - Tap or click the sun/moon button to switch light and dark
  - Swipe across it, or scroll the mouse wheel over it, to change theme
  - The choice is remembered
- Responsive layouts for phone, tablet and desktop; on phones the panels expand into dialogs
- Escape closes dialogs; reduced-motion preference is respected
 
**Admin**
- `simulate` ends the current match and starts a new one with a chosen number of overs
 
## Stack
 
| Layer | Tech |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, plain CSS, `lucide-react` |
| Backend | Node, Express 5, `ws`, TypeScript |
| Notifications | Web Push (`web-push`), service worker |
| Database | Supabase Postgres (`postgres` client) |
| Hosting | Netlify (frontend), Render (backend), Supabase (database) |
| AI | Gemini (commentary, moderation), Groq (Ask) |
 
## Setup
 
Requires Node 22.12+, a Postgres database with SSL (e.g. Supabase), and Gemini and Groq API keys.
 
### 1. Database
 
Run the files in `backend/src/models/` in this order:
 
`users.sql`, `matches.sql`, `balls.sql`, `predictions.sql`, `leaderboards.sql`, `chats.sql`, `push.sql`
 
Then add the live match row. Predictions, chats and leaderboard rows reference it.
 
```sql
INSERT INTO Matches (id, status, last_seq) VALUES ('demo', 'live', 0);
```
 
### 2. Backend
 
Generate the push keys with `npx web-push generate-vapid-keys`, then create `backend/.env`:
 
```env
DATABASE_URL=postgres://...
ACCESS_TOKEN_SECRET=long-random-string
REFRESH_TOKEN_SECRET=another-long-random-string
GEMINI_API_KEY=...
GROQ_API_KEY=...
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:you@example.com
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
 
Create `frontend/.env`:
 
```env
VITE_API_URL=http://localhost:3000        # your https:// backend URL when deployed, no trailing slash
VITE_VAPID_PUBLIC_KEY=...                 # same public key as the backend
```
 
### Deploying
 
- **Backend (Render):** root `backend`, build `npm install && npm run build`, start `npm start`. Add the backend variables. Use the Supabase **Session pooler** connection string, since Render has no outbound IPv6.
- **Frontend (Netlify):** base directory `frontend`, build `npm run build`, publish directory `frontend/dist`. Add both `VITE_` variables before building.
- Don't run a local backend against the production database: startup clears live predictions, points and chat.
 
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
| POST | `/api/push/subscribe` | user | Push subscription JSON | 201 |
| POST | `/api/matches/:id/simulate` | admin | `?overs=<n>` | ends the current match and starts a new one |
 
The live match id is `demo`. Balls, predictions, chat and simulate work on `demo`; finished matches (`demo<startSeq>`) can be listed, asked about and have their leaderboard read.
 
Errors: `400` bad input, `401` bad token, `403` wrong credentials or not admin, `409` duplicate or closed prediction, `422` abusive chat, `429` chat too fast.
 
## WebSocket
 
`/ws?matchId=demo&since=<seq>`
 
```json
{"type":"ball","seq":42,"match_id":"demo","inning_no":1,"over_no":7,"ball_no":3,"runs":4,"kind":"run","free_hit":false}
{"type":"commentary","seq":42,"text":"..."}
{"type":"chat","id":"...","user_id":"...","chat":"...","created_at":"...","name":"..."}
```
 
Try it:
 
```bash
npx wscat -c "ws://localhost:3000/ws?matchId=demo&since=0"
```
 
See [ARCHITECTURE.md](ARCHITECTURE.md) for design decisions and known limitations.