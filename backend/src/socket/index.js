const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: config.frontendUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    // Allow unauthenticated connections for public events (booking portal)
    if (!token) {
      socket.userData = { role: 'PUBLIC' };
      return next();
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      socket.userData = decoded;
      next();
    } catch (err) {
      // Allow connection but treat as public
      socket.userData = { role: 'PUBLIC' };
      next();
    }
  });

  io.on('connection', (socket) => {
    const { role } = socket.userData;
    logger.info(`Socket connected: ${socket.id} (role: ${role})`);

    // Join role-based rooms
    if (role === 'ADMIN') {
      socket.join('admin');
      logger.info(`Admin joined admin room: ${socket.id}`);
    } else if (role === 'EMPLOYEE') {
      socket.join('employee');
      socket.join(`employee:${socket.userData.userId}`);
    }

    // Handle admin requesting dashboard refresh
    socket.on('request_dashboard_refresh', () => {
      if (role === 'ADMIN') {
        socket.emit('admin_dashboard_summary_updated');
      }
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} (reason: ${reason})`);
    });

    socket.on('error', (error) => {
      logger.error(`Socket error: ${socket.id}`, { error: error.message });
    });
  });

  return io;
};

module.exports = initializeSocket;
