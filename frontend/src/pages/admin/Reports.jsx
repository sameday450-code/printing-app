import { useState, useEffect } from 'react';
import { dashboardService } from '../../services';
import { formatCurrency, getApiError } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const STATUS_COLORS = ['#F59E0B', '#10B981', '#3B82F6', '#22C55E', '#EF4444'];

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await dashboardService.getSummary();
        setSummary(res.data.data);
      } catch (err) {
        toast.error(getApiError(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="mt-32" />;

  const summaryStats = summary?.stats;
  const statusData = summaryStats?.bookingsByStatus
    ? Object.entries(summaryStats.bookingsByStatus).map(([name, value]) => ({ name: name.replace('_', ' '), value }))
    : [];

  const weeklyData = summary?.weeklyOverview || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Reports</h1>
        <p className="text-sm text-text-secondary">Service performance and business analytics</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bookings by Status */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <h3 className="mb-4 text-sm font-semibold text-text">Bookings by Status</h3>
          <div className="h-64">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {statusData.map((_, i) => <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-text-secondary">No data</div>
            )}
          </div>
        </div>

        {/* Weekly Bookings */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <h3 className="mb-4 text-sm font-semibold text-text">Weekly Bookings</h3>
          <div className="h-64">
            {weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-text-secondary">No data</div>
            )}
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border text-center">
          <p className="text-xs text-text-secondary">Total Revenue</p>
          <p className="mt-1 text-xl font-bold text-text">{formatCurrency(summary?.totalRevenue || 0)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border text-center">
          <p className="text-xs text-text-secondary">Avg Booking Value</p>
          <p className="mt-1 text-xl font-bold text-text">{formatCurrency(summary?.avgBookingValue || 0)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border text-center">
          <p className="text-xs text-text-secondary">Total Entries</p>
          <p className="mt-1 text-xl font-bold text-text">{summary?.totalEntries || 0}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border text-center">
          <p className="text-xs text-text-secondary">Completion Rate</p>
          <p className="mt-1 text-xl font-bold text-text">{summary?.completionRate || 0}%</p>
        </div>
      </div>
    </div>
  );
}
