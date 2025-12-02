# Backend (Express)

Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env to set DATABASE_URL and JWT_SECRET as needed
```

Run (development)

```bash
npm run dev
```

API Endpoints
- `POST /api/auth/signup` — body: `{ email, password }`
- `POST /api/auth/signin` — body: `{ email, password }`
