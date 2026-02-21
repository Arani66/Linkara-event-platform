-- ============================================================
-- SPONSORSHIP LISTING SEED DATA
-- Sample events for testing AI agent
-- ============================================================

-- NOTE: This assumes you have a community with id=1 (created by seed_admin.sql)
-- If not, adjust community_id values below

INSERT INTO sponsorship_listing (
  community_id, 
  title, 
  description, 
  category, 
  location, 
  budget_required, 
  event_date, 
  deadline, 
  is_active
) VALUES

-- 1. AI & Machine Learning Workshop
(
  1,
  'AI & Machine Learning Workshop 2025',
  'A comprehensive workshop on artificial intelligence, machine learning, and deep learning. Join industry experts for hands-on sessions covering neural networks, natural language processing, computer vision, and practical AI applications. Perfect for students, developers, and tech enthusiasts looking to advance their AI skills.',
  'Technology',
  'Colombo',
  50000.00,
  '2025-03-15',
  '2025-03-01',
  true
),

-- 2. Tech Startup Hackathon
(
  1,
  'Tech Startup Hackathon - Build the Future',
  '24-hour coding marathon where innovative minds come together to build revolutionary tech products. Work with cutting-edge technologies, compete for prizes worth LKR 500,000, network with investors, and get mentorship from successful startup founders. Categories include FinTech, HealthTech, EdTech, and GreenTech.',
  'Technology',
  'Kandy',
  75000.00,
  '2025-04-20',
  '2025-04-05',
  true
),

-- 3. University Sports Day
(
  1,
  'Inter-University Sports Championship 2025',
  'Annual sports extravaganza featuring cricket, football, basketball, volleyball, athletics, and badminton. Over 500 athletes from 15 universities competing for glory. Promote fitness, sportsmanship, and university pride. Includes opening ceremony, awards night, and cultural performances.',
  'Sports',
  'Colombo',
  30000.00,
  '2025-05-10',
  '2025-04-25',
  true
),

-- 4. Career Fair & Job Expo
(
  1,
  'Mega Career Fair & Job Expo 2025',
  'Connect 2000+ students with 50+ top employers from IT, finance, engineering, and consulting sectors. Features career guidance sessions, resume building workshops, mock interviews, and on-the-spot recruitment. Past sponsors include leading multinationals and promising startups.',
  'Education',
  'Colombo',
  45000.00,
  '2025-06-05',
  '2025-05-20',
  true
),

-- 5. Innovation Summit
(
  1,
  'Innovation Summit - Future of Technology',
  'Premier tech conference exploring emerging technologies: blockchain, Internet of Things, quantum computing, 5G networks, and artificial intelligence. Keynote speakers from Google, Microsoft, and leading tech companies. Panel discussions, tech demos, and networking with industry leaders.',
  'Technology',
  'Galle',
  80000.00,
  '2025-07-15',
  '2025-06-30',
  true
),

-- 6. Environmental Awareness Week
(
  1,
  'Green Campus - Environmental Awareness Week',
  'Week-long sustainability initiative focused on climate action, renewable energy, waste management, and conservation. Tree planting drives, beach cleanups, eco-friendly workshops, and talks by environmental activists. Aligns with UN Sustainable Development Goals.',
  'Environment',
  'Colombo',
  25000.00,
  '2025-08-20',
  '2025-08-05',
  true
),

-- 7. Robotics Competition
(
  1,
  'National Robotics & Automation Challenge',
  'Exciting robotics competition for engineering students. Design and build autonomous robots to complete challenging tasks. Categories: line following, maze solving, battle bots, and drone racing. Judges from IEEE and leading tech companies. Great exposure for engineering talent.',
  'Technology',
  'Moratuwa',
  60000.00,
  '2025-09-10',
  '2025-08-25',
  true
),

-- 8. Cultural Festival
(
  1,
  'Fusion - Multicultural Arts Festival',
  'Celebration of Sri Lankan diversity through music, dance, drama, and art. Showcase traditional and contemporary performances. Food stalls representing different cultures, art exhibitions, and cultural fashion show. Expected audience of 3000+ people.',
  'Arts & Culture',
  'Kandy',
  35000.00,
  '2025-10-15',
  '2025-09-30',
  true
),

-- 9. Business Plan Competition
(
  1,
  'Entrepreneur Challenge - Business Plan Competition',
  'Platform for aspiring entrepreneurs to pitch innovative business ideas. Compete in front of venture capitalists, angel investors, and successful entrepreneurs. Winners receive seed funding, mentorship, and incubation support. Past winners have successfully launched startups.',
  'Business',
  'Colombo',
  40000.00,
  '2025-11-05',
  '2025-10-20',
  true
),

-- 10. Health & Wellness Fair
(
  1,
  'Campus Wellness Fair - Mind, Body, Spirit',
  'Holistic health event featuring free health screenings, mental health awareness sessions, yoga and meditation workshops, nutrition consultations, and fitness challenges. Partner with leading hospitals and wellness centers. Focus on student wellbeing and healthy lifestyle promotion.',
  'Health',
  'Colombo',
  20000.00,
  '2025-12-01',
  '2025-11-15',
  true
);

-- Show results
SELECT COUNT(*) as total_listings FROM sponsorship_listing;
SELECT id, title, category, location, budget_required FROM sponsorship_listing ORDER BY id;