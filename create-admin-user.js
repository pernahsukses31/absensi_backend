const pool = require('./src/db');
const bcrypt = require('bcrypt');

const createAdminUser = async () => {
    const email = 'admin@demo.com';
    const password = 'admin123';

    try {
        // Check if user exists
        const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (res.rows.length > 0) {
            console.log('User admin sudah ada:', email);
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(`
      INSERT INTO users (id, name, email, password, role, department, created_at)
      VALUES (gen_random_uuid(), 'Administrator', $1, $2, 'ADMIN', 'HR', NOW())
    `, [email, hashedPassword]);

        console.log('✅ User ADMIN berhasil dibuat!');
        console.log('📧 Email:', email);
        console.log('🔑 Password:', password);

    } catch (err) {
        console.error('Error creating user:', err);
    } finally {
        await pool.end();
    }
};

createAdminUser();
