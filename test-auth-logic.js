const { login } = require('./src/controllers/authController');
const pool = require('./src/db');
const bcrypt = require('bcrypt');

const runTest = async () => {
    const email = `test_${Date.now()}@example.com`;
    const password = 'password123';

    try {
        // 1. Setup: Create user
        console.log('Creating test user...');
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(`
      INSERT INTO users (id, name, email, password, role, department, created_at)
      VALUES (gen_random_uuid(), 'Test User', $1, $2, 'EMPLOYEE', 'IT', NOW())
    `, [email, hashedPassword]);
        console.log('User created:', email);

        // 2. Test Success
        console.log('\nTesting valid login...');
        const reqSuccess = { body: { email, password } };
        const resSuccess = {
            statusCode: 200,
            status: function (code) { this.statusCode = code; return this; },
            json: function (data) {
                if (data.token) console.log('✅ Login success: Token received');
                else console.log('❌ Login failed: No token', data);
            }
        };
        await login(reqSuccess, resSuccess);

        // 3. Test Invalid Password
        console.log('\nTesting invalid password...');
        const reqFail = { body: { email, password: 'wrongpassword' } };
        const resFail = {
            statusCode: 200,
            status: function (code) { this.statusCode = code; return this; },
            json: function (data) {
                if (this.statusCode === 401) console.log('✅ Invalid password handled correctly');
                else console.log('❌ Unexpected response for invalid password:', this.statusCode, data);
            }
        };
        await login(reqFail, resFail);

    } catch (err) {
        console.error('Test error:', err);
    } finally {
        await pool.end();
    }
};

runTest();
