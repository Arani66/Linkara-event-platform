const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp';
const useSsl = connectionString.includes('supabase');

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false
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

    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS company_website TEXT,
      ADD COLUMN IF NOT EXISTS vision_mission TEXT,
      ADD COLUMN IF NOT EXISTS proof_document_url TEXT;
    `);

    await pool.query(`
      ALTER TABLE approval_requests
      ADD COLUMN IF NOT EXISTS company_website TEXT,
      ADD COLUMN IF NOT EXISTS vision_mission TEXT,
      ADD COLUMN IF NOT EXISTS proof_document_url TEXT;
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
