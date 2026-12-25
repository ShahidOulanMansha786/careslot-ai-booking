# CareSlot

AI-assisted appointment booking for a clinic. Patients write what they need in their own words ("dental cleaning next Tuesday afternoon"). The assistant finds real free times, and nothing is booked until the patient confirms. A normal booking form is always there as well.

**Live demo:** https://careslot.duckdns.org
**Demo login:** `demo@careslot.test` / `Demo@1234` (or create your own account)

![CareSlot landing page](docs/screenshots/landing.jpg)

## Demo video

A 65 second walkthrough of the live app: landing page, booking by chat, confirming, the dashboard, booking by form and the phone layout.

https://drive.google.com/file/d/1dme3vvSy7n6e54JZmwJYMLwKJLTDt2Ty/view?usp=sharing

## What it does

- **Book by chat.** The patient types a request in English or Roman Urdu. The AI turns it into structured data (service, date, time of day), and our code offers real free times as buttons. The patient taps one, then taps Confirm.
- **Real-time chat.** Socket.IO with a typing indicator and server push. A booking made in one tab shows up in every open tab.
- **Form fallback.** If the AI is down, unsure, or the request is unclear twice, the chat offers a booking form already filled with what it understood. Patients can always finish booking.
- **Manage visits.** Upcoming, past and cancelled lists, with reschedule and cancel.
- **Real data on the public page.** Next free times, fees in PKR and opening hours come from the clinic's diary, in Pakistan time.
- **No double booking.** A PostgreSQL exclusion constraint makes overlapping bookings impossible, even when two requests arrive at the same moment.
- **Multi-tenant model.** Every table is scoped by `business_id`, so one install can serve many clinics.
- **Works on any screen.** Every page is built for phones first.

| Dashboard with the docked chat               | Booking on a phone                                             |
| -------------------------------------------- | -------------------------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Booking form on a phone](docs/screenshots/phone-booking.jpg) |

## How it works

![System architecture](docs/diagrams/system-architecture.png)

- **Frontend:** Next.js (App Router), used only as a frontend. The browser always calls `/api` on its own origin.
- **Backend:** Express in layers (routes, controllers, services, repositories). Every request has zod validation, logging with a request id, and rate limits.
- **Chat:** a Socket.IO namespace with the same httpOnly JWT cookie as the REST API. Replies are queued per chat session so they never arrive out of order.
- **AI:** Groq (`openai/gpt-oss-120b`) with Structured Outputs in strict mode, so every answer matches our JSON schema. **The AI only extracts; our code decides.** It checks the clinic's diary, builds the reply with real times, and books only after the patient presses Confirm. Every AI call is logged to the `ai_interactions` table.
- **Database:** PostgreSQL 16 with hand-written SQL migrations, sample data, indexes and constraints.
- **Hosting:** Docker Compose on an Oracle Cloud ARM64 server. Caddy serves HTTPS and sends `/api` and `/socket.io` to Express, everything else to Next.js.

More detail: [architecture](docs/architecture.md), [AI assistant](docs/ai.md), [database](docs/database.md), [user flows](docs/user-flows.md).

## Tech stack

| Part     | Tech                                                                                        |
| -------- | ------------------------------------------------------------------------------------------- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix UI, TanStack Query, react-hook-form |
| Backend  | Node.js 22, Express 5, Socket.IO, zod, pino, jose (JWT), bcrypt                             |
| Database | PostgreSQL 16 (raw SQL migrations, `btree_gist` exclusion constraint)                       |
| AI       | Groq, `openai/gpt-oss-120b`, strict JSON schema output                                      |
| Tests    | Vitest, Supertest, React Testing Library, Playwright                                        |
| Deploy   | Docker Compose, Caddy, Oracle Cloud (ARM64), DuckDNS                                        |
| Video    | Playwright (recording) and Remotion (editing)                                               |

## Project structure

```
backend/     Express API, Socket.IO, AI integration
  db/        SQL migrations and seed data
  src/       modules (auth, catalog, appointments, chat and more), ai, socket, middleware
  test/      API and service tests
frontend/    Next.js app (pages, components, hooks)
shared/      zod schemas and types used by both sides
e2e/         Playwright end-to-end tests
deploy/      Caddyfile
docs/        architecture, decisions, database, AI, user flows, diagrams
video/       the demo video's recorder and edit
```

## Run locally

Needs Node 22+ and Docker.

```bash
cp .env.example .env      # add a GROQ_API_KEY for the AI chat (free at console.groq.com)
npm install
npm run db:up             # PostgreSQL in Docker on port 5434
npm run db:migrate
npm run db:seed
npm run dev               # API on :4000, web on :3000
```

- Web: http://localhost:3000
- API health: http://localhost:4000/api/v1/healthz
- Demo login: `demo@careslot.test` / `Demo@1234`

Without a Groq key the app still works: the chat offers the booking form instead.

## Tests

```bash
npm test             # 70 backend tests + 22 frontend tests
npm run lint
npm run typecheck
npm run test:e2e     # Playwright, desktop and phone, against a running app
```

`E2E_BASE_URL=https://careslot.duckdns.org npm run test:e2e` runs the same tests against the live site. Each run cancels the visit it books.

## Deploy

On a server with Docker:

```bash
git clone https://github.com/ShahidOulanMansha786/careslot-ai-booking.git
cd careslot-ai-booking
cp .env.production.example .env    # site address, database password, JWT secret, Groq key
docker compose -f docker-compose.prod.yml --profile caddy up -d --build
```

Each deploy runs new migrations and the demo seed (safe to repeat) before the API starts. Only ports 80 and 443 are open; PostgreSQL is not reachable from outside. Caddy gets the HTTPS certificate by itself.

## Key decisions and tradeoffs

| Decision                               | Why                                                                | Tradeoff                                       |
| -------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------- |
| AI extracts, code decides              | Bookings stay predictable and testable; the AI can never act alone | Focused on booking, not open conversation      |
| Groq with strict JSON output           | Free tier, about 1 second replies, answers always match the schema | One provider; the form fallback covers outages |
| Socket.IO for chat, REST for the rest  | Typing indicator, server push, auto reconnect                      | More moving parts than plain HTTP              |
| Double booking blocked in the database | No race conditions between two requests                            | Needs `btree_gist`; errors are mapped to `409` |
| JWT in an httpOnly, SameSite cookie    | Page scripts cannot read the token; works for REST and sockets     | Needs one origin, so Caddy routes both         |
| Raw SQL migrations, no ORM             | Full control over constraints and indexes, easy to review          | More hand-written code                         |
| In-memory rate limits                  | Simple for a single server                                         | Reset on restart; Redis is needed to scale out |

All thirteen decisions, with more reasoning: [docs/decisions.md](docs/decisions.md).

## Assumptions and limits

- One calendar per clinic (no per-doctor schedules yet).
- Patients book for themselves. There are no staff admin screens in this version.
- AI replies arrive whole, with a typing indicator, not word by word.
- One server and one database: right for a demo, not for heavy traffic.

## Assessment checklist

| Requirement                                                | Where                                                                                |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| React/Next.js frontend with embedded chat                  | `frontend/`, chat docked on the dashboard and as a floating widget                   |
| Real-time chat over WebSockets                             | `backend/src/socket/`, `frontend/src/components/chat/`                               |
| Auth with JWT and a booking UI                             | `backend/src/modules/auth/`, `/appointments/new`                                     |
| Express REST API with validation, logging, rate limits     | `backend/src/`, [API overview](docs/architecture.md#7-api-overview)                  |
| LLM extraction, multi-turn chat, form fallback, logging    | `backend/src/ai/`, `backend/src/modules/chat/`, [docs/ai.md](docs/ai.md)             |
| PostgreSQL DDL, sample inserts, indexes, performance notes | `backend/db/`, [docs/database.md](docs/database.md)                                  |
| Multi-tenancy (optional)                                   | `business_id` on every table, composite tenant foreign keys                          |
| Architecture and decisions                                 | [docs/architecture.md](docs/architecture.md), [docs/decisions.md](docs/decisions.md) |
| Live demo                                                  | https://careslot.duckdns.org                                                         |
| Demo video (optional)                                      | [Demo video](#demo-video) above                                                      |
