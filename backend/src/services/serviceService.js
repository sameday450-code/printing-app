const prisma = require('../config/database');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');
const { buildPagination } = require('../utils/helpers');

class ServiceService {
  async create(data) {
    // Validate basePrice
    const basePrice = parseFloat(data.basePrice);
    if (isNaN(basePrice) || basePrice < 0) {
      throw new BadRequestError('Base price must be a valid positive number');
    }

    const category = await prisma.serviceCategory.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    const existing = await prisma.service.findUnique({
      where: { name_categoryId: { name: data.name, categoryId: data.categoryId } },
    });
    if (existing) {
      throw new ConflictError('A service with this name already exists in this category');
    }

    return prisma.service.create({
      data: {
        name: data.name,
        description: data.description || null,
        basePrice: basePrice,
        categoryId: data.categoryId,
        sortOrder: data.sortOrder || 0,
      },
      include: { category: true, qualityOptions: true, sizeOptions: true },
    });
  }

  async getAll(query = {}) {
    const { page, limit, search, categoryId, isActive } = query;
    const where = {};

    if (categoryId) where.categoryId = categoryId;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const totalCount = await prisma.service.count({ where });
    const { skip, take, meta } = buildPagination(page, limit, totalCount);

    const services = await prisma.service.findMany({
      where,
      include: {
        category: { select: { id: true, name: true } },
        qualityOptions: { orderBy: { sortOrder: 'asc' } },
        sizeOptions: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { sortOrder: 'asc' },
      skip,
      take,
    });

    return { services, pagination: meta };
  }

  async getById(id) {
    const service = await prisma.service.findUnique({
      where: { id },
      include: {
        category: true,
        qualityOptions: { orderBy: { sortOrder: 'asc' } },
        sizeOptions: { orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!service) {
      throw new NotFoundError('Service not found');
    }
    return service;
  }

  async update(id, data) {
    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    // Validate basePrice if provided
    if (data.basePrice !== undefined) {
      const basePrice = parseFloat(data.basePrice);
      if (isNaN(basePrice) || basePrice < 0) {
        throw new BadRequestError('Base price must be a valid positive number');
      }
    }

    if (data.name && data.name !== service.name) {
      const catId = data.categoryId || service.categoryId;
      const existing = await prisma.service.findUnique({
        where: { name_categoryId: { name: data.name, categoryId: catId } },
      });
      if (existing && existing.id !== id) {
        throw new ConflictError('A service with this name already exists in this category');
      }
    }

    return prisma.service.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.basePrice !== undefined && { basePrice: parseFloat(data.basePrice) }),
        ...(data.categoryId && { categoryId: data.categoryId }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      include: { category: true, qualityOptions: true, sizeOptions: true },
    });
  }

  async delete(id) {
    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }
    await prisma.service.update({ where: { id }, data: { isActive: false } });
  }

  // Quality Options
  async addQualityOption(serviceId, data) {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    // Validate unitPrice
    const unitPrice = parseFloat(data.unitPrice);
    if (isNaN(unitPrice) || unitPrice < 0) {
      throw new BadRequestError('Unit price must be a valid positive number');
    }

    const existing = await prisma.serviceQualityOption.findUnique({
      where: { serviceId_name: { serviceId, name: data.name } },
    });
    if (existing) {
      throw new ConflictError('Quality option with this name already exists for this service');
    }

    return prisma.serviceQualityOption.create({
      data: {
        serviceId,
        name: data.name,
        unitPrice: unitPrice,
        sortOrder: data.sortOrder || 0,
      },
    });
  }

  async updateQualityOption(id, data) {
    const option = await prisma.serviceQualityOption.findUnique({ where: { id } });
    if (!option) {
      throw new NotFoundError('Quality option not found');
    }

    // Validate unitPrice if provided
    if (data.unitPrice !== undefined) {
      const unitPrice = parseFloat(data.unitPrice);
      if (isNaN(unitPrice) || unitPrice < 0) {
        throw new BadRequestError('Unit price must be a valid positive number');
      }
    }

    return prisma.serviceQualityOption.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.unitPrice !== undefined && { unitPrice: parseFloat(data.unitPrice) }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
    });
  }

  async deleteQualityOption(id) {
    const option = await prisma.serviceQualityOption.findUnique({ where: { id } });
    if (!option) {
      throw new NotFoundError('Quality option not found');
    }
    await prisma.serviceQualityOption.update({ where: { id }, data: { isActive: false } });
  }

  // Size Options
  async addSizeOption(serviceId, data) {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    const existing = await prisma.serviceSizeOption.findUnique({
      where: { serviceId_name: { serviceId, name: data.name } },
    });
    if (existing) {
      throw new ConflictError('Size option with this name already exists for this service');
    }

    return prisma.serviceSizeOption.create({
      data: {
        serviceId,
        name: data.name,
        sortOrder: data.sortOrder || 0,
      },
    });
  }

  async updateSizeOption(id, data) {
    const option = await prisma.serviceSizeOption.findUnique({ where: { id } });
    if (!option) {
      throw new NotFoundError('Size option not found');
    }

    return prisma.serviceSizeOption.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
    });
  }

  async deleteSizeOption(id) {
    const option = await prisma.serviceSizeOption.findUnique({ where: { id } });
    if (!option) {
      throw new NotFoundError('Size option not found');
    }
    await prisma.serviceSizeOption.update({ where: { id }, data: { isActive: false } });
  }

  async getServiceCount() {
    return prisma.service.count({ where: { isActive: true } });
  }

  async getCategoryCount() {
    return prisma.serviceCategory.count({ where: { isActive: true } });
  }
}

module.exports = new ServiceService();
