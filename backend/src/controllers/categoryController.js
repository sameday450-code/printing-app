const categoryService = require('../services/categoryService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
  try {
    const category = await categoryService.create(req.body);
    sendSuccess(res, category, 'Category created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { categories, pagination } = await categoryService.getAll(req.query);
    sendPaginated(res, categories, pagination);
  } catch (error) {
    next(error);
  }
};

const getActive = async (req, res, next) => {
  try {
    const categories = await categoryService.getActive();
    sendSuccess(res, categories);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const category = await categoryService.getById(req.params.id);
    sendSuccess(res, category);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const category = await categoryService.update(req.params.id, req.body);
    sendSuccess(res, category, 'Category updated successfully');
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await categoryService.delete(req.params.id);
    sendSuccess(res, null, 'Category deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getActive, getById, update, remove };
