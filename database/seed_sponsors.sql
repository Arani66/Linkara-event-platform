-- Seed sponsors with the default 5 sponsors
-- First, get the user IDs (assuming they exist, or create them)

-- Insert default sponsors (linking to existing users or creating new ones)
INSERT INTO sponsors (user_id, company_name, tier, total_sponsored_amount, events, people_reached, created_at, updated_at)
VALUES
    (1, 'WS02', 'gold', 1800000, 32, '950K', NOW(), NOW()),
    (2, 'Virtusa', 'silver', 1800000, 32, '950K', NOW(), NOW()),
    (3, 'HNB Bank', 'bronze', 1800000, 32, '950K', NOW(), NOW()),
    (4, 'Nolimit', 'bronze', 450000, 12, '350K', NOW(), NOW()),
    (5, 'Abans', 'gold', 450000, 12, '350K', NOW(), NOW())
ON CONFLICT DO NOTHING;
