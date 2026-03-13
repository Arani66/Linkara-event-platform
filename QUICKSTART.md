# 🚀 Quick Start Guide - Admin Dashboard

## Access the Admin Dashboard

**URL**: http://localhost:5000/

**Admin Login Credentials:**
- Email: `nimsararavindu123@gmail.com`
- Password: `123`

## Current Status

✅ Database is running (PostgreSQL on port 5002)
✅ Backend is running (port 5001)
✅ Frontend is running (http://localhost:5000/)
✅ Admin user created and ready
✅ 2 sample approval requests loaded for testing

## Test the System

1. **Open the app**: Navigate to http://localhost:5000/
2. **Sign in**: Click "Sign In" button
3. **Enter credentials**:
   - Email: nimsararavindu123@gmail.com
   - Password: 123
4. **Admin Dashboard loads automatically**
5. **You'll see 2 pending requests:**
   - Community Admin: John Smith from Tech Community Club
   - Sponsor: Sarah Johnson from TechCorp Inc.
6. **Test actions:**
   - Click "Approve" on one request
   - Click "Reject" on another request
   - Watch them disappear from the list

## What You Can Do

### As Main Admin:
- ✅ View all pending approval requests
- ✅ Approve community admin requests
- ✅ Approve sponsor requests
- ✅ Reject any request
- ✅ See detailed information about each requester
- ✅ Sign out securely

### Information Displayed:
- Requester's name and email
- Requested role (with color-coded badge)
- Company name (for sponsors)
- Club name (for community admins)  
- Proof documentation
- Request submission date

## Restart Services (if needed)

```bash
# Stop all services
docker-compose down
# Or Ctrl+C in the terminal windows

# Start database
docker-compose up -d

# Start backend (in new terminal)
cd /workspaces/SDGP/backend && npm run dev

# Start frontend (in new terminal)
cd /workspaces/SDGP/frontend && npm run dev
```

## Re-initialize Database (if needed)

```bash
cd /workspaces/SDGP/backend
node migrate.js
```

This will:
- Create/update database schema
- Create admin user
- Add sample approval requests

## Troubleshooting

**Can't connect to database?**
```bash
docker-compose up -d
sleep 5  # Wait for DB to be ready
```

**Port already in use?**
- Check what's running: `lsof -i :5000` or `lsof -i :5001`
- Kill the process or change ports in config

**Admin login not working?**
- Make sure you ran: `node migrate.js` from backend folder
- Check database is running: `docker ps`

## Documentation

- **Full Setup Guide**: [ADMIN_SETUP.md](ADMIN_SETUP.md)
- **Complete Summary**: [ADMIN_SUMMARY.md](ADMIN_SUMMARY.md)

## Booker Agent (MVP) Quick Test

### 1) Apply migration

Run SQL file:

```bash
database/meeting_scheduler_migration.sql
```

### 2) Start AI backend

Create env files from templates first:

```bash
cp /workspaces/SDGP/backend/.env.example /workspaces/SDGP/backend/.env
cp /workspaces/SDGP/ai-backend/.env.example /workspaces/SDGP/ai-backend/.env
```

Important: keep `DATABASE_URL` and `JWT_SECRET` the same in both files.

```bash
cd /workspaces/SDGP/ai-backend
pip install -r requirements.txt
python main.py
```

### 3) Test from chat widget / API

**Admin command:**
- `Set my availability Mon-Fri 9am-5pm, slot 30 mins, link https://meet.google.com/xxx`

**Sponsor commands:**
- `Book a meeting for community 1 next week`
- Reply with slot number: `1`

### 4) Quick sanity check

```bash
python /workspaces/SDGP/ai-backend/test_booker_sanity.py
```

Expected:
- `✅ Booker sanity checks passed`

---

**Ready to go!** 🎉 
Open http://localhost:5000/ and sign in with the admin credentials above.

klpl