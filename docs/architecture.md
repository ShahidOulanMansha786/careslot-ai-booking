# Architecture (High-Level Design)

> Diagrams are made with draw.io. Editable sources are in [diagrams/](diagrams/) (`.drawio` files). Open them at [app.diagrams.net](https://app.diagrams.net) or with the VS Code "Draw.io Integration" extension.

## 1. What we are building

A web app for a clinic. Patients sign up, chat with an AI assistant, and book appointments.
The chat lives **inside the page** (an embedded widget). If the AI cannot understand the request, the patient gets a simple form instead.

Main goals:

- Clean split between frontend and backend
- Simple, clear API and database
- AI helps with understanding text, but **business rules and the database stay in our code**
- Ready for many clinics (multi-tenant), even though the demo uses one

## 2. System overview

![System architecture](diagrams/system-architecture.png)

| Part              | Job                                                                        |
| ----------------- | -------------------------------------------------------------------------- |
| **Web** (Next.js) | Pages and UI only. No API routes and no database access.                   |
| **API** (Express) | REST endpoints, Socket.IO chat, business rules, auth, AI calls.            |
| **PostgreSQL**    | Users, clinics, services, appointments, chats, AI logs.                    |
| **Caddy**         | One public address. Free HTTPS. Sends each request to the right container. |
| **Groq**          | Reads the patient's message and returns booking details as JSON.           |

Because Caddy serves web and API from **the same domain**, the login cookie works without cross-site problems.

## 3. Backend design

### 3.1 Modules

![Backend modules](diagrams/backend-modules.png)

Rules:

- Each module has **routes → controller → service → repository**.
- Only **repositories** write SQL.
- The **AI** module has **no database access**. It takes text in and gives checked JSON back.
- The **chat** service is the only place that connects AI output with booking rules.
- Shared types and validation (zod) live in `shared/`, so the frontend and backend use the same rules.

### 3.2 Request pipeline (REST)

![Request pipeline](diagrams/request-pipeline.png)

All errors have the same shape:

```json
{ "error": { "code": "SLOT_TAKEN", "message": "This time is already booked.", "details": {} } }
```

### 3.3 Multi-tenancy

- Every main table has a `business_id`.
- The `business_id` comes from the user's login token, **never from the request body**.
- Every query filters by `business_id` (and by `user_id` for personal data).
- If a user asks for something that is not theirs, they get **404**, so we don't reveal that it exists.

## 4. Frontend design

```
frontend/src/
  app/                     pages: /, /login, /signup, /dashboard, /appointments, /appointments/new
  components/landing/      header, request box, next free times, how it works, fees and hours
  components/chat/         ChatProvider, ChatPanel, ChatWidget, MessageBubble, Composer,
                           TypingIndicator, BookingConfirmCard
  components/booking/      BookingForm, ServicePicker, DayPicker, SlotPicker
  components/appointments/ list, card, reschedule and cancel dialogs
  components/brand/        logo mark, arch photo frame, confirmed seal
  components/ui/           buttons, inputs, dialog and other small parts (Radix based)
  lib/api.ts               typed fetch, sends the cookie, turns errors into one shape
  lib/socket.ts            Socket.IO client with reconnect
  hooks/                   useSession, useAppointments, usePublic (TanStack Query)
```

| Kind of state                                         | Tool                                 |
| ----------------------------------------------------- | ------------------------------------ |
| Server data (appointments, services, user)            | TanStack Query                       |
| Chat conversation (messages, typing, draft, fallback) | `useReducer` in `ChatProvider`       |
| Forms                                                 | react-hook-form + shared zod schemas |
| Socket connection                                     | Opened and owned by `ChatProvider`   |

## 5. Main flows

### 5.1 Sign up

![Sign up](diagrams/seq-signup.png)

On every page load the web app calls `GET /auth/me`. If it gets 401, it shows the login page.

### 5.2 Book an appointment by chat

![Book by chat](diagrams/seq-chat-booking.png)

- The AI **never saves anything**. The patient must click **Confirm**.
- The booking endpoint checks everything again, even data that came from the AI.
- The database blocks overlapping bookings, so two people cannot book the same time.

### 5.3 Fallback to form

![Form fallback](diagrams/seq-form-fallback.png)

The patient can also open the form at any time with **"Use a form instead"**.

### 5.4 Chat states

![Chat states](diagrams/chat-states.png)

## 6. Data model

![Database](diagrams/database-erd.png)

- **No double booking:** a database rule stops two active appointments from overlapping in the same clinic.
- **Messages in their own table**, not one big JSON field. This makes paging, search and analytics easy.
- **Times are stored in UTC** (`timestamptz`). Each clinic has a time zone, used for "today", "tomorrow" and opening hours.
- **Free slots** = opening hours minus booked times, in 15-minute steps, long enough for the chosen service.

Full details (SQL, rules, indexes, performance notes): [database.md](database.md).

## 7. API overview

Base path: `/api/v1`

| Area         | Endpoints                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth         | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`                                                                                             |
| Catalog      | `GET /clinic` (time zone, currency, hours, services), `GET /availability?serviceId=&date=&excludeId=`                                                                      |
| Appointments | `POST /appointments`, `GET /appointments`, `GET /appointments/:id`, `PATCH /appointments/:id`, `POST /appointments/:id/cancel`                                             |
| Chat         | `GET /chat/session` (current, or start one), `POST /chat/sessions` (new chat), `GET /chat/sessions`, `GET /chat/sessions/:id/messages`, `POST /chat/sessions/:id/messages` |
| Health       | `GET /healthz`                                                                                                                                                             |

Socket.IO events (namespace `/chat`, login cookie checked on connect):

| Direction       | Event               | Data                                                                  |
| --------------- | ------------------- | --------------------------------------------------------------------- |
| client → server | `session:join`      | `{ sessionId }` + ack                                                 |
| client → server | `message:send`      | `{ sessionId, text, clientId }` + ack with the saved message          |
| server → client | `assistant:typing`  | `{ sessionId, typing }`                                               |
| server → client | `message:new`       | message; `metadata` can hold slots, a draft, confirm or form fallback |
| server → client | `booking:confirmed` | the new appointment (sent to all of the user's tabs)                  |

The REST message endpoint and the socket event use **the same chat service**, so both behave the same. If WebSockets are blocked, the web app sends messages over REST instead. After a reconnect it reloads the latest messages, so nothing is missed. Socket messages are rate-limited per connection (8 per 20 seconds). Errors come back in the ack as `{ ok: false, error: { code, message } }`.

## 8. Deployment

![Deployment](diagrams/deployment.png)

- Live at https://careslot.duckdns.org (a free DuckDNS name). Caddy gets and renews a Let's Encrypt certificate by itself.
- Caddy sends `/api` and `/socket.io` to Express and everything else to Next.js, so the browser sees one origin and the session cookie stays first-party.
- Images are built on the server itself (ARM64), with `docker compose -f docker-compose.prod.yml --profile caddy up -d --build`.
- Only ports 80 and 443 are open. PostgreSQL is not public.
- Database migrations run on each deploy, before the API starts.
- Secrets live in a `.env` file on the server only.

## 9. Security summary

- Passwords hashed with bcrypt.
- JWT in an **httpOnly, SameSite** cookie, so page scripts cannot read it.
- The same cookie is checked when the socket connects.
- All SQL uses parameters (no string building).
- Input checked with zod on every endpoint and socket event.
- Rate limits: general, login/sign up (stricter), chat/AI (strictest).
- Helmet headers, CORS allow list, body size limit.
- Logs hide passwords, cookies, tokens and most of each email address.
- AI output is treated as **data only**. It can never trigger an action by itself.

## 10. Assumptions and limits

- One calendar per clinic (no separate doctors yet).
- Patients book for themselves. No staff admin screens in this version.
- Rate limits are in memory, so they reset on restart and only work for one API instance. Redis would fix this.
- AI replies arrive in one piece (no word-by-word streaming), with a typing indicator meanwhile.
- One server and one database. Fine for a demo, not for high traffic.

More reasoning behind these choices: [decisions.md](decisions.md). Screen-by-screen flows: [user-flows.md](user-flows.md).
