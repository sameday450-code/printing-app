import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import { dashboardService, bookingService, entryService } from '../../services';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineCalendarDays,
  HiOutlineUsers,
  HiOutlineCube,
  HiOutlineClipboardDocumentList,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineArrowTrendingUp,
  HiOutlineEye,
  HiOutlinePlus,
  HiOutlineQrCode,
  HiOutlineChartBar,
  HiOutlineUserPlus,
} from 'react-icons/hi2';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import toast from 'react-hot-toast';

const BOOKING_STATUS_COLORS = {
  PENDING: '#F59E0B',
  CONFIRMED: '#10B981',
  IN_PROGRESS: '#3B82F6',
  COMPLETED: '#22C55E',
  CANCELLED: '#EF4444',
};

export default function AdminDashboard() {
  const { socket } = useSocket();
  const [summary, setSummary] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      const [summaryRes, bookingsRes, entriesRes] = await Promise.all([
        dashboardService.getSummary(),
        bookingService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
        entryService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
      ]);
      setSummary(summaryRes.data.data);
      setRecentBookings(Array.isArray(bookingsRes.data.data) ? bookingsRes.data.data : bookingsRes.data.data?.bookings || []);
      setRecentEntries(Array.isArray(entriesRes.data.data) ? entriesRes.data.data : entriesRes.data.data?.entries || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Real-time listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewBooking = (data) => {
      toast.success('New booking received!');
      const booking = data?.booking || data;
      setRecentBookings((prev) => [booking, ...prev].slice(0, 5));
      setSummary((prev) => prev ? {
        ...prev,
        stats: {
          ...prev.stats,
          totalBookings: ((prev.stats?.totalBookings) || 0) + 1,
          todaysBookings: ((prev.stats?.todaysBookings) || 0) + 1,
          pendingBookings: ((prev.stats?.pendingBookings) || 0) + 1,
        },
      } : prev);
    };

    const handleBookingStatusUpdated = (data) => {
      const booking = data?.booking || data;
      setRecentBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, ...booking } : b))
      );
      fetchDashboard();
    };

    const handleNewEntry = (data) => {
      toast.success('New employee entry received!');
      const entry = data?.entry || data;
      setRecentEntries((prev) => [entry, ...prev].slice(0, 5));
    };

    const handleSummaryUpdate = () => {
      fetchDashboard();
    };

    socket.on('new_booking_created', handleNewBooking);
    socket.on('booking_status_updated', handleBookingStatusUpdated);
    socket.on('employee_entry_created', handleNewEntry);
    socket.on('admin_dashboard_summary_updated', handleSummaryUpdate);

    return () => {
      socket.off('new_booking_created', handleNewBooking);
      socket.off('booking_status_updated', handleBookingStatusUpdated);
      socket.off('employee_entry_created', handleNewEntry);
      socket.off('admin_dashboard_summary_updated', handleSummaryUpdate);
    };
  }, [socket, fetchDashboard]);

  if (loading) {
    return <LoadingSpinner size="lg" className="mt-32" />;
  }

  const summaryStats = summary?.stats;
  const stats = [
    { label: 'Total Bookings', value: summaryStats?.totalBookings ?? 0, icon: HiOutlineCalendarDays, color: 'bg-blue-50 text-primary', trend: summaryStats?.bookingTrend },
    { label: "Today's Bookings", value: summaryStats?.todaysBookings ?? 0, icon: HiOutlineCalendarDays, color: 'bg-green-50 text-success' },
    { label: 'Total Employees', value: summaryStats?.totalEmployees ?? 0, icon: HiOutlineUsers, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Services', value: summaryStats?.totalServices ?? 0, icon: HiOutlineCube, color: 'bg-orange-50 text-orange-600' },
    { label: 'Pending Bookings', value: summaryStats?.pendingBookings ?? 0, icon: HiOutlineClock, color: 'bg-amber-50 text-warning', link: '/admin/bookings?status=PENDING' },
    { label: 'Completed Bookings', value: summaryStats?.completedBookings ?? 0, icon: HiOutlineCheckCircle, color: 'bg-emerald-50 text-success' },
  ];

  const statusData = summaryStats?.bookingsByStatus
    ? Object.entries(summaryStats.bookingsByStatus).map(([name, value]) => ({ name, value }))
    : [];

  const chartData = summary?.weeklyOverview || [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-text">Dashboard</h1>
        <p className="text-sm text-text-secondary">Welcome back, Admin! Here's what's happening today.</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white p-4 shadow-sm border border-border">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-text-secondary">{stat.label}</p>
              <div className={`rounded-lg p-2 ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-text">{stat.value}</p>
            {stat.trend && (
              <div className="mt-1 flex items-center gap-1 text-xs text-success">
                <HiOutlineArrowTrendingUp className="h-3 w-3" />
                <span>{stat.trend}</span>
              </div>
            )}
            {stat.link && (
              <Link to={stat.link} className="mt-1 text-xs text-primary hover:underline">
                View all
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Middle row: Recent bookings & Recent entries */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <div className="rounded-xl bg-white shadow-sm border border-border">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-text">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-medium text-primary hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Date & Time</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-text-secondary">
                      No bookings yet
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-text">
                        #BK-{booking.bookingNumber || booking.id?.slice(-5).toUpperCase()}
                      </td>
                      <td className="px-5 py-3 text-text">{booking.customerName}</td>
                      <td className="px-5 py-3 text-text-secondary">{booking.service?.name || '—'}</td>
                      <td className="px-5 py-3 text-text-secondary">{formatDateTime(booking.preferredDate)}</td>
                      <td className="px-5 py-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-3">
                        <Link to={`/admin/bookings/${booking.id}`} className="text-primary hover:text-primary-700">
                          <HiOutlineEye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Employee Entries */}
        <div className="rounded-xl bg-white shadow-sm border border-border">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-text">Recent Employee Entries</h2>
            <Link to="/admin/employee-entries" className="text-xs font-medium text-primary hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Quantity</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-text-secondary">
                      No entries yet
                    </td>
                  </tr>
                ) : (
                  recentEntries.map((entry) => (
                    <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-text">
                        #EN-{entry.id?.slice(-5).toUpperCase()}
                      </td>
                      <td className="px-5 py-3 text-text">{entry.employee?.name || '—'}</td>
                      <td className="px-5 py-3 text-text-secondary">{entry.service?.name || entry.serviceName || '—'}</td>
                      <td className="px-5 py-3 text-text">{entry.quantity}</td>
                      <td className="px-5 py-3 font-medium text-text">{formatCurrency(entry.totalAmount)}</td>
                      <td className="px-5 py-3 text-text-secondary">{formatDateTime(entry.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Actions & Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bookings chart */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <h3 className="mb-4 text-sm font-semibold text-text">Bookings Overview</h3>
          <div className="h-52">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <Tooltip />
                  <Area type="monotone" dataKey="bookings" stroke="#2563EB" fill="#DBEAFE" strokeWidth={2} />
                  <Area type="monotone" dataKey="completed" stroke="#10B981" fill="#D1FAE5" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-text-secondary">
                No data yet
              </div>
            )}
          </div>
        </div>

        {/* Bookings by Status */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <h3 className="mb-4 text-sm font-semibold text-text">Bookings by Status</h3>
          <div className="h-52">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={BOOKING_STATUS_COLORS[entry.name] || '#6B7280'} />
                    ))}
                  </Pie>
                  <Legend
                    iconSize={8}
                    formatter={(value) => <span className="text-xs text-text-secondary">{value.replace('_', ' ')}</span>}
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-text-secondary">
                No data yet
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <h3 className="mb-4 text-sm font-semibold text-text">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/admin/services"
              className="flex items-center gap-3 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
            >
              <HiOutlinePlus className="h-4 w-4" />
              Add New Service
            </Link>
            <Link
              to="/admin/employees"
              className="flex items-center gap-3 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600"
            >
              <HiOutlineUserPlus className="h-4 w-4" />
              Add New Employee
            </Link>
            <Link
              to="/admin/qrcodes"
              className="flex items-center gap-3 rounded-lg bg-secondary px-4 py-2.5 text-sm font-medium text-white hover:bg-secondary-700"
            >
              <HiOutlineQrCode className="h-4 w-4" />
              Generate QR Code
            </Link>
            <Link
              to="/admin/reports"
              className="flex items-center gap-3 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-cyan-600"
            >
              <HiOutlineChartBar className="h-4 w-4" />
              View Reports
            </Link>
          </div>

          {/* QR Code preview placeholder */}
          <div className="mt-5 rounded-lg border border-border p-4 text-center">
            <h4 className="text-xs font-medium text-text">Generate QR Code</h4>
            <p className="text-[10px] text-text-secondary">Create QR code for booking portal</p>
            <div className="mx-auto mt-3 flex h-24 w-24 items-center justify-center rounded-lg bg-gray-100">
              <HiOutlineQrCode className="h-12 w-12 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
