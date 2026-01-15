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

-- Create some sample users requesting approval (for testing)
-- Sample Community Admin Request
INSERT INTO users (email, password_hash, first_name, role, club_name, proof_of_community, is_approved)
VALUES (
  'communityadmin1@example.com',
  '$2b$10$rKx7kGQxE5OqLqRH7QqON.VmJYYKx0Q5Ei1LxWZxqHYJR/VxYGr0u',
  'John Smith',
  NULL,
  'Tech Community Club',
  'Community registration certificate #12345',
  false
)
ON CONFLICT (email) DO NOTHING;

-- Sample Sponsor Request
INSERT INTO users (email, password_hash, first_name, role, company_name, is_approved)
VALUES (
  'sponsor1@example.com',
  '$2b$10$rKx7kGQxE5OqLqRH7QqON.VmJYYKx0Q5Ei1LxWZxqHYJR/VxYGr0u',
  'Sarah Johnson',
  NULL,
  'TechCorp Inc.',
  false
)
ON CONFLICT (email) DO NOTHING;

-- Create approval requests for these sample users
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
ON CONFLICT DO NOTHING;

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
ON CONFLICT DO NOTHING;
