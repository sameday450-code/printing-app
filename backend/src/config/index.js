require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(u => u.trim()),
  bookingPortalUrl: process.env.BOOKING_PORTAL_URL || 'http://localhost:5173/booking',
};
