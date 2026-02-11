const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken } = require('../middleware/authMiddleware');
const { verifyAdmin } = require('../middleware/adminMiddleware');

// All routes here require authentication
router.use(verifyToken);

router.post('/check-in', attendanceController.checkIn);
router.post('/check-out', attendanceController.checkOut);
router.get('/me', attendanceController.getHistory);

// Admin Routes
router.get('/admin/all', verifyAdmin, attendanceController.getAllAttendance);
router.get('/admin/export', verifyAdmin, attendanceController.exportAttendance);

module.exports = router;
