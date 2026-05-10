// Vercel serverless entry point
// Note: Socket.IO real-time features are not available in serverless mode
const app = require('../src/app');

module.exports = app;
