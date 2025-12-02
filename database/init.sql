-- Initialize users table for simple auth
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name TEXT,
  role TEXT,
  company_name TEXT,
  club_name TEXT,
  proof_of_community TEXT,
  psychographic JSONB,
  interests JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
