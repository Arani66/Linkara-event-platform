const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp'
});

async function runMigrations() {
  try {
    console.log('Running database migrations...\n');
    
    // Read and run init.sql
    const initSql = fs.readFileSync(path.join(__dirname, '../database/init.sql'), 'utf-8');
    console.log('Executing init.sql...');
    await pool.query(initSql);
    console.log('✓ Schema created successfully\n');
    
    // Read and run seed_admin.sql
    const seedSql = fs.readFileSync(path.join(__dirname, '../database/seed_admin.sql'), 'utf-8');
    console.log('Executing seed_admin.sql...');
    await pool.query(seedSql);
    console.log('✓ Admin user and sample data created successfully\n');
    
    console.log('All migrations completed successfully!');
    console.log('\nAdmin credentials:');
    console.log('Email: nimsararavindu123@gmail.com');
    console.log('Password: 123');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    await pool.end();
    process.exit(1);
  }
}

runMigrations();
