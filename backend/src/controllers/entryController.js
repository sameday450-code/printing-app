const entryService = require('../services/entryService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
  try {
    const entry = await entryService.create(req.user.id, req.body);

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('employee_entry_created', entry);
      io.to('admin').emit('admin_dashboard_summary_updated');
    }

    sendSuccess(res, entry, 'Entry submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { entries, pagination } = await entryService.getAll(req.query);
    sendPaginated(res, entries, pagination);
  } catch (error) {
    next(error);
  }
};

const getMyEntries = async (req, res, next) => {
  try {
    const { entries, pagination } = await entryService.getByEmployee(req.user.id, req.query);
    sendPaginated(res, entries, pagination);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const entry = await entryService.getById(req.params.id);
    sendSuccess(res, entry);
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getMyEntries, getById };
