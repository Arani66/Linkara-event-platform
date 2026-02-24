const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres.ayoksuwqjkgrphzepzer:AaqaibSai123@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

const migrateSchema = async () => {
  try {
    console.log('🔄 Running migrations...');
    
    // Add columns if they don't exist
    await pool.query(`
      ALTER TABLE sponsors 
      ADD COLUMN IF NOT EXISTS total_sponsored_amount DECIMAL(15, 2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS events INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS people_reached TEXT DEFAULT '0';
    `);
    
    console.log('✅ Schema migration completed!');
    
    const result = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'sponsors'
      ORDER BY ordinal_position;
    `);
    
    console.log('Updated columns:', result.rows.map(r => r.column_name).join(', '));
    
    await pool.end();
  } catch (err) {
    console.error('❌ Migration error:', err.message);
    process.exit(1);
  }
};

migrateSchema();
