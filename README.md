# Krikbuzz Live

A real-time cricket match centre built for Indian fans. Scores update in under a second for everyone, fans who lose network can catch up without missing a ball, and the app feels alive with commentary, predictions, and chat.

## Features

- **Live Score Dashboard** — Real-time score updates via WebSocket (sub-second latency)
- **Ball-by-ball Commentary** — Live commentary feed with AI predictions and analysis
- **Fan Chat** — Real-time chat room per match with presence indicators
- **AI Match Predictions** — Claude-powered match predictions with confidence scores
- **Network Resilience** — Auto state sync on reconnection so fans never miss a ball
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
- Anthropic API key (for AI predictions)

### Option 1: Docker (Recommended)

```bash
# Clone and enter the project
cd "Krikbuzz Live"

# Copy environment variables
cp server/.env.example server/.env
# Edit server/.env and add your ANTHROPIC_API_KEY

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
cp .env.example .env
# Edit .env with your database URL and API keys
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

Krikbuzz Live handles spotty connections gracefully:

1. When a fan loses network, the client buffers messages locally
2. On reconnection, the client rejoins match rooms and requests current state
3. Missed commentary and chat messages are replayed
4. Score updates resume automatically via WebSocket

## AI Predictions

The app integrates with Claude (Anthropic) to generate match predictions:

- Match result predictions with confidence scores
- Top scorer and highest wicket-taker predictions
- Real-time updates as the match progresses

Set `ANTHROPIC_API_KEY` in your server `.env` to enable AI features.

## License

MIT — Built for cricket fans everywhere.
