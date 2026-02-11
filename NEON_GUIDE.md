# Panduan Deployment ke Neon (PostgreSQL)

Neon adalah layanan database Serverless Postgres yang modern dan mudah digunakan. Berikut langkah-langkah detailnya:

## 1. Buat Database di Neon
1.  Buka [Neon Console](https://console.neon.tech/) dan Login/Sign Up.
2.  Klik **"New Project"**.
3.  Beri nama project: **absensi_karyawan**, pilih Region **Singapore** (agar dekat dengan Indonesia), lalu klik **Create Project**.
4.  Setelah selesai, Anda akan melihat **Connection String** (format: `postgres://...`).
5.  **Simpan Connection String ini!** Anda akan membutuhkannya untuk Backend.

## 2. Buat Tabel (Schema)
Karena database baru masih kosong, kita perlu membuat tabel `users` dan `attendance`.
1.  Di Dashboard Neon, klik menu **SQL Editor** di sidebar kiri.
2.  Salin kode SQL di bawah ini dan tempel ke editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('ADMIN', 'EMPLOYEE')),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: attendance
CREATE TABLE IF NOT EXISTS attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, date)
);
```

3.  Klik tombol **Run** (Play). Pastikan muncul pesan sukses ("Success" atau "Available").

## 3. Hubungkan Backend ke Neon

### Opsi A: Test Koneksi Lokal
Jika Anda ingin mengetes koneksi dari komputer Anda ke Neon:
1.  Edit file `backend/.env`.
2.  Ganti `DATABASE_URL` dengan Connection String dari Neon.
    ```env
    DATABASE_URL=postgres://neondb_owner:.......@ep-cool-fog.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
    ```
3.  Restart backend: `npm run dev`.
4.  Jalankan script user demo lagi agar database Neon terisi user awal:
    ```bash
    node create-demo-user.js
    node create-admin-user.js
    ```

### Opsi B: Deploy Backend ke Railway
1.  Saat deploy di Railway, masukkan Connection String Neon ke dalam **Variables** dengan nama `DATABASE_URL`.
2.  Railway akan otomatis terhubung ke Neon.
