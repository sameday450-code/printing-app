const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const categoryRoutes = require('./categoryRoutes');
const serviceRoutes = require('./serviceRoutes');
const employeeRoutes = require('./employeeRoutes');
const bookingRoutes = require('./bookingRoutes');
const entryRoutes = require('./entryRoutes');
const qrcodeRoutes = require('./qrcodeRoutes');
const dashboardRoutes = require('./dashboardRoutes');

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/services', serviceRoutes);
router.use('/employees', employeeRoutes);
router.use('/bookings', bookingRoutes);
router.use('/entries', entryRoutes);
router.use('/qrcodes', qrcodeRoutes);
router.use('/dashboard', dashboardRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ success: true, message: 'PrintPro API is running', timestamp: new Date().toISOString() });
});

module.exports = router;
