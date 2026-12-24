# Key Decisions and Tradeoffs

Each decision: what we chose, why, and what we give up.

## 1. Next.js as frontend only

- **Choice:** Next.js for pages and UI. All API logic is in a separate Express app.
- **Why:** Clean frontend/backend split. Each part can be built, tested and deployed on its own.
- **Tradeoff:** We don't use Next.js API routes or server actions. Two apps to run instead of one.

## 2. Socket.IO for chat, REST for everything else

- **Choice:** Chat messages go over WebSocket (Socket.IO). Auth, appointments and chat history use REST.
- **Why:** Real-time chat with typing indicators and server push (for example, a booking shows up in every open tab). Socket.IO reconnects by itself and falls back to polling if WebSockets are blocked.
- **Tradeoff:** More moving parts than plain HTTP: connection state and proxy setup. A REST endpoint for messages is kept as well, for testing and as a backup.

## 3. AI extracts, our code decides

- **Choice:** The AI (Groq) only turns text into JSON (intent, service, date, time). Our chat service checks slots, builds replies with real times, and asks the patient to confirm.
- **Why:** AI can make mistakes. Business rules must be predictable and testable. The AI can never book, cancel or change anything by itself.
- **Tradeoff:** Less "magic". The bot is focused on booking, not open conversation.

## 4. Groq with strict JSON output

- **Choice:** Groq with `openai/gpt-oss-120b`, temperature 0, and Structured Outputs in strict mode. Code depends on a small `LlmProvider` interface.
- **Why:** The assessment suggests Mistral, and we built for it first, but its API needed a paid plan for our account (HTTP 402). Groq has a free tier, answers in about 1 second, and its strict mode uses constrained decoding, so every answer matches our JSON schema. The interface keeps the AI swappable and lets tests use a fake provider.
- **Tradeoff:** One provider. If Groq is down or slow, the chat falls back to the booking form, so patients can still book.

## 5. Form fallback

- **Choice:** If the AI fails, is not sure, or the patient is unclear twice, we show a booking form inside the chat, filled with what we already know.
- **Why:** The patient can always finish booking, even when the AI is down.
- **Tradeoff:** Two booking paths to build and test. They share the same API and validation.

## 6. Raw SQL with migrations (no ORM)

- **Choice:** Hand-written SQL migrations and the `pg` driver with small typed repository functions.
- **Why:** Full control over constraints and indexes (like the overlap check). The SQL is easy for reviewers to read.
- **Tradeoff:** More code to write by hand than with an ORM. No automatic type generation from the schema.

## 7. Database blocks double booking

- **Choice:** A PostgreSQL exclusion constraint on `(business_id, time range)` for active appointments.
- **Why:** Checking in code alone has race conditions. Two requests at the same moment could both pass. The database makes it impossible.
- **Tradeoff:** Needs the `btree_gist` extension. The API must turn the database error into a clear `409 SLOT_TAKEN`.

## 8. Separate `chat_messages` table

- **Choice:** One row per message, instead of a JSON array inside `chat_sessions`.
- **Why:** Easy paging, no rewriting a growing JSON field on every message, ready for search and analytics.
- **Tradeoff:** One more table and a join. The current booking draft still lives as JSONB on the session, since it is small and changes often.

## 9. Multi-tenant from day one

- **Choice:** `businesses` table and `business_id` on every main table, taken from the login token.
- **Why:** A SaaS product serves many clinics. Adding this later is painful.
- **Tradeoff:** Every query needs the extra filter. Next step would be PostgreSQL Row Level Security as a second guard.

## 10. JWT in an httpOnly cookie

- **Choice:** Signed JWT stored in an `httpOnly`, `SameSite=Lax`, `Secure` cookie. The same cookie is checked on socket connect.
- **Why:** Page scripts cannot read it, so XSS cannot steal it (unlike `localStorage`). It works for both REST and WebSocket.
- **Tradeoff:** Needs the same domain or careful CORS. We solve this by serving everything through Caddy on one domain. No refresh tokens in this version; the token lasts 7 days.

## 11. In-memory rate limiting

- **Choice:** `express-rate-limit` with memory storage, plus a small per-socket limit for chat messages.
- **Why:** No extra service needed for a single server.
- **Tradeoff:** Limits reset on restart and don't work across many API instances. Redis storage would fix this.

## 12. Docker Compose on one VPS

- **Choice:** Caddy, web, api and Postgres in Docker Compose on an Oracle Cloud ARM server.
- **Why:** Free, no cold starts, full control, WebSockets work fine, one command to deploy.
- **Tradeoff:** One server is a single point of failure. We handle backups and updates ourselves. Images must be built for ARM64.

## 13. Whole replies, not streaming

- **Choice:** The AI reply is sent as one message after a typing indicator.
- **Why:** The AI returns JSON that we must check before showing anything. Replies are short (1–3 seconds).
- **Tradeoff:** No word-by-word typing effect.
