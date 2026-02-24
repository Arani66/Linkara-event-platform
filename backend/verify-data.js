const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres.ayoksuwqjkgrphzepzer:AaqaibSai123@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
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
