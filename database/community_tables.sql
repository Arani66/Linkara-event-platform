-- Migration: Create community admin tables
-- Run after init.sql

-- 1. Communities
-- One row per community channel, owned by a community_admin user.
-- Created automatically when a community_admin approval request is approved.
CREATE TABLE IF NOT EXISTS communities (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  club_name TEXT NOT NULL,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Community Events
-- Events created by a community admin inside their channel.
-- is_public = true  → visible to general users AND the channel
-- is_public = false → visible only to members of the channel
CREATE TABLE IF NOT EXISTS community_events (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  date DATE,
  time TEXT,
  sponsor TEXT,
  image_url TEXT,
  is_public BOOLEAN DEFAULT true,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Community Posts
-- Posts inside a community channel. Only visible to channel members.
-- event_id is optional — a post can be linked to an event or be standalone.
CREATE TABLE IF NOT EXISTS community_posts (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  event_id INTEGER REFERENCES community_events(id) ON DELETE SET NULL,
  caption TEXT,
  link TEXT,
  hashtags JSONB DEFAULT '[]'::jsonb,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Join Requests
-- Volunteers request to join a community channel.
-- Status flow: pending → accepted | rejected
-- Unique constraint prevents duplicate requests from the same user to the same community.
CREATE TABLE IF NOT EXISTS join_requests (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE (community_id, user_id)
);