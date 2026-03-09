-- ============================================================
-- LINKARA BOOKER AGENT (MVP) SCHEMA MIGRATION
-- Safe for existing databases (idempotent)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------
-- Communities: ensure primary admin + default meeting link exist
-- ------------------------------------------------------------

ALTER TABLE communities
  ADD COLUMN IF NOT EXISTS primary_admin_id INTEGER;

UPDATE communities
SET primary_admin_id = admin_id
WHERE primary_admin_id IS NULL
  AND admin_id IS NOT NULL;

ALTER TABLE communities
  ADD COLUMN IF NOT EXISTS default_meeting_link TEXT;

CREATE INDEX IF NOT EXISTS idx_communities_primary_admin
  ON communities(primary_admin_id);

-- ------------------------------------------------------------
-- Admin availability rules
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS admin_availability_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id INTEGER NOT NULL,
  community_id INTEGER NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_size_minutes INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_availability_rules_admin_community_day
  ON admin_availability_rules(admin_id, community_id, day_of_week);

CREATE UNIQUE INDEX IF NOT EXISTS ux_admin_availability_rules_admin_community_day
  ON admin_availability_rules(admin_id, community_id, day_of_week);

-- ------------------------------------------------------------
-- Meetings (upgrade existing table if already present)
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id INTEGER NOT NULL,
  admin_id INTEGER NOT NULL,
  sponsor_id INTEGER NOT NULL,
  start_datetime TIMESTAMPTZ NOT NULL,
  end_datetime TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,
  status TEXT DEFAULT 'booked',
  agenda TEXT,
  meeting_link TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE meetings ADD COLUMN IF NOT EXISTS admin_id INTEGER;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS start_datetime TIMESTAMPTZ;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS end_datetime TIMESTAMPTZ;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS duration_minutes INTEGER;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS agenda TEXT;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS meeting_link TEXT;

UPDATE meetings
SET admin_id = community_admin_id
WHERE admin_id IS NULL
  AND community_admin_id IS NOT NULL;

UPDATE meetings
SET start_datetime = ((meeting_date::text || ' ' || start_time::text)::timestamp AT TIME ZONE 'Asia/Colombo')
WHERE start_datetime IS NULL
  AND meeting_date IS NOT NULL
  AND start_time IS NOT NULL;

UPDATE meetings
SET end_datetime = ((meeting_date::text || ' ' || end_time::text)::timestamp AT TIME ZONE 'Asia/Colombo')
WHERE end_datetime IS NULL
  AND meeting_date IS NOT NULL
  AND end_time IS NOT NULL;

UPDATE meetings
SET duration_minutes = GREATEST(15, FLOOR(EXTRACT(EPOCH FROM (end_datetime - start_datetime)) / 60)::INTEGER)
WHERE duration_minutes IS NULL
  AND start_datetime IS NOT NULL
  AND end_datetime IS NOT NULL;

ALTER TABLE meetings ALTER COLUMN status SET DEFAULT 'booked';

CREATE INDEX IF NOT EXISTS idx_meetings_admin_start_datetime
  ON meetings(admin_id, start_datetime);

CREATE INDEX IF NOT EXISTS idx_meetings_community_start_datetime
  ON meetings(community_id, start_datetime);

CREATE INDEX IF NOT EXISTS idx_meetings_sponsor_start_datetime
  ON meetings(sponsor_id, start_datetime);

-- ------------------------------------------------------------
-- Notifications (upgrade existing table if already present)
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_meeting_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE notifications ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_meeting_id UUID;

UPDATE notifications
SET title = CASE
  WHEN COALESCE(type, '') = 'meeting' THEN 'Meeting update'
  WHEN COALESCE(type, '') = 'proposal' THEN 'Proposal update'
  WHEN COALESCE(type, '') = 'join_request' THEN 'Join request update'
  ELSE 'Notification'
END
WHERE title IS NULL;

ALTER TABLE notifications
  ALTER COLUMN title SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created
  ON notifications(user_id, is_read, created_at);
