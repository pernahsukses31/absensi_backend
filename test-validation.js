const http = require('http');

const request = (body) => {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(body);
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length,
            }
        };

        const req = http.request(options, (res) => {
            let responseBody = '';
            res.on('data', chunk => responseBody += chunk);
            res.on('end', () => {
                resolve({ status: res.statusCode, body: JSON.parse(responseBody) });
            });
        });

        req.on('error', err => reject(err));
        req.write(data);
        req.end();
    });
};

const runTest = async () => {
    console.log('--- TEST VALIDATION ---\n');

    console.log('1. Empty Email & Password...');
    const res1 = await request({ email: '', password: '' });
    console.log('Status:', res1.status);
    console.log('Body:', res1.body);

    if (res1.status === 400 && res1.body.error === 'Validation Error') {
        console.log('✅ Validation worked!\n');
    } else {
        console.log('❌ Validation failed.\n');
    }

    console.log('2. Invalid Email Format...');
    const res2 = await request({ email: 'not-an-email', password: '123' });
    console.log('Status:', res2.status);
    console.log('Body:', res2.body);

    if (res2.status === 400 && res2.body.details && res2.body.details.includes('Email tidak valid')) {
        console.log('✅ Email validation worked!\n');
    } else {
        console.log('❌ Email validation failed.\n');
    }
};

runTest();
