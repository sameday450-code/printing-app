import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../../context/SocketContext';
import { entryService } from '../../services';
import { formatDateTime, formatCurrency, getApiError } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';

export default function EmployeeEntries() {
  const { socket } = useSocket();
  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' };
      if (search) params.search = search;
      const res = await entryService.getAll(params);
      setEntries(res.data.data?.entries || []);
      setPagination(res.data.data?.pagination || null);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  useEffect(() => {
    if (!socket) return;
    const handleNewEntry = () => fetchEntries();
    socket.on('employee_entry_created', handleNewEntry);
    return () => { socket.off('employee_entry_created', handleNewEntry); };
  }, [socket, fetchEntries]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Employee Entries</h1>
        <p className="text-sm text-text-secondary">All service entries submitted by employees</p>
      </div>

      <div className="relative max-w-sm">
        <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search entries..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full rounded-lg border border-border bg-white py-2 pl-9 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-border">
        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : entries.length === 0 ? (
          <EmptyState title="No entries yet" description="Employee entries will appear here." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-5 py-3">Service</th>
                    <th className="px-5 py-3">Quality</th>
                    <th className="px-5 py-3">Quantity</th>
                    <th className="px-5 py-3">Unit Price</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Submitted At</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium">#EN-{entry.id?.slice(-5).toUpperCase()}</td>
                      <td className="px-5 py-3">{entry.employee?.name || '—'}</td>
                      <td className="px-5 py-3 text-text-secondary">{entry.service?.name || entry.serviceName || '—'}</td>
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
