require('dotenv').config();
const express = require('express');
const pool = require('./db');
const cors = require('cors');

const app = express();
app.use(cors()); // Allow all origins for now
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const errorHandler = require('./middleware/errorMiddleware');

app.use('/auth', authRoutes);
app.use('/attendance', attendanceRoutes);

// Error Handling Middleware should be the last one
app.use(errorHandler);

app.get('/health', async (req, res) => {
  const result = await pool.query('SELECT NOW()');
  res.json({
    status: 'OK',
    db_time: result.rows[0].now,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 API running on port ${PORT}`);
});
