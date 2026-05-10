const qrcodeService = require('../services/qrcodeService');
const { sendSuccess } = require('../utils/response');

const generate = async (req, res, next) => {
  try {
    const qr = await qrcodeService.generate(req.body);
    sendSuccess(res, qr, 'QR code generated successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const qrcodes = await qrcodeService.getAll();
    sendSuccess(res, qrcodes);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const qr = await qrcodeService.getById(req.params.id);
    sendSuccess(res, qr);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await qrcodeService.delete(req.params.id);
    sendSuccess(res, null, 'QR code deactivated');
  } catch (error) {
    next(error);
  }
};

const trackScan = async (req, res, next) => {
  try {
    await qrcodeService.trackScan(req.params.id);
    sendSuccess(res, null, 'Scan tracked');
  } catch (error) {
    next(error);
  }
};

module.exports = { generate, getAll, getById, remove, trackScan };
