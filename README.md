# SDGP — Minimal PERN Auth Demo

This repository contains a minimal PERN (Postgres, Express, React, Node) authentication example with signup and signin pages.

Structure
- `backend/` — Node + Express API (routes under `/api/auth`)
- `frontend/` — Vite + React app with simple Sign In / Sign Up pages
- `database/init.sql` — SQL to create the `users` table

# SDGP — Quick Start

Run these three commands in separate terminals to start the services for development:


1) Database
```bash
# Start Postgres container (runs in background on port 5002)
docker run --rm --name sdgp-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sdgp -p 5002:5432 -d postgres:15

# Apply schema
docker cp database/init.sql sdgp-postgres:/init.sql
docker exec -i sdgp-postgres bash -c "until pg_isready -U postgres -d sdgp; do sleep 1; done; psql -U postgres -d sdgp -f /init.sql"
```
```bash
#To stop the database container: 
docker stop sdgp-postgres
```
2) Backend

```bash
cd /workspaces/SDGP/backend

# install dependencies (first time only)
npm install

# copy env example and edit if you want secrets, or leave as the defaults for local dev
cp .env.example .env
# optionally edit .env to set JWT_SECRET or DATABASE_URL

# run backend in dev mode (nodemon)
npm run dev
```

3) Frontend

```bash
cd /workspaces/SDGP/frontend

# install deps (first time only)
npm install

# start Vite and bind to host so remote/browser can access
npm run dev -- --host
```

