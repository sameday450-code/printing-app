const bookingService = require('../services/bookingService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
  try {
    const booking = await bookingService.create(req.body);

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('new_booking_created', booking);
      io.to('admin').emit('admin_dashboard_summary_updated');
    }

    sendSuccess(res, booking, 'Booking submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { bookings, pagination } = await bookingService.getAll(req.query);
    sendPaginated(res, bookings, pagination);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const booking = await bookingService.getById(req.params.id);
    sendSuccess(res, booking);
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const booking = await bookingService.updateStatus(req.params.id, req.body.status);

    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('booking_status_updated', booking);
    }

    sendSuccess(res, booking, 'Booking status updated');
  } catch (error) {
    next(error);
  }
};

const getUpcoming = async (req, res, next) => {
  try {
    const appointments = await bookingService.getUpcoming(parseInt(req.query.limit, 10) || 10);
    sendSuccess(res, appointments);
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getById, updateStatus, getUpcoming };
