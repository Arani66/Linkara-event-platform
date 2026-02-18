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

### 1. Database Setup

**Using Supabase (Cloud - Recommended):**

The project is configured to use **Supabase** as the cloud PostgreSQL database. The backend is already configured with the Supabase connection.

- Database host: `aws-1-ap-southeast-2.pooler.supabase.com`
- All credentials are in `backend/.env`

**Using Docker (Local):**

If you prefer to run a local database:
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

**With Supabase (Cloud Database):**
```bash
# Start both backend and frontend (no Docker needed)
npm run dev:supabase
```

**With Docker (Local Database):**
```bash
# Start both backend and frontend with local Docker database
npm run dev
```

This will start:
- Backend on port 5001
- Frontend on port 5000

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

The backend requires a `.env` file in the `backend/` directory.

**Current Configuration (Supabase):**
```
DATABASE_URL=postgresql://postgres.ayoksuwqjkgrphzepzer:AaqaibSai123@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
PORT=5001
JWT_SECRET=replace_with_secure_secret
```

**For Local Docker Database:**
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5002/sdgp
PORT=5001
JWT_SECRET=replace_with_secure_secret
```

**Note:** The app automatically handles SSL configuration for Supabase connections.

## Available NPM Commands

| Command | Description |
|---------|-------------|
| `npm run dev:supabase` | Start both backend & frontend with Supabase (cloud database) |
| `npm run dev` | Start both backend & frontend with Docker (local database) |
| `npm run dev:backend` | Start backend only on port 5001 |
| `npm run dev:frontend` | Start frontend only on port 5000 |
| `npm run db:start` | Start Docker PostgreSQL container |
| `npm run db:stop` | Stop Docker PostgreSQL container |
| `npm run install:all` | Install dependencies for both backend & frontend |

## Admin Dashboard

To access the admin dashboard for managing approval requests:

**Admin Credentials:**
- Email: `nimsararavindu123@gmail.com`
- Password: `123`

**Note:** The admin user already exists in the Supabase database. If using a local Docker database, run the `database/seed_admin.sql` script to create the admin user. For more details about admin features and approval workflows, see [ADMIN_SETUP.md](ADMIN_SETUP.md).