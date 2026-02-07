# SDGP — Minimal PERN Auth Demo

This repository contains a minimal PERN (Postgres, Express, React, Node) authentication example with signup and signin pages.

## Structure
- `backend/` — Node + Express + TypeScript API (routes under `/api/auth`)
- `frontend/` — Vite + React + TypeScript app with Sign In / Sign Up pages
- `database/init.sql` — SQL to create the `users` table

## Port Configuration
- Frontend: http://localhost:5000
- Backend API: http://localhost:5001
- Database: localhost:5002

## Quick Start

### 1. Start the Database
```bash
# Start Postgres container (runs in background on port 5002)
docker run --rm --name sdgp-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sdgp -p 5002:5432 -d postgres:15

# Apply schema
docker cp database/init.sql sdgp-postgres:/init.sql
docker exec -i sdgp-postgres bash -c "until pg_isready -U postgres -d sdgp; do sleep 1; done; psql -U postgres -d sdgp -f /init.sql"

# Create admin user and sample data (optional but recommended)
docker exec -i sdgp-postgres psql -U postgres -d sdgp < database/seed_admin.sql
```

**To stop the database container:**
```bash
docker stop sdgp-postgres
```

### 2. Install Dependencies
```bash
# Install all dependencies (backend + frontend)
npm run install:all
```

### 3. Start Development Servers
```bash
# Start both backend and frontend together
npm run dev
```

This will start:
- Backend on port 5001
- Frontend on port 5000 (with API proxy to backend)

### Alternative: Run Separately

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Environment Variables

The backend uses a `.env` file. Copy from the example:
```bash
cd backend
cp .env.example .env
```

Default values (suitable for local development):
- `PORT=5001`
- `DATABASE_URL=postgresql://postgres:postgres@localhost:5002/sdgp`
- `JWT_SECRET=replace_with_secure_secret`

## Admin Dashboard

To access the admin dashboard for managing approval requests:

**Admin Credentials:**
- Email: `nimsararavindu123@gmail.com`
- Password: `123`

The admin user is created when you run the `database/seed_admin.sql` script (step 1 above). For more details about admin features and approval workflows, see [ADMIN_SETUP.md](ADMIN_SETUP.md).


check the admin pages cause still there is only sponsor
did I take user events
other page is the communities all viwer and acess