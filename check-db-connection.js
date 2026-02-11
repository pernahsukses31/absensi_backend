const { Pool } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_DYse5o0RjBPL@ep-summer-recipe-aksivg03-pooler.c-3.us-west-2.aws.neon.tech/neondb?sslmode=require';

const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
});

async function checkConnection() {
    try {
        const res = await pool.query('SELECT NOW()');
        console.log('✅ Berhasil terhubung ke Neon DB!');
        console.log('Waktu Server DB:', res.rows[0].now);

        // Cek tabel
        const tables = await pool.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
    `);

        console.log('\nTabel yang ditemukan:', tables.rows.map(row => row.table_name));

    } catch (err) {
        console.error('❌ Gagal terhubung:', err.message);
    } finally {
        await pool.end();
    }
}

checkConnection();
