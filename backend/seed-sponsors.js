const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp';
const useSsl = connectionString.includes('supabase');

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false
});

const seedSponsors = async () => {
  try {
    // First, create sponsor users if they don't exist
    console.log('Creating sponsor users...');
    await pool.query(`
      INSERT INTO users (email, password_hash, first_name, role, is_approved, created_at, updated_at)
      VALUES
        ('dialog.sponsor@example.com', '$2b$10$dummyhash', 'Dialog', 'sponsor', true, NOW(), NOW()),
        ('sampath.sponsor@example.com', '$2b$10$dummyhash', 'Sampath Bank', 'sponsor', true, NOW(), NOW()),
        ('hnb.sponsor@example.com', '$2b$10$dummyhash', 'HNB Bank', 'sponsor', true, NOW(), NOW()),
        ('nolimit.sponsor@example.com', '$2b$10$dummyhash', 'Nolimit', 'sponsor', true, NOW(), NOW()),
        ('abans.sponsor@example.com', '$2b$10$dummyhash', 'Abans', 'sponsor', true, NOW(), NOW()),
        ('singer.sponsor@example.com', '$2b$10$dummyhash', 'Singer', 'sponsor', true, NOW(), NOW()),
        ('mobitel.sponsor@example.com', '$2b$10$dummyhash', 'Mobitel', 'sponsor', true, NOW(), NOW())
      ON CONFLICT (email) DO NOTHING;
    `);
    console.log('✅ Sponsor users created');
    
    // Get the user IDs
    const users = await pool.query(`
      SELECT id, email FROM users WHERE email IN (
        'dialog.sponsor@example.com',
        'sampath.sponsor@example.com',
        'hnb.sponsor@example.com',
        'nolimit.sponsor@example.com',
        'abans.sponsor@example.com',
        'singer.sponsor@example.com',
        'mobitel.sponsor@example.com'
      ) ORDER BY email
    `);
    
    const userMap = {};
    users.rows.forEach(u => {
      const company = u.email.split('.')[0];
      userMap[company] = u.id;
    });
    
    console.log('User IDs:', userMap);
    
    // Now insert sponsors using these user IDs
    // First delete existing sponsors for these users to avoid duplicates
    await pool.query(`
      DELETE FROM sponsors WHERE user_id IN ($1, $2, $3, $4, $5, $6, $7)
    `, [
      userMap['dialog'],
      userMap['sampath'],
      userMap['hnb'],
      userMap['nolimit'],
      userMap['abans'],
      userMap['singer'],
      userMap['mobitel']
    ]);
    
    const query = `
      INSERT INTO sponsors (user_id, company_name, tier, total_sponsored_amount, events, people_reached, created_at, updated_at)
      VALUES
        ($1, 'Dialog', 'gold', 8500000, 45, '2.5M', NOW(), NOW()),
        ($2, 'Sampath Bank', 'silver', 5200000, 38, '1.8M', NOW(), NOW()),
        ($3, 'HNB Bank', 'bronze', 1800000, 32, '950K', NOW(), NOW()),
        ($4, 'Nolimit', 'bronze', 450000, 12, '350K', NOW(), NOW()),
        ($5, 'Abans', 'gold', 450000, 12, '350K', NOW(), NOW()),
        ($6, 'Singer', 'silver', 3200000, 28, '1.2M', NOW(), NOW()),
        ($7, 'Mobitel', 'bronze', 950000, 18, '600K', NOW(), NOW());
    `;
    
    const result = await pool.query(query, [
      userMap['dialog'],
      userMap['sampath'],
      userMap['hnb'],
      userMap['nolimit'],
      userMap['abans'],
      userMap['singer'],
      userMap['mobitel']
    ]);
    
    console.log('✅ Sponsors seeded successfully!');
    console.log('Rows affected:', result.rowCount);
    
    // Verify
    const verify = await pool.query('SELECT id, company_name, tier, total_sponsored_amount, events, people_reached FROM sponsors ORDER BY total_sponsored_amount DESC');
    console.log('Total sponsors in database:', verify.rows.length);
    console.log('Sponsors:');
    verify.rows.forEach(s => {
      console.log(`  - ${s.company_name} (${s.tier}): $${s.total_sponsored_amount}, ${s.events} events, ${s.people_reached} reached`);
    });
    
    await pool.end();
  } catch (err) {
    console.error('❌ Error seeding sponsors:', err);
    process.exit(1);
  }
};

seedSponsors();
