const bcrypt = require('bcrypt');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp'
});

async function createAdminUser() {
  try {
    console.log('Generating password hash for "123"...');
    const hash = await bcrypt.hash('123', 10);
    console.log('Hash generated:', hash);
    
    console.log('\nCreating/updating admin user...');
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, role, is_admin, is_approved, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (email) DO UPDATE 
       SET 
         password_hash = $2,
         is_admin = true,
         is_approved = true,
         role = 'admin'
       RETURNING id, email, is_admin`,
      ['nimsararavindu123@gmail.com', hash, 'Main Admin', 'admin', true, true]
    );
    
    console.log('\n✓ Admin user created successfully!');
    console.log('User details:', result.rows[0]);
    console.log('\nAdmin credentials:');
    console.log('Email: nimsararavindu123@gmail.com');
    console.log('Password: 123');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    await pool.end();
    process.exit(1);
  }
}

createAdminUser();
