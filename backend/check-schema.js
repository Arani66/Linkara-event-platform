const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres.ayoksuwqjkgrphzepzer:AaqaibSai123@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

const checkSchema = async () => {
  try {
    const result = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'sponsors'
      ORDER BY ordinal_position;
    `);
    
    console.log('Sponsors table columns:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type}`);
    });
    
    await pool.end();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

checkSchema();
