const prisma = require('../config/database');
const { NotFoundError, ConflictError } = require('../utils/errors');
const { buildPagination } = require('../utils/helpers');

class CategoryService {
  async create(data) {
    const existing = await prisma.serviceCategory.findUnique({ where: { name: data.name } });
    if (existing) {
      throw new ConflictError('A category with this name already exists');
    }

    return prisma.serviceCategory.create({
      data: {
        name: data.name,
        description: data.description || null,
        sortOrder: data.sortOrder || 0,
      },
    });
  }

  async getAll(query = {}) {
    const { page, limit, search, isActive } = query;
    const where = {};

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const totalCount = await prisma.serviceCategory.count({ where });
    const { skip, take, meta } = buildPagination(page, limit, totalCount);

    const categories = await prisma.serviceCategory.findMany({
      where,
      include: { _count: { select: { services: true } } },
      orderBy: { sortOrder: 'asc' },
      skip,
      take,
    });

    return { categories, pagination: meta };
  }

  async getActive() {
    return prisma.serviceCategory.findMany({
      where: { isActive: true },
      include: {
        services: {
          where: { isActive: true },
          include: {
            qualityOptions: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
            sizeOptions: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async getById(id) {
    const category = await prisma.serviceCategory.findUnique({
      where: { id },
      include: { services: { include: { qualityOptions: true, sizeOptions: true } } },
    });
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    return category;
  }

  async update(id, data) {
    const category = await prisma.serviceCategory.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    if (data.name && data.name !== category.name) {
      const existing = await prisma.serviceCategory.findUnique({ where: { name: data.name } });
      if (existing) {
        throw new ConflictError('A category with this name already exists');
      }
    }

    return prisma.serviceCategory.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });
  }

  async delete(id) {
    const category = await prisma.serviceCategory.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    await prisma.serviceCategory.update({
      where: { id },
      data: { isActive: false },
    });
  }
}

module.exports = new CategoryService();
