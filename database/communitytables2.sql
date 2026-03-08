CREATE TABLE IF NOT EXISTS communities (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  club_name TEXT NOT NULL,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events1 (
    id SERIAL PRIMARY KEY,
    community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    date DATE NOT NULL,
    time TEXT,
    location TEXT,
    access TEXT DEFAULT 'Public',
    category TEXT,
    description TEXT,
    image_urls TEXT[],        -- store URLs of images
    document_urls TEXT[],     -- store URLs of documents
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts1 (
    id SERIAL PRIMARY KEY,
    caption TEXT NOT NULL,
    label TEXT,
    link TEXT,
    image_urls TEXT[],       -- store uploaded image URLs
    document_urls TEXT[],    -- store uploaded document URLs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);