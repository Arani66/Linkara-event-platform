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
    const query = `
      INSERT INTO sponsors (user_id, company_name, tier, total_sponsored_amount, events, people_reached, created_at, updated_at)
      VALUES
        (1, 'WS02', 'gold', 1800000, 32, '950K', NOW(), NOW()),
        (2, 'Virtusa', 'silver', 1800000, 32, '950K', NOW(), NOW()),
        (3, 'HNB Bank', 'bronze', 1800000, 32, '950K', NOW(), NOW()),
        (4, 'Nolimit', 'bronze', 450000, 12, '350K', NOW(), NOW()),
        (5, 'Abans', 'gold', 450000, 12, '350K', NOW(), NOW())
      ON CONFLICT DO NOTHING;
    `;
    
    const result = await pool.query(query);
    console.log('✅ Sponsors seeded successfully!');
    console.log('Rows affected:', result.rowCount);
    
    // Verify
    const verify = await pool.query('SELECT COUNT(*) as count FROM sponsors');
    console.log('Total sponsors in database:', verify.rows[0].count);
    
    await pool.end();
  } catch (err) {
    console.error('❌ Error seeding sponsors:', err);
    process.exit(1);
  }
};

seedSponsors();
