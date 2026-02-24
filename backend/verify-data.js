const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp';
const useSsl = connectionString.includes('supabase');

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false
});

const verify = async () => {
  try {
    const result = await pool.query(`
      SELECT id, user_id, company_name, tier, total_sponsored_amount, events, people_reached
      FROM sponsors
      ORDER BY id;
    `);
    
    console.log('All sponsors in database:');
    result.rows.forEach((row, i) => {
      console.log(`${i + 1}. ID: ${row.id}, User: ${row.user_id}, Name: ${row.company_name}, Tier: ${row.tier}, Amount: ${row.total_sponsored_amount}, Events: ${row.events}, Reach: ${row.people_reached}`);
    });
    
    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
};

verify();
