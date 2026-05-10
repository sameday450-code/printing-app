const prisma = require('../config/database');
const bookingService = require('./bookingService');
const employeeService = require('./employeeService');
const serviceService = require('./serviceService');

class DashboardService {
  async getSummary() {
    const [
      bookingStats,
      totalEmployees,
      totalServices,
      totalCategories,
      recentBookings,
      recentEntries,
      upcomingAppointments,
      weeklyOverview,
    ] = await Promise.all([
      bookingService.getStats(),
      employeeService.getCount(),
      serviceService.getServiceCount(),
      serviceService.getCategoryCount(),
      bookingService.getRecent(5),
      require('./entryService').getRecent(5),
      bookingService.getUpcoming(5),
      bookingService.getWeeklyOverview(),
    ]);

    return {
      stats: {
        totalBookings: bookingStats.total,
        todaysBookings: bookingStats.todayCount,
        totalEmployees,
        totalServices,
        totalCategories,
        pendingBookings: bookingStats.pending,
        completedBookings: bookingStats.completed,
        bookingsByStatus: bookingStats.statusMap,
      },
      recentBookings,
      recentEntries,
      upcomingAppointments,
      weeklyOverview,
    };
  }
}

module.exports = new DashboardService();
