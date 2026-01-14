const bcrypt = require('bcrypt');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5002/sdgp'
});

async function testLogin() {
  try {
    console.log('Testing login credentials...\n');
    
    const result = await pool.query(
      'SELECT id, email, password_hash, is_admin, role FROM users WHERE email = $1',
      ['nimsararavindu123@gmail.com']
    );
    
    if (result.rows.length === 0) {
      console.log('❌ User not found!');
      await pool.end();
      process.exit(1);
    }
    
    const user = result.rows[0];
    console.log('User found:', {
      id: user.id,
      email: user.email,
      is_admin: user.is_admin,
      role: user.role
    });
    
    const passwordMatch = await bcrypt.compare('123', user.password_hash);
    
    if (passwordMatch) {
      console.log('\n✅ Login successful!');
      console.log('Password matches correctly');
      console.log('\nYou can now login with:');
      console.log('Email: nimsararavindu123@gmail.com');
      console.log('Password: 123');
    } else {
      console.log('\n❌ Password does not match!');
    }
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    await pool.end();
    process.exit(1);
  }
}

testLogin();
