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

**Option A: Using Supabase (Cloud - Recommended)**

Follow these steps to set up Supabase on a new computer:

#### Step 1: Get Supabase Connection Details

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project (or create a new one)
3. Go to **Settings** → **Database**
4. Scroll to **Connection String** section
5. Copy the **Connection Pooling** string (starts with `postgresql://`)
6. Replace `[YOUR-PASSWORD]` in the string with your database password

#### Step 2: Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
cd backend
touch .env
```

Add the following content to your `backend/.env` file:

```env
DATABASE_URL=postgresql://postgres.ayoksuwqjkgrphzepzer:AaqaibSai123@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
PORT=5001
JWT_SECRET=replace_with_secure_secret
```

**That's it!** The Supabase credentials are configured and ready to use.

#### Step 3: Import Database Schema (First Time Only)

If this is a fresh Supabase project, you need to create the tables:

1. Go to **SQL Editor** in your Supabase dashboard
2. Click **New Query**
3. Copy the contents of `database/init.sql` from this repo
4. Paste and run the SQL script
5. (Optional) Run `database/seed_admin.sql` to create the admin user

**Or use command line:**
```bash
# Install Supabase CLI if needed
npm install -g supabase

# Connect to your project
psql "postgresql://postgres.[PROJECT-REF]:[PASSWORD]@[HOST]:5432/postgres" < database/init.sql
```

#### Step 4: Proceed to Install Dependencies

Continue with step 2 below.

---

**Option B: Using Docker (Local)**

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

**Configure `.env` for Docker:**
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5002/sdgp
PORT=5001
JWT_SECRET=your_secure_random_string_here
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

The backend requires a `.env` file in the `backend/` directory. **See Step 2 in the Quick Start section above** for detailed setup instructions.

**Important Notes:**
- The `.env` file is **not committed to Git** (it's in `.gitignore`)
- The app automatically handles SSL configuration for Supabase connections
- Never share your `.env` file publicly or commit it to version control
- Contact the project maintainer for production database credentials

**Required Variables:**
- `DATABASE_URL` - PostgreSQL connection string (Supabase or local)
- `PORT` - Backend server port (default: 5001)
- `JWT_SECRET` - Secret key for JWT token generation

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

## Troubleshooting

### "Internal Server Error" on Login

**Problem:** Backend can't connect to the database.

**Solutions:**
1. Check your `.env` file exists in `backend/` directory
2. Verify the `DATABASE_URL` is correct
3. For Supabase: Make sure you replaced `[YOUR-PASSWORD]` with your actual password
4. For Docker: Ensure the container is running (`docker ps`)
5. Check backend logs for specific error messages

### SSL Certificate Error with Supabase

**Problem:** `Error: self-signed certificate in certificate chain`

**Solution:** The app should handle this automatically. If you still see this error:
- Ensure you're using the latest code from this repository
- The `backend/db.ts` file should have SSL configuration for Supabase

### Port Already in Use

**Problem:** `EADDRINUSE: address already in use :::5001` or similar

**Solution:**
```bash
# Kill process on port 5001 (backend)
lsof -ti :5001 | xargs kill -9

# Kill process on port 5000 (frontend)
lsof -ti :5000 | xargs kill -9
```

### Database Tables Don't Exist

**Problem:** Errors about missing tables like "relation 'users' does not exist"

**Solution:**
- You need to run the database schema first
- See "Step 3: Import Database Schema" in the Quick Start section above
- For Supabase: Run the SQL scripts in the Supabase dashboard
- For Docker: The `init.sql` should be automatically executed on first run

### Can't Access Application

**Problem:** Can't load http://localhost:5000

**Solution:**
1. Make sure both backend and frontend are running
2. Check if you ran `npm run dev:supabase` or `npm run dev`
3. Look for error messages in the terminal
4. Try accessing backend directly: http://localhost:5001/api/auth/signin

---

For more help, check the terminal output for specific error messages or open an issue on the repository.