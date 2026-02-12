const pool = require('../db');


const checkIn = async (req, res) => {
    const userId = req.user.id;
    // Use local date for Indonesia (WIB/UTC+7) to fix early morning check-in issue
    const now = new Date();
    // Manual adjustment for Jakarta Time (UTC+7)
    // This is simple & works without extra libraries like moment-timezone
    const jakartaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    const today = jakartaTime.toISOString().slice(0, 10); // YYYY-MM-DD based on WIB

    try {
        // Check if checks in already exists for today
        const existingCheckIn = await pool.query(
            'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );

        if (existingCheckIn.rows.length > 0) {
            return res.status(400).json({ error: 'You have already checked in today.' });
        }

        const now = new Date();
        const currentHour = now.getHours();

        // Simple logic for status
        let status = 'HADIR';
        if (currentHour >= 9) { // Late if check-in after 9 AM
            status = 'TELAT';
        }

        const newAttendance = await pool.query(
            `INSERT INTO attendance (id, user_id, date, check_in_time, status, created_at)
       VALUES (gen_random_uuid(), $1, $2, NOW(), $3, NOW())
       RETURNING *`,
            [userId, today, status]
        );

        res.status(201).json({
            message: 'Check-in successful',
            data: newAttendance.rows[0],
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during check-in' });
    }
};

const checkOut = async (req, res) => {
    const userId = req.user.id;
    // Use local date for Indonesia (WIB/UTC+7)
    const now = new Date();
    const jakartaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    const today = jakartaTime.toISOString().slice(0, 10);

    try {
        // Find today's attendance
        const attendance = await pool.query(
            'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );

        if (attendance.rows.length === 0) {
            return res.status(400).json({ error: 'You have not checked in today.' });
        }

        if (attendance.rows[0].check_out_time) {
            return res.status(400).json({ error: 'You have already checked out today.' });
        }

        const updatedAttendance = await pool.query(
            `UPDATE attendance 
       SET check_out_time = NOW() 
       WHERE id = $1 
       RETURNING *`,
            [attendance.rows[0].id]
        );

        res.json({
            message: 'Check-out successful',
            data: updatedAttendance.rows[0],
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during check-out' });
    }
};

const getHistory = async (req, res) => {
    const userId = req.user.id;

    try {
        const history = await pool.query(
            'SELECT * FROM attendance WHERE user_id = $1 ORDER BY date DESC',
            [userId]
        );
        res.json({ data: history.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error retrieving history' });
    }
};


const getAllAttendance = async (req, res) => {
    try {
        const query = `
            SELECT a.id, u.name, u.department, a.date, a.check_in_time, a.check_out_time, a.status 
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.date DESC, a.check_in_time DESC
        `;
        const result = await pool.query(query);
        res.json({ data: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error retrieving all attendance' });
    }
};

const exportAttendance = async (req, res) => {
    try {
        const query = `
            SELECT u.name, u.department, a.date, a.check_in_time, a.check_out_time, a.status 
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.date DESC
        `;
        const result = await pool.query(query);

        // Manual CSV conversion
        const headers = ['Name', 'Department', 'Date', 'Check In', 'Check Out', 'Status'];
        const rows = result.rows.map(row => {
            return [
                row.name,
                row.department,
                row.date, // You might want to format this
                row.check_in_time ? new Date(row.check_in_time).toLocaleTimeString() : '-',
                row.check_out_time ? new Date(row.check_out_time).toLocaleTimeString() : '-',
                row.status
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');

        res.header('Content-Type', 'text/csv');
        res.attachment('attendance_report.csv');
        res.send(csvContent);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error exporting attendance' });
    }
};

module.exports = { checkIn, checkOut, getHistory, getAllAttendance, exportAttendance };

