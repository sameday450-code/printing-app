import { useState, useEffect } from 'react';
import { entryService } from '../../services';
import { formatCurrency, getApiError } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HiOutlineClipboardDocumentList,
  HiOutlineCurrencyDollar,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalEntries: 0, todayEntries: 0, totalAmount: 0 });
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await entryService.getMyEntries({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });
        const entries = res.data.data?.entries || [];
        setRecentEntries(entries);
        const today = new Date().toDateString();
        const todayEntries = entries.filter((e) => new Date(e.createdAt).toDateString() === today);
        const total = entries.reduce((sum, e) => sum + (e.totalAmount || 0), 0);
        setStats({
          totalEntries: res.data.data?.pagination?.totalCount || entries.length,
          todayEntries: todayEntries.length,
          totalAmount: total,
        });
      } catch (err) {
        toast.error(getApiError(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Welcome, {user?.name || 'Employee'}</h1>
        <p className="text-sm text-text-secondary">Here's your activity summary</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2.5 text-employee">
              <HiOutlineClipboardDocumentList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Total Entries</p>
              <p className="text-xl font-bold text-text">{stats.totalEntries}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-primary">
              <HiOutlineCalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Today's Entries</p>
              <p className="text-xl font-bold text-text">{stats.todayEntries}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-2.5 text-warning">
              <HiOutlineCurrencyDollar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Total Amount</p>
              <p className="text-xl font-bold text-text">{formatCurrency(stats.totalAmount)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent entries */}
      <div className="rounded-xl bg-white shadow-sm border border-border">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-text">Recent Entries</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-employee" />
          </div>
        ) : recentEntries.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-text-secondary">No entries yet. Start by creating a new entry.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Quality</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentEntries.map((e) => (
                  <tr key={e.id} className="border-b border-border last:border-0">
                    <td className="px-5 py-3 font-medium">{e.service?.name || e.serviceName || '—'}</td>
                    <td className="px-5 py-3 text-text-secondary">{e.quality || '—'}</td>
                    <td className="px-5 py-3">{e.quantity}</td>
                    <td className="px-5 py-3 font-semibold">{formatCurrency(e.totalAmount)}</td>
                    <td className="px-5 py-3 text-text-secondary">{new Date(e.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
