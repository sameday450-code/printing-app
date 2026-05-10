const serviceService = require('../services/serviceService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
  try {
    const service = await serviceService.create(req.body);
    sendSuccess(res, service, 'Service created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { services, pagination } = await serviceService.getAll(req.query);
    sendPaginated(res, services, pagination);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const service = await serviceService.getById(req.params.id);
    sendSuccess(res, service);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const service = await serviceService.update(req.params.id, req.body);
    sendSuccess(res, service, 'Service updated successfully');
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await serviceService.delete(req.params.id);
    sendSuccess(res, null, 'Service deactivated successfully');
  } catch (error) {
    next(error);
  }
};

const addQuality = async (req, res, next) => {
  try {
    const quality = await serviceService.addQualityOption(req.params.id, req.body);
    sendSuccess(res, quality, 'Quality option added', 201);
  } catch (error) {
    next(error);
  }
};

const updateQuality = async (req, res, next) => {
  try {
    const quality = await serviceService.updateQualityOption(req.params.qualityId, req.body);
    sendSuccess(res, quality, 'Quality option updated');
  } catch (error) {
    next(error);
  }
};

const deleteQuality = async (req, res, next) => {
  try {
    await serviceService.deleteQualityOption(req.params.qualityId);
    sendSuccess(res, null, 'Quality option deactivated');
  } catch (error) {
    next(error);
  }
};

const addSize = async (req, res, next) => {
  try {
    const size = await serviceService.addSizeOption(req.params.id, req.body);
    sendSuccess(res, size, 'Size option added', 201);
  } catch (error) {
    next(error);
  }
};

const updateSize = async (req, res, next) => {
  try {
    const size = await serviceService.updateSizeOption(req.params.sizeId, req.body);
    sendSuccess(res, size, 'Size option updated');
  } catch (error) {
    next(error);
  }
};

const deleteSize = async (req, res, next) => {
  try {
    await serviceService.deleteSizeOption(req.params.sizeId);
    sendSuccess(res, null, 'Size option deactivated');
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getById, update, remove, addQuality, updateQuality, deleteQuality, addSize, updateSize, deleteSize };
