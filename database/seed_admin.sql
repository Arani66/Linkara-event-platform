-- ============================================================
-- LINKARA SEED DATA - Test Accounts & Sample Data
-- Password for all accounts: "123"
-- ============================================================

-- ============================================================
-- 1. PLATFORM ADMIN
-- ============================================================
INSERT INTO users (email, password_hash, full_name, first_name, role, is_admin, is_approved)
VALUES (
  'nimsararavindu123@gmail.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'Main Admin',
  'Main Admin',
  'platform_admin',
  true,
  true
)
ON CONFLICT (email) DO UPDATE 
SET 
  password_hash = '$2b$10$kThXe3wiON9efcRX4U8dEOovY4dbKHx3OBt3Q10JVtlELRXt1ww6q',
  is_admin = true,
  is_approved = true,
  role = 'platform_admin';

-- ============================================================
-- 2. APPROVED COMMUNITY ADMIN (for immediate testing)
-- Email: testadmin@example.com
-- Password: 123
-- ============================================================
INSERT INTO users (email, password_hash, full_name, first_name, role, club_name, is_approved)
VALUES (
  'testadmin@example.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'Test Admin',
  'Test Admin',
  'community_admin',
  'IEEE Student Branch',
  true
)
ON CONFLICT (email) DO UPDATE
SET 
  password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  role = 'community_admin',
  is_approved = true;

-- Rotaract Admin
INSERT INTO users (email, password_hash, full_name, first_name, role, club_name, is_approved)
VALUES (
  'iitrot.admin@test.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'IIT Rotaract Admin',
  'Rotaract Admin',
  'community_admin',
  'IIT Rotaract Club',
  true
)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i', role = 'community_admin', is_approved = true;

-- Toastmasters Admin
INSERT INTO users (email, password_hash, full_name, first_name, role, club_name, is_approved)
VALUES (
  'iittoast.admin@test.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'IIT Toastmasters Admin',
  'Toastmasters Admin',
  'community_admin',
  'IIT Toastmasters',
  true
)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i', role = 'community_admin', is_approved = true;  

-- ============================================================
-- 3. CREATE COMMUNITY FOR TEST ADMIN
-- ============================================================
INSERT INTO communities (name, description, admin_id, member_count)
SELECT 
  'IEEE Student Branch',
  'Technology and innovation community',
  u.id,
  0
FROM users u
WHERE u.email = 'testadmin@example.com'
ON CONFLICT DO NOTHING;

-- Create community for Rotaract Admin
INSERT INTO communities (name, description, admin_id, member_count)
SELECT 
  'IIT Rotaract Club',
  'Rotaract community service club',
  u.id,
  0
FROM users u
WHERE u.email = 'iitrot.admin@test.com'
ON CONFLICT DO NOTHING;

-- Create community for Toastmasters Admin
INSERT INTO communities (name, description, admin_id, member_count)
SELECT 
  'IIT Toastmasters',
  'Public speaking and leadership club',
  u.id,
  0
FROM users u
WHERE u.email = 'iittoast.admin@test.com'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 4. PENDING APPROVAL REQUESTS
-- ============================================================

-- Pending Community Admin
INSERT INTO users (email, password_hash, full_name, first_name, role, club_name, proof_of_community, is_approved)
VALUES (
  'communityadmin1@example.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'John Smith',
  'John',
  'community_admin',
  'Tech Community Club',
  'Community registration certificate #12345',
  true
)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i';

-- Create community for communityadmin1
INSERT INTO communities (name, description, admin_id, member_count)
SELECT 
  'Tech Community Club',
  'Technology and innovation community',
  u.id,
  0
FROM users u
WHERE u.email = 'communityadmin1@example.com'
ON CONFLICT DO NOTHING;

-- Approved Sponsor 1 (for testing)
INSERT INTO users (email, password_hash, full_name, first_name, role, company_name, is_approved)
VALUES (
  'sponsor1@example.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'Sarah Johnson',
  'Sarah',
  'sponsor',
  'TechCorp Inc.',
  true
)
ON CONFLICT (email) DO UPDATE
SET 
  password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  role = 'sponsor',
  is_approved = true;

-- Create sponsor profile for sponsor1
INSERT INTO sponsors (user_id, company_name, preferred_categories, min_budget, max_budget, tier)
SELECT 
  u.id,
  'TechCorp Inc.',
  '["Technology", "Innovation", "Startup"]'::jsonb,
  40000,
  180000,
  'gold'
FROM users u
WHERE u.email = 'sponsor1@example.com'
ON CONFLICT DO NOTHING;

-- Create approval requests (only if none exist for this user+role)
INSERT INTO approval_requests (user_id, requested_role, company_name, club_name, proof_of_community, status)
SELECT 
  u.id,
  'community_admin',
  NULL,
  'Tech Community Club',
  'Community registration certificate #12345',
  'pending'
FROM users u
WHERE u.email = 'communityadmin1@example.com'
  AND NOT EXISTS (
    SELECT 1 FROM approval_requests ar WHERE ar.user_id = u.id AND ar.requested_role = 'community_admin'
  );


-- ============================================================
-- 5. APPROVED SPONSOR (for testing proposals)
-- Email: sponsor2@example.com
-- Password: 123
-- ============================================================
INSERT INTO users (email, password_hash, full_name, first_name, role, company_name, is_approved)
VALUES (
  'sponsor2@example.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'Green Earth Sponsor',
  'Green',
  'sponsor',
  'Green Earth Inc.',
  true
)
ON CONFLICT (email) DO UPDATE
SET 
  password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  role = 'sponsor',
  is_approved = true;

-- Create sponsor profile
INSERT INTO sponsors (user_id, company_name, preferred_categories, min_budget, max_budget, tier)
SELECT 
  u.id,
  'Green Earth Inc.',
  '["Technology", "Innovation", "Education"]'::jsonb,
  50000,
  200000,
  'premium'
FROM users u
WHERE u.email = 'sponsor2@example.com'
ON CONFLICT DO NOTHING;


-- ============================================================
-- APPROVED SPONSOR 3 (for testing multiple sponsors)
-- Email: sponsor3@example.com
-- Password: 123
-- ============================================================
INSERT INTO users (email, password_hash, full_name, first_name, role, company_name, is_approved)
VALUES (
  'sponsor3@example.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'Tech Innovators Sponsor',
  'Tech',
  'sponsor',
  'Tech Innovators Ltd.',
  true
)
ON CONFLICT (email) DO UPDATE
SET 
  password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  role = 'sponsor',
  is_approved = true;

-- Create sponsor profile
INSERT INTO sponsors (user_id, company_name, preferred_categories, min_budget, max_budget, tier)
SELECT 
  u.id,
  'Tech Innovators Ltd.',
  '["Education", "Workshop", "Conference"]'::jsonb,
  30000,
  150000,
  'enterprise'
FROM users u
WHERE u.email = 'sponsor3@example.com'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 6. VOLUNTEERS (for join requests)
-- Email: volunteer1@example.com, volunteer2@example.com
-- Password: 123
-- ============================================================
INSERT INTO users (email, password_hash, full_name, first_name, role, is_approved)
VALUES
  ('volunteer1@example.com', '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i', 'Alice Chen', 'Alice', 'volunteer', true),
  ('volunteer2@example.com', '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i', 'Bob Martinez', 'Bob', 'volunteer', true)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i';

-- ============================================================
-- USER ROLE TEST ACCOUNTS (user = volunteer)
-- Email: user1@example.com, user2@example.com
-- Password: 123
-- ============================================================
INSERT INTO users (email, password_hash, full_name, first_name, role, is_approved)
VALUES
  ('user1@example.com', '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i', 'Diana User', 'Diana', 'user', true),
  ('user2@example.com', '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i', 'Evan User', 'Evan', 'user', true)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
    role = 'user',
    is_approved = true;

-- ============================================================
-- VOLUNTEER TEST ACCOUNT
-- Email: volunteer3@example.com
-- Password: 123
-- ============================================================

INSERT INTO users (
  email,
  password_hash,
  full_name,
  first_name,
  role,
  is_approved
)
VALUES (
  'volunteer3@example.com',
  '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  'Charlie Volunteer',
  'Charlie',
  'volunteer',
  true
)
ON CONFLICT (email) DO UPDATE
SET 
  password_hash = '$2b$10$5Lj/wgFxn4tr4ZuQDU9jTOqc6CYmzECyagHYeYlEg9MVI93PN350i',
  role = 'volunteer',
  is_approved = true;

-- ============================================================
-- 7. SAMPLE EVENTS (UPDATED - Only necessary fields)
-- ============================================================
INSERT INTO events (community_id, title, description, is_public)
SELECT 
  c.id,
  'AI Workshop 2025',
  'A hands-on workshop covering the basics of machine learning and neural networks.',
  true
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

INSERT INTO events (community_id, title, description, is_public)
SELECT 
  c.id,
  'Hackathon Night',
  'A 12-hour hackathon open to all members. Teams of 3-5 encouraged.',
  false
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

INSERT INTO events (community_id, title, description, is_public)
SELECT 
  c.id,
  'Tech Talk: Cloud Computing',
  'An industry expert talks about modern cloud architecture and DevOps practices.',
  true
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 8. SAMPLE POSTS (UPDATED - Only necessary fields)
-- ============================================================
INSERT INTO posts (community_id, caption, description)
SELECT 
  c.id,
  'AI Workshop Announcement',
  'Excited to announce our upcoming AI Workshop! Register now to secure your spot.'
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

INSERT INTO posts (community_id, caption, description)
SELECT 
  c.id,
  'Hackathon Night Coming Up',
  'Hackathon Night is coming up! Start thinking about your project ideas and form your teams.'
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 9. SAMPLE PROPOSALS
-- ============================================================
INSERT INTO proposals (community_id, event_name, category, budget, deadline, sponsor_id, status, sponsor_decision)
SELECT 
  c.id,
  'Tech Fest 2026',
  'Technology',
  75000,
  '2026-03-15',
  (SELECT id FROM users WHERE email = 'sponsor2@example.com'),
  'sent',
  'pending'
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

INSERT INTO proposals (community_id, event_name, category, budget, deadline, status, sponsor_decision)
SELECT 
  c.id,
  'Hackathon 2026',
  'Technology',
  50000,
  '2026-04-01',
  'draft',
  'pending'
FROM communities c
WHERE c.name = 'IEEE Student Branch'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 10. SAMPLE JOIN REQUESTS (pending)
-- ============================================================
INSERT INTO join_requests (community_id, user_id, status)
SELECT 
  c.id, 
  u.id, 
  'pending'
FROM communities c
CROSS JOIN users u
WHERE c.name = 'IEEE Student Branch' 
  AND u.email IN ('volunteer1@example.com', 'volunteer2@example.com')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 11. SAMPLE NOTIFICATIONS
-- ============================================================
INSERT INTO notifications (user_id, type, message, is_read)
SELECT 
  u.id,
  'join_request',
  'Alice Chen requested to join your community',
  false
FROM users u
WHERE u.email = 'testadmin@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO notifications (user_id, type, message, is_read)
SELECT 
  u.id,
  'join_request',
  'Bob Martinez requested to join your community',
  false
FROM users u
WHERE u.email = 'testadmin@example.com'
ON CONFLICT DO NOTHING;