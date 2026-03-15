-- ============================================================
-- LINKARA DATABASE INITIALIZATION
-- Clean schema with only necessary fields
-- ============================================================

-- Drop new tables if they exist (for clean setup)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS proposals CASCADE;
DROP TABLE IF EXISTS join_requests CASCADE;
DROP TABLE IF EXISTS sponsor_interests CASCADE;
DROP TABLE IF EXISTS sponsors CASCADE;
DROP TABLE IF EXISTS communities CASCADE;
DROP TABLE IF EXISTS sponsorship_listing CASCADE; -- ✅ ADD THIS LINE
DROP TABLE IF EXISTS sponsorship_opportunities CASCADE;

-- ============================================================
-- EXISTING TABLES (KEPT AS-IS)
-- ============================================================

-- 1. Users table (Updated for Many-to-Many Communities)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name TEXT,
  full_name TEXT,
  role TEXT,
  company_name TEXT,
  company_website TEXT,
  vision_mission TEXT,
  club_name TEXT,
  proof_of_community TEXT,
  proof_document_url TEXT,
  psychographic JSONB,
  interests JSONB,
  profile_image_url TEXT,
  is_admin BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  -- ❌ REMOVED: community_id INTEGER (Moved to junction table below!)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 2. Approval requests table (EXISTING - KEPT AS-IS)
CREATE TABLE IF NOT EXISTS approval_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  requested_role TEXT NOT NULL,
  company_name TEXT,
  company_website TEXT,
  vision_mission TEXT,
  club_name TEXT,
  proof_of_community TEXT,
  proof_document_url TEXT,
  psychographic JSONB,
  interests JSONB,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by INTEGER REFERENCES users(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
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

-- 4. Communities table (CLEAN)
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

-- Add foreign key for users.community_id
ALTER TABLE users ADD CONSTRAINT fk_users_community 
  FOREIGN KEY (community_id) REFERENCES communities(id) ON DELETE SET NULL;

-- ==========================================
-- JUNCTION TABLE: Users <-> Communities
-- ==========================================
CREATE TABLE IF NOT EXISTS community_members (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  community_id INTEGER REFERENCES communities(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  PRIMARY KEY (user_id, community_id) -- A user can only join the same community once
);

CREATE INDEX IF NOT EXISTS idx_community_members_user_id ON community_members(user_id);
CREATE INDEX IF NOT EXISTS idx_community_members_community_id ON community_members(community_id);  

-- 5. Join requests table
CREATE TABLE IF NOT EXISTS join_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, community_id)
);

CREATE INDEX idx_join_requests_community ON join_requests(community_id);
CREATE INDEX idx_join_requests_status ON join_requests(status);

-- 6. Sponsors table
CREATE TABLE IF NOT EXISTS sponsors (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name TEXT,
  industry TEXT,
  description TEXT,
  website TEXT,
  contact_email TEXT,
  phone_number TEXT,
  preferred_categories JSONB,
  min_budget DECIMAL(15, 2),
  max_budget DECIMAL(15, 2),
  past_categories JSONB,
  location TEXT,
  tier TEXT DEFAULT 'basic',
  total_sponsored_amount DECIMAL(15, 2) DEFAULT 0,
  events INTEGER DEFAULT 0,
  people_reached TEXT DEFAULT '0',
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_sponsors_user ON sponsors(user_id);

-- Normalize sponsor interests for robust profile editing/querying
CREATE TABLE IF NOT EXISTS sponsor_interests (
  id SERIAL PRIMARY KEY,
  sponsor_id INTEGER NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
  interest TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sponsor_interests_sponsor_id ON sponsor_interests(sponsor_id);
CREATE UNIQUE INDEX IF NOT EXISTS ux_sponsor_interests_sponsor_interest ON sponsor_interests(sponsor_id, interest);

-- ============================================================
-- ✅ ADD ENTIRE SECTION BELOW (6.5. Sponsorship Listing)
-- ============================================================

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 6.5. Sponsorship Listing table (PUBLIC EVENT MARKETPLACE)
CREATE TABLE IF NOT EXISTS sponsorship_listing (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  location TEXT,
  budget_required DECIMAL(15, 2),
  event_date DATE,
  deadline DATE,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  embedding vector(768),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Indexes for sponsorship_listing
CREATE INDEX idx_sponsorship_listing_community ON sponsorship_listing(community_id);
CREATE INDEX idx_sponsorship_listing_category ON sponsorship_listing(category);
CREATE INDEX idx_sponsorship_listing_location ON sponsorship_listing(location);
CREATE INDEX idx_sponsorship_listing_active ON sponsorship_listing(is_active);

-- pgvector index for semantic similarity search
CREATE INDEX idx_sponsorship_listing_embedding 
ON sponsorship_listing USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- ============================================================
-- ✅ END OF NEW SECTION
-- ============================================================

-- 7. Proposals table
CREATE TABLE IF NOT EXISTS proposals (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  category TEXT,
  budget DECIMAL(15, 2) NOT NULL,
  deadline DATE,
  sponsor_id INTEGER REFERENCES sponsors(id) ON DELETE SET NULL,
  sponsor_name TEXT,
  status TEXT CHECK (status IN ('draft', 'sent', 'approved', 'rejected')) DEFAULT 'draft',
  sponsor_decision TEXT CHECK (sponsor_decision IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
  pdf_file_url TEXT,
  last_edited TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_proposals_community ON proposals(community_id);
CREATE INDEX idx_proposals_sponsor ON proposals(sponsor_id);
CREATE INDEX idx_proposals_status ON proposals(status);

-- 8. Events table (CLEAN - Only necessary fields)
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_events_community ON events(community_id);

-- 9. Posts table (CLEAN - Only necessary fields)
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  caption TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_posts_community ON posts(community_id);

-- 10. Meetings table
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
  status TEXT CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (community_admin_id, meeting_date, start_time)
);

CREATE INDEX idx_meetings_sponsor ON meetings(sponsor_id);
CREATE INDEX idx_meetings_admin ON meetings(community_admin_id);

-- 11. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  related_id INTEGER,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- ============================================================
-- In init.sql, replace your existing table 12 block with this.
-- Adds embedding vector column + pgvector index.
-- ============================================================

--12. Sponsorship Opportunities table 
CREATE TABLE IF NOT EXISTS sponsorship_opportunities (
  id SERIAL PRIMARY KEY,
  community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  location TEXT,
  budget_required DECIMAL(15, 2),
  event_date DATE,
  event_time TIME,             
  deadline DATE,
  contact_email TEXT,          
  event_reach TEXT,            
  pdf_url TEXT,                
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  visibility TEXT CHECK (visibility IN ('Public', 'Private')) DEFAULT 'Public',
  embedding vector(768),       -- ✅ ADDED for semantic search
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_sponsorship_opportunities_community ON sponsorship_opportunities(community_id);
CREATE INDEX idx_sponsorship_opportunities_category ON sponsorship_opportunities(category);

-- ✅ pgvector index for semantic similarity search on sponsorship_opportunities
CREATE INDEX idx_sponsorship_opportunities_embedding
ON sponsorship_opportunities USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- ✅ ADDED: If your DB already exists, run this migration instead:
-- ALTER TABLE sponsorship_opportunities ADD COLUMN IF NOT EXISTS embedding vector(768);
-- CREATE INDEX IF NOT EXISTS idx_sponsorship_opportunities_embedding
--   ON sponsorship_opportunities USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

--13. Volunteer bookmarked events
CREATE TABLE IF NOT EXISTS volunteer_bookmarked_events (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, title, event_date)
);

CREATE INDEX idx_volunteer_bookmarked_user ON volunteer_bookmarked_events(user_id);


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

CREATE TRIGGER update_sponsorship_listing_updated_at BEFORE UPDATE ON sponsorship_listing
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column(); -- ✅ ADD THIS LINE
CREATE TRIGGER update_proposals_updated_at BEFORE UPDATE ON proposals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sponsorship_opportunities_updated_at BEFORE UPDATE ON sponsorship_opportunities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sponsor_interests_updated_at BEFORE UPDATE ON sponsor_interests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();