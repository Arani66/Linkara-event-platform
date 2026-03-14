import fs from 'fs';
import path from 'path';
import { pool } from './db';

async function migrateCalendar() {
    try {
        const sqlFilePath = path.join(__dirname, '../database/unify_events_migration.sql');
        const sql = fs.readFileSync(sqlFilePath, 'utf8');
        await pool.query(sql);
        console.log('Successfully completed unify events schema migration!');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrateCalendar();
