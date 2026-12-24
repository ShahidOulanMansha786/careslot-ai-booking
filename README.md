# CareSlot

AI-assisted appointment booking for clinics. Patients chat with an assistant (or use a simple form) to book, move and cancel appointments.

> Work in progress. Full setup guide, live demo and video links will be added here.

## Stack

| Part     | Tech                                         |
| -------- | -------------------------------------------- |
| Web      | Next.js, TypeScript, Tailwind CSS, shadcn/ui |
| API      | Node.js, Express, Socket.IO, TypeScript      |
| Database | PostgreSQL                                   |
| AI       | Mistral (switchable to Groq)                 |
| Deploy   | Docker Compose, Caddy, Oracle Cloud          |

## Docs

- [Architecture](docs/architecture.md)
- [Database](docs/database.md)
- [AI assistant](docs/ai.md)
- [User flows](docs/user-flows.md)
- [Key decisions and tradeoffs](docs/decisions.md)

## Run locally

Needs Node 22+ and Docker.

```bash
cp .env.example .env
npm install
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/api/v1/healthz
- Demo login: `demo@careslot.test` / `Demo@1234`
