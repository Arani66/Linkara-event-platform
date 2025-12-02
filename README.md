# SDGP — Minimal PERN Auth Demo

This repository contains a minimal PERN (Postgres, Express, React, Node) authentication example with signup and signin pages.

Structure
- `backend/` — Node + Express API (routes under `/api/auth`)
- `frontend/` — Vite + React app with simple Sign In / Sign Up pages
- `database/init.sql` — SQL to create the `users` table

Quick start (development)

1) Start a Postgres instance (Docker)

```bash
docker run --rm --name sdgp-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sdgp -p 5432:5432 -d postgres:15
```

2) Initialize DB

```bash
psql -h localhost -U postgres -d sdgp -f database/init.sql
```

3) Backend

```bash
cd backend
npm install
# copy .env.example -> .env and edit if necessary
cp .env.example .env
npm run dev
```

4) Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the Vite dev server URL (usually `http://localhost:5173`). The frontend proxies `/api` to `http://localhost:5000` in development.

Notes
- For production, do not use localStorage for tokens; use secure, HttpOnly cookies or another secure approach.
- Replace `JWT_SECRET` in `.env` with a strong secret.# SDGP