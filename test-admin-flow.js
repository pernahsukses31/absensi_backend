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
                    // For CSV, don't parse
                    if (res.headers['content-type'] && res.headers['content-type'].includes('text/csv')) {
                        resolve({ status: res.statusCode, body: responseBody, isCSV: true });
                    } else {
                        const parsed = responseBody ? JSON.parse(responseBody) : {};
                        resolve({ status: res.statusCode, body: parsed });
                    }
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
        console.log('--- TEST ADMIN FLOW ---\n');

        // 1. Login as Admin
        console.log('1. Login as Admin...');
        const loginRes = await request('/auth/login', 'POST', {
            email: 'admin@demo.com',
            password: 'admin123'
        });

        if (loginRes.status !== 200 || !loginRes.body.token) {
            console.error('❌ Login failed:', loginRes.body);
            return;
        }
        const adminToken = loginRes.body.token;
        console.log('✅ Login success. Token received.\n');

        // 2. Get All Attendance
        console.log('2. Get All Attendance...');
        const allRes = await request('/attendance/admin/all', 'GET', null, adminToken);

        if (allRes.status === 200 && Array.isArray(allRes.body.data)) {
            console.log(`✅ Get All Attendance success. Count: ${allRes.body.data.length}\n`);
        } else {
            console.log('❌ Failed to get all attendance.', allRes.status, allRes.body, '\n');
        }

        // 3. Export CSV
        console.log('3. Export CSV...');
        const exportRes = await request('/attendance/admin/export', 'GET', null, adminToken);

        if (exportRes.status === 200 && exportRes.isCSV) {
            console.log('✅ Export CSV success.');
            console.log('Preview CSV (First 3 lines):');
            console.log(exportRes.body.split('\n').slice(0, 3).join('\n'));
        } else {
            console.log('❌ Failed to export CSV.', exportRes.status, typeof exportRes.body === 'string' ? exportRes.body.substring(0, 100) : exportRes.body, '\n');
        }

        // 4. Test Access Denied (Employee trying to access Admin)
        console.log('\n4. Access Denied Test (Employee -> Admin Check)...');
        // Login as Employee
        const empLoginRes = await request('/auth/login', 'POST', {
            email: 'karyawan@demo.com',
            password: 'password123'
        });
        if (empLoginRes.status === 200) {
            const empToken = empLoginRes.body.token;
            const denyRes = await request('/attendance/admin/all', 'GET', null, empToken);
            if (denyRes.status === 403) {
                console.log('✅ Access correctly denied for Employee.\n');
            } else {
                console.log('❌ Access NOT denied! Status:', denyRes.status, '\n');
            }
        }

    } catch (err) {
        console.error('Test Error:', err);
    }
};

runTest();
