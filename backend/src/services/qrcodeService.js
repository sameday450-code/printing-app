const QRCode = require('qrcode');
const prisma = require('../config/database');
const config = require('../config');
const { NotFoundError, BadRequestError } = require('../utils/errors');

class QRCodeService {
  async generate(data) {
    let targetUrl = config.bookingPortalUrl;

    if (data.type === 'CATEGORY' && data.categoryId) {
      const category = await prisma.serviceCategory.findUnique({ where: { id: data.categoryId } });
      if (!category) throw new BadRequestError('Category not found');
      targetUrl = `${config.bookingPortalUrl}?category=${data.categoryId}`;
    } else if (data.type === 'SERVICE' && data.serviceId) {
      const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
      if (!service) throw new BadRequestError('Service not found');
      targetUrl = `${config.bookingPortalUrl}?service=${data.serviceId}`;
    }

    const qrRecord = await prisma.qRCode.create({
      data: {
        name: data.name,
        type: data.type || 'GENERAL',
        targetUrl,
        categoryId: data.categoryId || null,
        serviceId: data.serviceId || null,
      },
    });

    const qrDataUrl = await QRCode.toDataURL(targetUrl, {
      width: 400,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    });

    return { ...qrRecord, qrDataUrl };
  }

  async getAll() {
    return prisma.qRCode.findMany({
      include: {
        category: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id) {
    const qr = await prisma.qRCode.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
      },
    });
    if (!qr) throw new NotFoundError('QR code not found');

    const qrDataUrl = await QRCode.toDataURL(qr.targetUrl, {
      width: 400,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    });

    return { ...qr, qrDataUrl };
  }

  async delete(id) {
    const qr = await prisma.qRCode.findUnique({ where: { id } });
    if (!qr) throw new NotFoundError('QR code not found');
    await prisma.qRCode.update({ where: { id }, data: { isActive: false } });
  }

  async trackScan(id) {
    const qr = await prisma.qRCode.findUnique({ where: { id } });
    if (!qr) return null;
    await prisma.qRCode.update({
      where: { id },
      data: { scans: { increment: 1 } },
    });
    return qr;
  }
}

module.exports = new QRCodeService();
