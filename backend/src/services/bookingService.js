const prisma = require('../config/database');
const { NotFoundError, BadRequestError } = require('../utils/errors');
const { buildPagination, generateSequentialNumber } = require('../utils/helpers');

class BookingService {
  async create(data) {
    // Validate category exists
    const category = await prisma.serviceCategory.findUnique({
      where: { id: data.categoryId },
    });
    if (!category || !category.isActive) {
      throw new BadRequestError('Selected category is not available');
    }

    // Validate service exists and is active
    const service = await prisma.service.findUnique({
      where: { id: data.serviceId },
      include: { category: true },
    });
    if (!service || !service.isActive) {
      throw new BadRequestError('Selected service is not available');
    }

    // Validate service belongs to the selected category
    if (service.categoryId !== data.categoryId) {
      throw new BadRequestError('Service does not belong to the selected category');
    }

    // Validate and calculate unitPrice
    let calculatedUnitPrice = parseFloat(service.basePrice);

    // Validate quality option if provided
    if (data.qualityId) {
      const quality = await prisma.serviceQualityOption.findUnique({
        where: { id: data.qualityId },
      });
      if (!quality || !quality.isActive || quality.serviceId !== data.serviceId) {
        throw new BadRequestError('Selected quality option is not valid for this service');
      }
      calculatedUnitPrice = parseFloat(quality.unitPrice);
    }

    // Validate size option if provided
    if (data.sizeId) {
      const size = await prisma.serviceSizeOption.findUnique({
        where: { id: data.sizeId },
      });
      if (!size || !size.isActive || size.serviceId !== data.serviceId) {
        throw new BadRequestError('Selected size option is not valid for this service');
      }
    }

    // Validate date is not in the past
    const bookingDate = new Date(data.preferredDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      throw new BadRequestError('Booking date cannot be in the past');
    }

    // Validate quantity
    const quantity = parseInt(data.quantity, 10);
    if (isNaN(quantity) || quantity < 1) {
      throw new BadRequestError('Quantity must be at least 1');
    }

    // Validate and recalculate totals (backend security check)
    const frontendUnitPrice = parseFloat(data.unitPrice);
    const frontendTotalAmount = parseFloat(data.totalAmount);

    if (isNaN(frontendUnitPrice) || frontendUnitPrice < 0) {
      throw new BadRequestError('Invalid unit price provided');
    }

    if (isNaN(frontendTotalAmount) || frontendTotalAmount < 0) {
      throw new BadRequestError('Invalid total amount provided');
    }

    // Recalculate totals on backend for security
    const totalAmount = calculatedUnitPrice * quantity;

    // Generate booking number
    const count = await prisma.booking.count();
    const bookingNumber = generateSequentialNumber('#BK', count + 1);

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        categoryId: data.categoryId,
        serviceId: data.serviceId,
        qualityId: data.qualityId || null,
        sizeId: data.sizeId || null,
        quantity: quantity,
        unitPrice: calculatedUnitPrice,
        totalAmount: totalAmount,
        preferredDate: bookingDate,
        preferredTime: data.preferredTime,
        additionalNotes: data.additionalNotes || null,
        qrCodeId: data.qrCodeId || null,
        status: 'PENDING',
      },
      include: {
        service: { include: { category: true } },
        quality: true,
        size: true,
      },
    });

    return booking;
  }

  async getAll(query = {}) {
    const { page, limit, search, status, serviceId, startDate, endDate, sortBy, sortOrder } = query;
    const where = {};

    if (status) where.status = status;
    if (serviceId) where.serviceId = serviceId;
    if (search) {
      where.OR = [
        { bookingNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerPhone: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (startDate || endDate) {
      where.preferredDate = {};
      if (startDate) where.preferredDate.gte = new Date(startDate);
      if (endDate) where.preferredDate.lte = new Date(endDate);
    }

    const totalCount = await prisma.booking.count({ where });
    const { skip, take, meta } = buildPagination(page, limit, totalCount);

    const orderBy = {};
    orderBy[sortBy || 'createdAt'] = sortOrder || 'desc';

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        service: { include: { category: { select: { id: true, name: true } } } },
        quality: { select: { id: true, name: true } },
        size: { select: { id: true, name: true } },
      },
      orderBy,
      skip,
      take,
    });

    return { bookings, pagination: meta };
  }

  async getById(id) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        service: { include: { category: true } },
        quality: true,
        size: true,
        qrCode: true,
      },
    });
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    return booking;
  }

  async updateStatus(id, status) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        service: { include: { category: { select: { id: true, name: true } } } },
        quality: { select: { id: true, name: true } },
        size: { select: { id: true, name: true } },
      },
    });

    return updated;
  }

  async getUpcoming(limit = 10) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return prisma.booking.findMany({
      where: {
        preferredDate: { gte: today },
        status: { in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'] },
      },
      include: {
        service: { select: { id: true, name: true } },
        quality: { select: { id: true, name: true } },
      },
      orderBy: [{ preferredDate: 'asc' }, { preferredTime: 'asc' }],
      take: limit,
    });
  }

  async getRecent(limit = 5) {
    return prisma.booking.findMany({
      include: {
        service: { select: { id: true, name: true } },
        quality: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [total, todayCount, pending, completed, statusCounts] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({
        where: { createdAt: { gte: today, lt: tomorrow } },
      }),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: 'COMPLETED' } }),
      prisma.booking.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
    ]);

    const statusMap = {};
    statusCounts.forEach((s) => {
      statusMap[s.status] = s._count.status;
    });

    return { total, todayCount, pending, completed, statusMap };
  }

  async getWeeklyOverview() {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);
    weekAgo.setHours(0, 0, 0, 0);

    const bookings = await prisma.booking.findMany({
      where: { createdAt: { gte: weekAgo } },
      select: { createdAt: true, status: true },
    });

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayBookings = bookings.filter(
        (b) => b.createdAt >= date && b.createdAt < nextDate
      );

      days.push({
        date: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        total: dayBookings.length,
        completed: dayBookings.filter((b) => b.status === 'COMPLETED').length,
      });
    }

    return days;
  }
}

module.exports = new BookingService();
