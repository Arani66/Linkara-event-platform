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

-- Initialize event_cards table for EventCard component
CREATE TABLE IF NOT EXISTS event_cards (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  location TEXT,
  event_date DATE,
  event_time TEXT,
  image_url TEXT,
  club_name TEXT,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  is_hidden BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
