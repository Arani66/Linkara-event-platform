-- 1. Add created_by string to events1 to track who made the event for calendar colors
ALTER TABLE events1 ADD COLUMN IF NOT EXISTS created_by INTEGER REFERENCES users(id) ON DELETE SET NULL;

-- 2. Drop the redundant calendar_events table since we are unifying everything into events1
DROP TABLE IF EXISTS calendar_events CASCADE;
