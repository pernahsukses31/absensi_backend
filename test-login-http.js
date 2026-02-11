const http = require('http');

const data = JSON.stringify({
    email: 'karyawan@demo.com',
    password: 'password123'
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

console.log('Mengirim request login ke http://localhost:3000/auth/login ...');

const req = http.request(options, (res) => {
    console.log(`Status Code: ${res.statusCode}`);

    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        try {
            const parsed = JSON.parse(body);
            console.log('Response Body:', JSON.stringify(parsed, null, 2));
            if (res.statusCode === 200 && parsed.token) {
                console.log('\n✅ TEST BERHASIL: Token diterima!');
            } else {
                console.log('\n❌ TEST GAGAL');
            }
        } catch (e) {
            console.log('Response (Raw):', body);
        }
    });
});

req.on('error', (error) => {
    console.error('Error:', error.message);
    console.log('⚠️  Pastikan server backend sudah berjalan (npm run dev)!');
});

req.write(data);
req.end();
