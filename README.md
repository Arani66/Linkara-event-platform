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

## Quick Start with Supabase (Recommended)

The project uses a shared Supabase database that's already configured with all necessary tables and data. Follow these steps to get your local environment running:

### Step 1: Create Environment File

Navigate to the backend directory and create a `.env` file:

```bash
cd backend
touch .env
```

### Step 2: Add Database Credentials

Open `backend/.env` and add the following configuration:

```env
DATABASE_URL=postgresql://postgres.ayoksuwqjkgrphzepzer:AaqaibSai123@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
PORT=5001
JWT_SECRET=replace_with_secure_secret
```

Then create `ai-backend/.env` (copy from `ai-backend/.env.example`) and make sure these two values match `backend/.env` exactly:

```env
DATABASE_URL=<same as backend/.env>
JWT_SECRET=<same as backend/.env>
AI_BACKEND_PORT=8000
GOOGLE_API_KEY=your_google_api_key_here
```

**Note:** The Supabase database is already set up with all tables, schemas, and sample data. No additional database setup is required!

### Step 3: Navigate Back to Project Root

```bash
cd ..
```

### Step 4: Install Dependencies

Install all dependencies for both backend and frontend:

```bash
npm run install:all
```

### Step 5: Start the Application

Start both backend and frontend servers:

```bash
npm run dev:supabase
```

This will start:
- Backend API on http://localhost:5001
- Frontend app on http://localhost:5000

**You're all set!** Open http://localhost:5000 in your browser to see the application.

---

## Alternative: Local Docker Setup

If you prefer to run a local PostgreSQL database instead of using the cloud Supabase instance:

### Step 1: Configure Environment for Docker

Create `backend/.env` with local database configuration:

```bash
cd backend
touch .env
```

Add the following to `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5002/sdgp
PORT=5001
JWT_SECRET=your_secure_random_string_here
```

Create `ai-backend/.env` as well, and keep `DATABASE_URL` + `JWT_SECRET` identical to `backend/.env`.

### Step 2: Start Docker Database

Navigate back to project root and start the PostgreSQL container:

```bash
cd ..
docker run --rm --name sdgp-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sdgp -p 5002:5432 -d postgres:15
```

### Step 3: Apply Database Schema

Copy and execute the database schema:

```bash
docker cp database/init.sql sdgp-postgres:/init.sql
docker exec -i sdgp-postgres bash -c "until pg_isready -U postgres -d sdgp; do sleep 1; done; psql -U postgres -d sdgp -f /init.sql"
```

### Step 4: Create Admin User (Optional)

```bash
docker exec -i sdgp-postgres psql -U postgres -d sdgp < database/seed_admin.sql
```

### Step 5: Install Dependencies

```bash
npm run install:all
```

### Step 6: Start the Application

```bash
npm run dev
```

This will start both backend and frontend on ports 5001 and 5000 respectively.

**To stop the Docker database:**
```bash
docker stop sdgp-postgres
```

---

## Run Backend and Frontend Separately

If you prefer to run the servers individually:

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
The AI backend requires a `.env` file in `ai-backend/`.

**For Supabase Setup:**
- See Step 2 in "Quick Start with Supabase" section above for the complete configuration

**For Docker Setup:**
- See Step 1 in "Alternative: Local Docker Setup" section above

**Required Variables:**
- `DATABASE_URL` - PostgreSQL connection string (Supabase cloud or local Docker)
- `PORT` - Backend server port (default: 5001)
- `JWT_SECRET` - Secret key for JWT token generation

**AI Backend Required Variables:**
- `DATABASE_URL` - Must match `backend/.env` for shared user/meeting data
- `JWT_SECRET` - Must match `backend/.env` for JWT verification
- `AI_BACKEND_PORT` - AI service port (default: 8000)
- `GOOGLE_API_KEY` - Required for Explorer features

**Important Notes:**
- The `.env` file is **not committed to Git** (it's in `.gitignore`)
- For Supabase: The shared database is already configured with all tables and data
- Never share your `.env` file publicly or commit it to version control
- The app automatically handles SSL configuration for Supabase connections
- Start from `backend/.env.example` and `ai-backend/.env.example` to avoid config drift

## Available NPM Commands

| Command | Description |
|---------|-------------|
| `npm run install:all` | Install dependencies for both backend & frontend |
| `npm run dev:supabase` | Start both backend & frontend with Supabase (recommended) |
| `npm run dev` | Start both backend & frontend with Docker (local database) |
| `npm run dev:backend` | Start backend only on port 5001 |
| `npm run dev:frontend` | Start frontend only on port 5000 |
| `npm run db:start` | Start Docker PostgreSQL container |
| `npm run db:stop` | Stop Docker PostgreSQL container |

## Admin Dashboard

To access the admin dashboard for managing approval requests:

**Admin Credentials:**
- Email: `nimsararavindu123@gmail.com`
- Password: `123`

**Note:** The admin user already exists in the shared Supabase database. If using a local Docker database instead, run the `database/seed_admin.sql` script to create the admin user. For more details about admin features and approval workflows, see [ADMIN_SETUP.md](ADMIN_SETUP.md).

## Booker Agent MVP (Meeting Scheduler)

The AI backend now supports meeting scheduling through the same chat endpoint used by `LinkaraAIWidget`.

### 1) Run the DB migration

Apply:

```bash
database/meeting_scheduler_migration.sql
```

This adds/updates:
- `admin_availability_rules`
- meeting scheduler fields/indexes in `meetings`
- meeting notification fields/indexes in `notifications`
- `communities.primary_admin_id` and `communities.default_meeting_link`

### 2) Start AI backend

```bash
cd ai-backend
pip install -r requirements.txt
python main.py
```

Before starting, ensure `ai-backend/.env` exists and `DATABASE_URL` + `JWT_SECRET` match `backend/.env`.

Chat endpoint remains:
- `POST http://localhost:8000/api/chat`

### 3) Quick chat commands

**Community admin (availability setup):**
- `Set my availability Mon-Fri 9am-5pm, slot 30 mins, link https://meet.google.com/xxx`

**Sponsor (slot suggestions):**
- `Book a meeting for community 1 next week`
- `Schedule a meeting for community 1 Friday afternoon`

**Sponsor (confirm selected slot):**
- `1` (reply with slot number)

**Sponsor (direct datetime booking):**
- `Book a meeting for community 1 tomorrow 3pm agenda: Sponsorship package discussion`

### 4) Expected MVP behavior

- Slot suggestions are returned in a numbered list (Asia/Colombo).
- Booking confirmation includes the meeting link in the same response.
- Admin receives a notification row in `notifications` on successful booking.

### 5) Sanity check script

```bash
python ai-backend/test_booker_sanity.py
```

Expected output:
- `✅ Booker sanity checks passed`

## Troubleshooting

### "Internal Server Error" on Login

**Problem:** Backend can't connect to the database.

**Solutions:**
1. Check your `.env` file exists in `backend/` directory
2. Verify the `DATABASE_URL` matches the one from the setup steps
3. For Supabase: Ensure you copied the complete connection string exactly as shown in Step 2
4. For Docker: Ensure the container is running with `docker ps`
5. Check backend terminal logs for specific error messages
6. If AI chat fails, verify `ai-backend/.env` uses the same `DATABASE_URL` and `JWT_SECRET` as `backend/.env`

### AI Chat Returns 401 / Invalid token

**Problem:** AI proxy is reachable but `/api/ai/chat` returns token signature errors.

**Solution:**
- Ensure `JWT_SECRET` is identical in `backend/.env` and `ai-backend/.env`
- Restart both services after env changes

### AI Chat Returns 500 / Backend Error

**Problem:** AI chat fails because AI backend cannot query the same DB.

**Solution:**
- Ensure `DATABASE_URL` is identical in `backend/.env` and `ai-backend/.env`
- Confirm AI health: `GET http://localhost:5001/api/ai/health`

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
- If using **Supabase** (recommended): The shared database already has all tables. Check your `DATABASE_URL` is correct
- If using **Docker** (local): Run the schema scripts:
  ```bash
  docker exec -i sdgp-postgres psql -U postgres -d sdgp < database/init.sql
  docker exec -i sdgp-postgres psql -U postgres -d sdgp < database/seed_admin.sql
  ```

### Can't Access Application

**Problem:** Can't load http://localhost:5000

**Solution:**
1. Make sure both backend and frontend are running
2. Check if you ran `npm run dev:supabase` (for Supabase) or `npm run dev` (for Docker)
3. Look for error messages in the terminal output
4. Try accessing backend directly: http://localhost:5001/api/auth/signin
5. Check if ports 5000 and 5001 are available (see "Port Already in Use" section)

---

For more help, check the terminal output for specific error messages or open an issue on the repository.

jiwwij
