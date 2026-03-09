require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function wipeFeedData() {
  try {
    console.log('🧹 Sweeping away all old test posts and events...');
    
    // Deletes all posts and events, but keeps the communities and users safe!
    await pool.query('DELETE FROM posts');
    await pool.query('DELETE FROM events');
    
    console.log('✨ Feed is spotless! You can now start fresh.');
  } catch (err) {
    console.error('❌ Error wiping feeds:', err);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

wipeFeedData();