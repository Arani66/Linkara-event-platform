-- ============================================================
-- LINKARA DATABASE INITIALIZATION
-- Merges existing tables with new Linkara platform tables
-- ============================================================

-- Drop new tables if they exist (for clean setup)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS proposals CASCADE;
DROP TABLE IF EXISTS join_requests CASCADE;
DROP TABLE IF EXISTS sponsors CASCADE;
DROP TABLE IF EXISTS communities CASCADE;

-- ============================================================
-- EXISTING TABLES (KEPT AS-IS)
-- ============================================================

-- 1. Users table (EXISTING - Enhanced with new fields)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name TEXT,
  full_name TEXT, -- NEW: Added for consistency
  role TEXT,
  company_name TEXT,
  club_name TEXT,
  proof_of_community TEXT,
  psychographic JSONB,
  interests JSONB,
  is_admin BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  community_id INTEGER, -- NEW: Link to communities
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() -- NEW: For tracking updates
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 2. Approval requests table (EXISTING - KEPT AS-IS)
CREATE TABLE IF NOT EXISTS approval_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  requested_role TEXT NOT NULL,
  company_name TEXT,
  club_name TEXT,
  proof_of_community TEXT,
  psychographic JSONB,
  interests JSONB,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by INTEGER REFERENCES users(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() -- NEW
);

-- 3. Event cards table (EXISTING - KEPT AS-IS)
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

-- ============================================================
-- NEW TABLES (FOR LINKARA PLATFORM)
-- ============================================================

-- 4. Communities table (NEW)
CREATE TABLE IF NOT EXISTS communities (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  admin_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_communities_admin ON communities(admin_id);

-- Add foreign key for users.community_id (after communities exists)
ALTER TABLE users ADD CONSTRAINT IF NOT EXISTS fk_users_community 
  FOREIGN KEY (community_id) REFERENCES communities(id) ON DELETE SET NULL;

-- 5. Join requests table (NEW)
CREATE TABLE IF NOT EXISTS join_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending', -- pending, accepted, rejected
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, community_id)
);

CREATE INDEX idx_join_requests_community ON join_requests(community_id);
CREATE INDEX idx_join_requests_status ON join_requests(status);

-- 6. Sponsors table (NEW)
CREATE TABLE IF NOT EXISTS sponsors (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name TEXT,
  preferred_categories JSONB,
  min_budget DECIMAL(15, 2),
  max_budget DECIMAL(15, 2),
  past_categories JSONB,
  tier TEXT DEFAULT 'basic', -- basic, premium, enterprise
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_sponsors_user ON sponsors(user_id);

-- 7. Proposals table (NEW)
CREATE TABLE IF NOT EXISTS proposals (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  category TEXT,
  budget DECIMAL(15, 2) NOT NULL,
  deadline DATE,
  sponsor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  sponsor_name TEXT,
  status TEXT DEFAULT 'draft', -- draft, sent
  sponsor_decision TEXT DEFAULT 'pending', -- pending, accepted, rejected
  pdf_file_url TEXT,
  last_edited TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_proposals_community ON proposals(community_id);
CREATE INDEX idx_proposals_sponsor ON proposals(sponsor_id);
CREATE INDEX idx_proposals_status ON proposals(status);

-- 8. Events table (NEW)
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  registration_deadline DATE,
  sponsor_name TEXT,
  image_url TEXT,
  is_public BOOLEAN DEFAULT true,
  requires_registration BOOLEAN DEFAULT false,
  max_participants INTEGER,
  pinned BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'upcoming', -- upcoming, registration_closed, today, completed, cancelled
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_events_community ON events(community_id);
CREATE INDEX idx_events_date ON events(event_date);

-- 9. Posts table (NEW)
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
  caption TEXT NOT NULL,
  link TEXT,
  hashtags JSONB,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_posts_community ON posts(community_id);
CREATE INDEX idx_posts_event ON posts(event_id);

-- 10. Meetings table (NEW)
CREATE TABLE IF NOT EXISTS meetings (
  id SERIAL PRIMARY KEY,
  sponsor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  community_admin_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  meeting_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  meet_link TEXT,
  status TEXT DEFAULT 'pending', -- pending, confirmed, cancelled
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (community_admin_id, meeting_date, start_time)
);

CREATE INDEX idx_meetings_sponsor ON meetings(sponsor_id);
CREATE INDEX idx_meetings_admin ON meetings(community_admin_id);

-- 11. Notifications table (NEW)
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- proposal, meeting, system, join_request
  message TEXT NOT NULL,
  related_id INTEGER,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- ============================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_communities_updated_at BEFORE UPDATE ON communities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_join_requests_updated_at BEFORE UPDATE ON join_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sponsors_updated_at BEFORE UPDATE ON sponsors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meetings_updated_at BEFORE UPDATE ON meetings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_cards_updated_at BEFORE UPDATE ON event_cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_requests_updated_at BEFORE UPDATE ON approval_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();