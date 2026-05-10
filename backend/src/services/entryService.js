const prisma = require('../config/database');
const { BadRequestError, NotFoundError } = require('../utils/errors');
const { buildPagination, generateSequentialNumber } = require('../utils/helpers');

class EntryService {
  async create(employeeId, data) {
    // Validate service
    const service = await prisma.service.findUnique({
      where: { id: data.serviceId },
    });
    if (!service || !service.isActive) {
      throw new BadRequestError('Selected service is not available');
    }

    // Validate quality
    const quality = await prisma.serviceQualityOption.findUnique({
      where: { id: data.qualityId },
    });
    if (!quality || !quality.isActive || quality.serviceId !== data.serviceId) {
      throw new BadRequestError('Selected quality option is not valid for this service');
    }

    if (data.quantity < 1) {
      throw new BadRequestError('Quantity must be at least 1');
    }

    const unitPrice = parseFloat(quality.unitPrice);
    const totalAmount = unitPrice * data.quantity;

    const count = await prisma.employeeEntry.count();
    const entryNumber = generateSequentialNumber('#EN', count + 1);

    const entry = await prisma.employeeEntry.create({
      data: {
        entryNumber,
        employeeId,
        serviceId: data.serviceId,
        qualityId: data.qualityId,
        quantity: data.quantity,
        unitPrice,
        totalAmount,
      },
      include: {
        employee: { select: { id: true, name: true, email: true } },
        service: { select: { id: true, name: true }, },
        quality: { select: { id: true, name: true } },
      },
    });

    return entry;
  }

  async getAll(query = {}) {
    const { page, limit, search, employeeId, serviceId, startDate, endDate } = query;
    const where = {};

    if (employeeId) where.employeeId = employeeId;
    if (serviceId) where.serviceId = serviceId;
    if (search) {
      where.OR = [
        { entryNumber: { contains: search, mode: 'insensitive' } },
        { employee: { name: { contains: search, mode: 'insensitive' } } },
        { service: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const totalCount = await prisma.employeeEntry.count({ where });
    const { skip, take, meta } = buildPagination(page, limit, totalCount);

    const entries = await prisma.employeeEntry.findMany({
      where,
      include: {
        employee: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
        quality: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    return { entries, pagination: meta };
  }

  async getByEmployee(employeeId, query = {}) {
    return this.getAll({ ...query, employeeId });
  }

  async getRecent(limit = 5) {
    return prisma.employeeEntry.findMany({
      include: {
        employee: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
        quality: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getById(id) {
    const entry = await prisma.employeeEntry.findUnique({
      where: { id },
      include: {
        employee: { select: { id: true, name: true, email: true } },
        service: { include: { category: true } },
        quality: true,
      },
    });
    if (!entry) {
      throw new NotFoundError('Entry not found');
    }
    return entry;
  }
}

module.exports = new EntryService();
