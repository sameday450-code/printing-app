const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { NotFoundError, ConflictError } = require('../utils/errors');
const { buildPagination } = require('../utils/helpers');

class EmployeeService {
  async create(data) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const employee = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        phone: data.phone || null,
        role: 'EMPLOYEE',
      },
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
    });

    return employee;
  }

  async getAll(query = {}) {
    const { page, limit, search, isActive } = query;
    const where = { role: 'EMPLOYEE' };

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const totalCount = await prisma.user.count({ where });
    const { skip, take, meta } = buildPagination(page, limit, totalCount);

    const employees = await prisma.user.findMany({
      where,
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, lastLoginAt: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    return { employees, pagination: meta };
  }

  async getById(id) {
    const employee = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, lastLoginAt: true, createdAt: true },
    });
    if (!employee || employee.role !== 'EMPLOYEE') {
      throw new NotFoundError('Employee not found');
    }
    return employee;
  }

  async update(id, data) {
    const employee = await prisma.user.findUnique({ where: { id } });
    if (!employee || employee.role !== 'EMPLOYEE') {
      throw new NotFoundError('Employee not found');
    }

    if (data.email && data.email !== employee.email) {
      const existing = await prisma.user.findUnique({ where: { email: data.email } });
      if (existing) {
        throw new ConflictError('Email is already in use');
      }
    }

    const updateData = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone || null;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 12);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
    });

    return updated;
  }

  async delete(id) {
    const employee = await prisma.user.findUnique({ where: { id } });
    if (!employee || employee.role !== 'EMPLOYEE') {
      throw new NotFoundError('Employee not found');
    }

    // Soft delete: deactivate instead of removing
    await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getCount() {
    return prisma.user.count({ where: { role: 'EMPLOYEE', isActive: true } });
  }
}

module.exports = new EmployeeService();
