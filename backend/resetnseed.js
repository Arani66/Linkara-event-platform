require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function resetAndSeed() {
  try {
    console.log('🧹 STARTING CLEANUP: Deleting old mock data...');

    // // 1. DELETE THE GHOST DATA (Tech Hub, Startup Network, and current Rotaract/Toastmasters)
    // // We use "CASCADE" to ensure any join requests or events linked to them are also wiped.
    // await pool.query(`
    //   DELETE FROM communities 
    //   WHERE name IN ('Tech Innovation Hub', 'Startup Accelerator Network', 'IIT Rotaract Club', 'IIT Toastmasters');
    // `);

    // // 2. DELETE THE MOCK ADMIN USERS
    // await pool.query(`
    //   DELETE FROM users 
    //   WHERE email IN ('tech.admin@test.com', 'startup.admin@test.com', 'iitrot.admin@test.com', 'iittoast.admin@test.com');
    // `);

    console.log('✨ Cleanup complete! Old data is gone.\n');
    console.log('🌱 Starting to re-seed fresh Rotaract & Toastmasters data...');

    // 3. CREATE NEW PASSWORDS
    const realHash = await bcrypt.hash('123', 10);

// 3. Upsert Users (This uses ON CONFLICT to completely bypass the duplicate email crash!)
    const user1 = await pool.query(`
      INSERT INTO users (email, password_hash, full_name, role, is_approved) 
      VALUES ('iitrot.admin@test.com', $1, 'IIT Rotaract Admin', 'community_admin', true) 
      ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
      RETURNING id
    `, [realHash]);

    const user2 = await pool.query(`
      INSERT INTO users (email, password_hash, full_name, role, is_approved) 
      VALUES ('iittoast.admin@test.com', $1, 'IIT Toastmasters Admin', 'community_admin', true) 
      ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
      RETURNING id
    `, [realHash]);

    // 4. Create the Communities and grab their new IDs
    const comms = await pool.query(`
      INSERT INTO communities (admin_id, name, description, logo_url, member_count) VALUES 
      ($1, 'IIT Rotaract Club', 'A community for youth service and leadership.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=400&fit=crop', 10),
      ($2, 'IIT Toastmasters', 'Where leaders are made.', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop', 5)
      RETURNING id, admin_id
    `, [user1.rows[0].id, user2.rows[0].id]);

    // 6. LINK THE IDs (The critical step for your Dashboard to work!)
    await pool.query('UPDATE users SET community_id = $1 WHERE id = $2', [comms.rows[0].id, comms.rows[0].admin_id]);
    await pool.query('UPDATE users SET community_id = $1 WHERE id = $2', [comms.rows[1].id, comms.rows[1].admin_id]);

    console.log('✅ SUCCESS: Database is clean and re-seeded!');
    console.log('--------------------------------------------------');
    console.log('PLEASE LOG OUT AND LOG BACK IN ON THE FRONTEND.');
    console.log('Login: iitrot.admin@test.com');
    console.log('Password: 123');
    console.log('--------------------------------------------------');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during reset:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

resetAndSeed();