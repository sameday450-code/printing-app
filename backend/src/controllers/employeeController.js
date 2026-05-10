const employeeService = require('../services/employeeService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
  try {
    const employee = await employeeService.create(req.body);
    sendSuccess(res, employee, 'Employee created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { employees, pagination } = await employeeService.getAll(req.query);
    sendPaginated(res, employees, pagination);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const employee = await employeeService.getById(req.params.id);
    sendSuccess(res, employee);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const employee = await employeeService.update(req.params.id, req.body);
    sendSuccess(res, employee, 'Employee updated successfully');
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await employeeService.delete(req.params.id);
    sendSuccess(res, null, 'Employee deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getById, update, remove };
