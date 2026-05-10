import { useState, useEffect, useCallback } from 'react';
import { entryService } from '../../services';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

export default function MyEntries() {
  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await entryService.getMyEntries({ page, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
      setEntries(res.data.data?.entries || []);
      setPagination(res.data.data?.pagination || null);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">My Entries</h1>
        <p className="text-sm text-text-secondary">View all your submitted entries</p>
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-border">
        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : entries.length === 0 ? (
          <EmptyState title="No entries yet" description="Your submitted entries will appear here." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Service</th>
                    <th className="px-5 py-3">Quality</th>
                    <th className="px-5 py-3">Quantity</th>
                    <th className="px-5 py-3">Unit Price</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium">#EN-{entry.id?.slice(-5).toUpperCase()}</td>
                      <td className="px-5 py-3">{entry.service?.name || entry.serviceName || '—'}</td>
                      <td className="px-5 py-3 text-text-secondary">{entry.quality || '—'}</td>
                      <td className="px-5 py-3">{entry.quantity}</td>
                      <td className="px-5 py-3">{formatCurrency(entry.unitPrice)}</td>
                      <td className="px-5 py-3 font-semibold">{formatCurrency(entry.totalAmount)}</td>
                      <td className="px-5 py-3 text-text-secondary">{formatDateTime(entry.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
