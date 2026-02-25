require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function seedCommunities() {
  try {
    console.log('🌱 Starting to seed mock communities...\n');

    // 1. Create or find admins (Using ON CONFLICT to bypass the duplicate email error!)
    const user1 = await pool.query(`
      INSERT INTO users (email, password_hash, full_name, role, is_approved) 
      VALUES ('iitrot.admin@test.com', 'dummyhash123', 'IIT Rotaract Admin', 'community_admin', true) 
      ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
      RETURNING id
    `);
    
    const user2 = await pool.query(`
      INSERT INTO users (email, password_hash, full_name, role, is_approved) 
      VALUES ('iittoast.admin@test.com', 'dummyhash123', 'IIT Toastmasters Admin', 'community_admin', true) 
      ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
      RETURNING id
    `);

    // 2. Insert the communities tying them to the newly created (or existing) user IDs
    await pool.query(`
      INSERT INTO communities (admin_id, name, description, logo_url, member_count) VALUES 
      ($1, 'IIT Rotaract Club', 'A great tech club.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=400&fit=crop', 10),
      ($2, 'IIT Toastmasters', 'Startup club.', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop', 5)
    `, [user1.rows[0].id, user2.rows[0].id]);

    console.log('✅ Successfully inserted 2 mock communities into Supabase!');
    console.log('You can now refresh your React app and check the Suggested Communities section.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error inserting communities:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedCommunities();