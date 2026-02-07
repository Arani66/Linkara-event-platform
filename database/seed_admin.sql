-- Create the main admin user
-- Email: nimsararavindu123@gmail.com
-- Password: 123
-- The password hash is for '123' with bcrypt salt rounds 10
INSERT INTO users (email, password_hash, first_name, role, is_admin, is_approved, created_at)
VALUES (
  'nimsararavindu123@gmail.com',
  '$2b$10$kThXe3wiON9efcRX4U8dEOovY4dbKHx3OBt3Q10JVtlELRXt1ww6q',
  'Main Admin',
  'admin',
  true,
  true,
  NOW()
)
ON CONFLICT (email) DO UPDATE 
SET 
  password_hash = '$2b$10$kThXe3wiON9efcRX4U8dEOovY4dbKHx3OBt3Q10JVtlELRXt1ww6q',
  is_admin = true,
  is_approved = true,
  role = 'admin';

-- ============================================================
-- Sample pending users (for testing the approval flow)
-- ============================================================

-- Sample Community Admin Request (pending — needs approval)
INSERT INTO users (email, password_hash, first_name, role, club_name, proof_of_community, is_approved)
VALUES (
  'communityadmin1@example.com',
  '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK',
  'John Smith',
  NULL,
  'Tech Community Club',
  'Community registration certificate #12345',
  false
)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK';

-- Sample Sponsor Request (pending — needs approval)
INSERT INTO users (email, password_hash, first_name, role, company_name, is_approved)
VALUES (
  'sponsor1@example.com',
  '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK',
  'Sarah Johnson',
  NULL,
  'TechCorp Inc.',
  false
)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK';

-- Approval requests for the pending users above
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
AND NOT EXISTS (SELECT 1 FROM approval_requests ar WHERE ar.user_id = u.id);

INSERT INTO approval_requests (user_id, requested_role, company_name, club_name, proof_of_community, status)
SELECT 
  u.id,
  'sponsor',
  'TechCorp Inc.',
  NULL,
  'Business registration document',
  'pending'
FROM users u
WHERE u.email = 'sponsor1@example.com'
AND NOT EXISTS (SELECT 1 FROM approval_requests ar WHERE ar.user_id = u.id);

-- ============================================================
-- Already-approved community admin (for testing the dashboard
-- immediately without having to manually approve someone first)
-- Email: testadmin@example.com
-- Password: 123
-- ============================================================

INSERT INTO users (email, password_hash, first_name, role, club_name, is_approved)
VALUES (
  'testadmin@example.com',
  '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK',
  'Test Admin',
  'community_admin',
  'IEEE Student Branch',
  true
)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK',
    role = 'community_admin',
    is_approved = true;

-- Create the community for the test admin
INSERT INTO communities (user_id, club_name)
SELECT u.id, 'IEEE Student Branch'
FROM users u
WHERE u.email = 'testadmin@example.com'
AND NOT EXISTS (SELECT 1 FROM communities c WHERE c.user_id = u.id);

-- ============================================================
-- Sample events for the test community
-- ============================================================

INSERT INTO community_events (community_id, title, description, date, time, sponsor, is_public, is_pinned)
SELECT 
  c.id,
  'AI Workshop 2025',
  'A hands-on workshop covering the basics of machine learning and neural networks.',
  '2025-03-15',
  '2:00 PM',
  'TechCorp Inc.',
  true,
  true
FROM communities c
JOIN users u ON c.user_id = u.id
WHERE u.email = 'testadmin@example.com'
AND NOT EXISTS (SELECT 1 FROM community_events ce WHERE ce.community_id = c.id AND ce.title = 'AI Workshop 2025');

INSERT INTO community_events (community_id, title, description, date, time, sponsor, is_public, is_pinned)
SELECT 
  c.id,
  'Hackathon Night',
  'A 12-hour hackathon open to all members. Teams of 3-5 encouraged.',
  '2025-04-02',
  '6:00 PM',
  'StartupHub',
  false,
  false
FROM communities c
JOIN users u ON c.user_id = u.id
WHERE u.email = 'testadmin@example.com'
AND NOT EXISTS (SELECT 1 FROM community_events ce WHERE ce.community_id = c.id AND ce.title = 'Hackathon Night');

INSERT INTO community_events (community_id, title, description, date, time, sponsor, is_public, is_pinned)
SELECT 
  c.id,
  'Tech Talk: Cloud Computing',
  'An industry expert talks about modern cloud architecture and DevOps practices.',
  '2025-03-28',
  '10:00 AM',
  'CloudWave Solutions',
  true,
  false
FROM communities c
JOIN users u ON c.user_id = u.id
WHERE u.email = 'testadmin@example.com'
AND NOT EXISTS (SELECT 1 FROM community_events ce WHERE ce.community_id = c.id AND ce.title = 'Tech Talk: Cloud Computing');

-- ============================================================
-- Sample posts for the test community
-- ============================================================

INSERT INTO community_posts (community_id, caption, link, hashtags)
SELECT 
  c.id,
  'Excited to announce our upcoming AI Workshop! Register now to secure your spot.',
  'https://example.com/ai-workshop-register',
  '["AI", "Workshop", "MachineLearning"]'::jsonb
FROM communities c
JOIN users u ON c.user_id = u.id
WHERE u.email = 'testadmin@example.com'
AND NOT EXISTS (SELECT 1 FROM community_posts cp WHERE cp.community_id = c.id AND cp.caption LIKE '%AI Workshop%');

INSERT INTO community_posts (community_id, caption, link, hashtags)
SELECT 
  c.id,
  'Hackathon Night is coming up! Start thinking about your project ideas and form your teams.',
  NULL,
  '["Hackathon", "Teamwork", "Innovation"]'::jsonb
FROM communities c
JOIN users u ON c.user_id = u.id
WHERE u.email = 'testadmin@example.com'
AND NOT EXISTS (SELECT 1 FROM community_posts cp WHERE cp.community_id = c.id AND cp.caption LIKE '%Hackathon Night%');

-- ============================================================
-- Sample join requests for the test community (pending)
-- ============================================================

-- Two volunteer users
INSERT INTO users (email, password_hash, first_name, role, is_approved)
VALUES
  ('volunteer1@example.com', '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK', 'Alice Chen', 'volunteer', true),
  ('volunteer2@example.com', '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK', 'Bob Martinez', 'volunteer', true)
ON CONFLICT (email) DO UPDATE
SET password_hash = '$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK';

-- Their pending join requests to the test community
INSERT INTO join_requests (community_id, user_id, status)
SELECT c.id, u.id, 'pending'
FROM communities c
JOIN users u ON u.email = 'volunteer1@example.com'
WHERE c.user_id = (SELECT id FROM users WHERE email = 'testadmin@example.com')
AND NOT EXISTS (SELECT 1 FROM join_requests jr WHERE jr.community_id = c.id AND jr.user_id = u.id);

INSERT INTO join_requests (community_id, user_id, status)
SELECT c.id, u.id, 'pending'
FROM communities c
JOIN users u ON u.email = 'volunteer2@example.com'
WHERE c.user_id = (SELECT id FROM users WHERE email = 'testadmin@example.com')
AND NOT EXISTS (SELECT 1 FROM join_requests jr WHERE jr.community_id = c.id AND jr.user_id = u.id);