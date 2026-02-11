const http = require('http');

const request = (path, method, body, token) => {
    return new Promise((resolve, reject) => {
        const data = body ? JSON.stringify(body) : '';
        const options = {
            hostname: 'localhost',
            port: 3000,
            path,
            method,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length,
                ...(token && { 'Authorization': `Bearer ${token}` })
            }
        };

        const req = http.request(options, (res) => {
            let responseBody = '';
            res.on('data', chunk => responseBody += chunk);
            res.on('end', () => {
                try {
                    const parsed = responseBody ? JSON.parse(responseBody) : {};
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    console.log('Error parsing JSON:', responseBody);
                    resolve({ status: res.statusCode, body: responseBody });
                }
            });
        });

        req.on('error', err => reject(err));
        if (data) req.write(data);
        req.end();
    });
};

const runTest = async () => {
    try {
        console.log('--- TEST ATTENDANCE FLOW ---\n');

        // 1. Login
        console.log('1. Login...');
        const loginRes = await request('/auth/login', 'POST', {
            email: 'karyawan@demo.com',
            password: 'password123'
        });

        if (loginRes.status !== 200 || !loginRes.body.token) {
            console.error('❌ Login failed:', loginRes.body);
            return;
        }
        const token = loginRes.body.token;
        console.log('✅ Login success. Token received.\n');

        // 2. Check-in
        console.log('2. Check-in...');
        const checkInRes = await request('/attendance/check-in', 'POST', {}, token);
        console.log(`Status: ${checkInRes.status}`, checkInRes.body);
        if (checkInRes.status === 201 || (checkInRes.status === 400 && checkInRes.body.error.includes('already checked in'))) {
            console.log('✅ Check-in processed (or already checked in).\n');
        } else {
            console.log('❌ Check-in unexpected response.\n');
        }

        // 3. Double Check-in (Expect Fail)
        console.log('3. Double Check-in (Expect Fail)...');
        const doubleCheckInRes = await request('/attendance/check-in', 'POST', {}, token);
        if (doubleCheckInRes.status === 400) {
            console.log('✅ Double Check-in blocked correctly.\n');
        } else {
            console.log('❌ Double Check-in failed to block.', doubleCheckInRes.status, doubleCheckInRes.body, '\n');
        }

        // 4. Check-out
        console.log('4. Check-out...');
        const checkOutRes = await request('/attendance/check-out', 'POST', {}, token);
        console.log(`Status: ${checkOutRes.status}`, checkOutRes.body);
        if (checkOutRes.status === 200 || (checkOutRes.status === 400 && checkOutRes.body.error.includes('already checked out'))) {
            console.log('✅ Check-out processed.\n');
        } else {
            console.log('❌ Check-out unexpected response.\n');
        }

        // 5. Get History
        console.log('5. Get History...');
        const historyRes = await request('/attendance/me', 'GET', null, token);
        if (historyRes.status === 200 && Array.isArray(historyRes.body.data)) {
            console.log(`✅ History retrieved. Count: ${historyRes.body.data.length}`);
            console.table(historyRes.body.data.map(d => ({ date: d.date, in: d.check_in_time, out: d.check_out_time, status: d.status })));
        } else {
            console.log('❌ Failed to get history.\n');
        }

    } catch (err) {
        console.error('Test Error:', err);
    }
};

runTest();
