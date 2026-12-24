# Krikbuzz Live

A cricket match centre built for Indian fans, with genuine current scores from CricketData, community chat, predictions, and saved preferences.

## Features

- **Live Score Dashboard** — Current matches and score summaries from CricketData, refreshed every three minutes
- **Ball-by-ball Commentary** — Live commentary feed with AI predictions and analysis
- **Fan Chat** — Real-time chat room per match with presence indicators
- **AI Match Predictions** — Claude-powered match predictions with confidence scores
- **Session-backed Accounts** — Registration, sign-in, sign-out, saved preferences, and password reset
- **Network Recovery** — Match and chat sockets reconnect and reload the latest available state
- **Scorecard** — Full batting and bowling breakdown with extras

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| State | Zustand |
| Real-time | Socket.io (WebSocket) |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Cache | Redis |
| Live scores | CricketData API |
| AI | Claude (Anthropic API) |

## Project Structure

```
Krikbuzz Live/
├── client/              # Next.js frontend
│   ├── src/
│   │   ├── app/         # App router pages
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   ├── lib/         # Utilities & API clients
│   │   └── types/       # TypeScript types
│   ├── public/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── tsconfig.json
├── server/              # Node.js backend
│   ├── src/
│   │   ├── index.js     # App entry point
│   │   ├── routes/      # REST API routes
│   │   ├── sockets/     # Socket.io handlers
│   │   ├── services/    # Business logic
│   │   ├── storage/     # Database schema
│   │   └── utils/       # Utilities
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── shared/              # Shared types between client & server
├── docker-compose.yml   # Multi-service local dev
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- PostgreSQL user/database and a private JWT signing secret (at least 32 characters)
- CricketData API key for genuine current matches ([free account signup](https://cricketdata.org/))
- Anthropic API key (optional; enables generated match insights)
- Resend API key and verified sender address (optional; enables password reset email)

### Option 1: Docker (Recommended)

```bash
# Clone and enter the project
cd "Krikbuzz Live"

# Create the Compose environment file. Set private random POSTGRES_PASSWORD and JWT_SECRET values.
Copy-Item server/.env.example .env
# Edit .env and replace both required placeholders; set CRICKETDATA_API_KEY for genuine live scores.
# AI and password-reset email credentials are optional.

# Start all services
docker-compose up --build
```

Then open:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

### Option 2: Manual Setup

#### Database
```bash
# Create the database
createdb krikbuzz

# Run the schema
psql -d krikbuzz -f server/src/storage/schema.sql
```

#### Backend
```bash
cd server
Copy-Item .env.example .env
# Set DATABASE_URL and JWT_SECRET (a random secret of at least 32 characters).
# Set CRICKETDATA_API_KEY to load real current matches; the provider key stays on the server.
# Set RESEND_API_KEY and EMAIL_FROM to enable password reset email.
# Set ANTHROPIC_API_KEY to enable generated match insights.
# Set COOKIE_SECURE=true when serving over HTTPS in production.
npm install
npm run dev
```

#### Frontend
```bash
cd client
npm install
npm run dev
```

Then open http://localhost:3000

## API Endpoints

Authentication endpoints use an HTTP-only session cookie:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create an account and sign in |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Clear the session |
| GET | `/api/auth/me` | Get the current account |
| PATCH | `/api/auth/preferences` | Save account preferences |
| POST | `/api/auth/forgot-password` | Email a one-hour reset link (requires Resend configuration) |
| POST | `/api/auth/reset-password` | Set a new password with a valid reset token |

Other endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/matches` | List all matches |
| GET | `/api/matches?status=in_progress` | List live matches |
| GET | `/api/matches/:id` | Get match details |
| GET | `/api/matches/:id/score` | Get live score |
| PATCH | `/api/matches/:id/score` | Update match score |
| GET | `/api/matches/:id/commentary` | Get commentary feed |
| POST | `/api/matches/:id/commentary` | Add commentary entry |
| GET | `/api/chat/messages?matchId=...` | Get chat history |
| POST | `/api/chat/messages` | Send chat message |
| GET | `/api/predictions/:matchId` | Get predictions |
| POST | `/api/predictions/:matchId` | Save a prediction |
| GET | `/api/predictions/:matchId/summary` | Get prediction summary |
| GET | `/api/predictions/:matchId/ai` | Generate a match insight (requires `ANTHROPIC_API_KEY`) |
| GET | `/health` | Health check |

## WebSocket Events

**Client → Server:**
- `join_match` — Join a match room for live score updates
- `leave_match` — Leave a match room
- `request_score` — Request latest score
- `join_chat_room` — Join a match chat room
- `send_message` — Send a chat message

**Server → Client:**
- `match_state` — Current match state (on join)
- `score_update` — Live score updates
- `live_update` — Periodic live updates (every second)
- `chat_history` — Recent chat messages (on join)
- `new_message` — New chat message

## Network Resilience

The client reconnects to match and chat Socket.IO namespaces. Match state is requested again after reconnect, chat history is loaded from PostgreSQL, and commentary is refreshed from the API. Offline messages are not queued for later delivery.

## AI Predictions

When `ANTHROPIC_API_KEY` is configured, the server can generate a short match insight from the current score and match details. No fixed/sample text is presented as an AI response. Without a configured key, the UI explains that AI insights are unavailable; community predictions remain available.

Community predictions are stored in PostgreSQL and can be filtered by match.

Password reset emails use the Resend API. Configure both `RESEND_API_KEY` and `EMAIL_FROM` with a verified sender to enable the flow. Until configured, reset requests return an explicit service-configuration error.

## Live Match Data

The app fetches current matches and score summaries from CricketData's `currentMatches` API. Create a free API key at [cricketdata.org](https://cricketdata.org/) and set `CRICKETDATA_API_KEY` in `server/.env` (or the root Compose `.env`). The key is used only by the backend. Responses are cached for three minutes to respect provider request limits. New databases are not seeded with old sample scores; without a key the dashboard explains how to configure the live feed.

## Validation

Run the client checks with `cd client; npm run lint; npm run build`. Run backend checks with `cd server; npm run lint; npm test`. PostgreSQL must be reachable and initialized for full account-persistence and match/chat integration testing. On a new Docker volume, Compose applies `server/src/storage/schema.sql` automatically; when reusing an existing volume, the server applies the authentication-column and reset-token-table migration on startup.

## License

MIT — Built for cricket fans everywhere.
