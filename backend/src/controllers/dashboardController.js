const dashboardService = require('../services/dashboardService');
const { sendSuccess } = require('../utils/response');

const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary();
    sendSuccess(res, summary);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary };
