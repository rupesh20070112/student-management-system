const express = require('express');
const router = express.Router();

const Attendance = require('../models/Attendance');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all attendance routes
router.use(authMiddleware);

// GET: Get attendance records for a date
router.get('/', async (req, res) => {
  try {
    const date = req.query.date;

    if (!date) {
      return res.status(400).json({
        message: 'Attendance date is required',
      });
    }

    const records = await Attendance.find({ date })
      .populate('student', 'name email course');

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add or update attendance
router.post('/', async (req, res) => {
  try {
    const { student, date, status } = req.body;

    if (!student || !date || !status) {
      return res.status(400).json({
        message: 'Student, date and status are required',
      });
    }

    const record = await Attendance.findOneAndUpdate(
      { student, date },
      { student, date, status },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;