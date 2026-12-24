# Database

PostgreSQL 16. The schema is plain SQL in [db/migrations](../backend/db/migrations), and demo data is in [db/seeds](../backend/db/seeds).

![Database](diagrams/database-erd.png)

## Tables

| Table             | What it stores                                                                  |
| ----------------- | ------------------------------------------------------------------------------- |
| `businesses`      | One row per clinic (tenant). Has a time zone for opening hours and "today".     |
| `users`           | Patients and staff. Login data and profile.                                     |
| `services`        | What a clinic offers, how long it takes, and the price.                         |
| `business_hours`  | Opening time and closing time for each weekday.                                 |
| `appointments`    | Bookings: who, what, when, status, and where it came from (chat or form).       |
| `chat_sessions`   | One conversation. Holds the current `booking_draft` (what the AI found so far). |
| `chat_messages`   | One row per message in a conversation.                                          |
| `ai_interactions` | Log of every AI call: model, time taken, status, and checked output.            |

Full SQL: [001_init.sql](../backend/db/migrations/001_init.sql)

## Rules the database enforces

We keep important rules in the database, not only in code. Then a bug in the API, or two requests at the same moment, still can't break the data.

| Rule                          | How                                                                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| No double booking             | `EXCLUDE USING gist` on `(business_id, time range)` for `pending` and `confirmed` appointments. Back-to-back slots are fine (`[)` range). Cancelled slots can be booked again. |
| No data mixed between clinics | Composite foreign keys such as `(business_id, user_id) → users(business_id, id)`. An appointment can't point to a user or service from another clinic.                         |
| Email is unique per clinic    | `UNIQUE (business_id, email)` on a `citext` column, so `Demo@x.com` and `demo@x.com` are the same. The same person can join two different clinics.                             |
| Valid values only             | `CHECK` rules for status, role, source, lengths, price ≥ 0, duration 5–480 min, weekday 0–6, `ends_at > starts_at`.                                                            |
| Cancel data stays consistent  | `cancelled_at` is set exactly when status is `cancelled`.                                                                                                                      |
| One service name per clinic   | Unique index on `(business_id, lower(name))`.                                                                                                                                  |
| Fresh `updated_at`            | A trigger sets it on every update.                                                                                                                                             |

The API turns these database errors into clear responses. For example, the overlap error becomes `409 SLOT_TAKEN`.

## Indexing strategy

Every index matches a real query in the app.

| Index                                                                           | Used by                                                                                                            |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `appointments_no_overlap` (GiST)                                                | The double-booking rule. It also speeds up "does this time overlap?" checks.                                       |
| `appointments (business_id, starts_at) WHERE status IN ('pending','confirmed')` | Free-slot search: the active bookings of one clinic on one day. Partial, so cancelled and old rows stay out of it. |
| `appointments (user_id, starts_at DESC)`                                        | "My appointments" list, newest first.                                                                              |
| `chat_sessions (user_id, last_message_at DESC)`                                 | Loading the user's latest conversation.                                                                            |
| `chat_messages (session_id, created_at)`                                        | Loading a conversation in order, and the last 20 messages for the AI.                                              |
| `services (business_id, lower(name))` unique                                    | Matching the service name the AI found, ignoring letter case.                                                      |
| `ai_interactions (session_id)`                                                  | Debugging one conversation.                                                                                        |
| `ai_interactions` BRIN on `created_at`                                          | Time-range reports on a log that only grows. BRIN is tiny compared to a normal B-tree index.                       |

Primary keys, `UNIQUE` rules and `business_hours (business_id, weekday)` already create their own indexes.

## Performance notes

- **UUID keys** (`gen_random_uuid()`) are safe to show in URLs and easy to create anywhere. The cost is bigger indexes than integer keys. At high write volume, UUIDv7 (time-ordered) would keep inserts fast.
- **Messages in their own table** instead of one JSON array per chat. Adding a message is a small insert, not a rewrite of the whole array, and we can page through messages and search them.
- **`booking_draft` is JSONB** because it is small, changes often, and its shape may change. It is always read together with its session.
- **Connection pool** in the API (max 10 by default, `DB_POOL_MAX`). With many API instances, PgBouncer would sit in front of Postgres.
- **Lists are paged** (cursor on `starts_at`), so a user with many bookings doesn't load everything.
- **Times are `timestamptz`** (stored in UTC). Each clinic's time zone is used only to work out opening hours and words like "tomorrow".
- **Growth plan:** partition `ai_interactions` by month and drop old partitions. Move old chats to cold storage. Add read replicas for reports.

## Multi-tenancy

- Every main table has `business_id`. `chat_messages` get it through their session.
- The API takes `business_id` from the login token, never from the request body, and adds it to every query.
- Next step for a real SaaS: PostgreSQL **Row Level Security** as a second guard, so even a missed `WHERE` can't leak data.

## Sample inserts

The full demo data is in [001_demo.sql](../backend/db/seeds/001_demo.sql): 2 clinics, 6 services, opening hours, 3 users, 4 appointments and 1 chat. A short example:

```sql
INSERT INTO businesses (id, name, slug, timezone)
VALUES ('11111111-1111-4111-8111-111111111111', 'CareSlot Family Clinic', 'careslot-clinic', 'Asia/Karachi');

INSERT INTO services (business_id, name, duration_min, price_cents)
VALUES ('11111111-1111-4111-8111-111111111111', 'Dental Cleaning', 45, 400000); -- Rs 4,000 (in paisa)

INSERT INTO appointments (business_id, user_id, service_id, starts_at, ends_at, status, source)
VALUES ('11111111-1111-4111-8111-111111111111', 'c0000000-0000-4000-8000-000000000001',
        'a0000000-0000-4000-8000-000000000002',
        '2027-01-05 14:00+05', '2027-01-05 14:45+05', 'confirmed', 'form');
```

Demo login: `demo@careslot.test` / `Demo@1234`

## Commands

```bash
npm run db:up       # start Postgres in Docker (port 5434)
npm run db:migrate  # apply new migrations
npm run db:seed     # add demo data (safe to run again)
npm run db:reset    # delete everything and start fresh
```

Migrations are plain `.sql` files that run in name order. Each one runs inside a transaction and is recorded in `schema_migrations`. A lock stops two deploys from migrating at the same time. Migrations only go forward: to undo something, we add a new migration.
