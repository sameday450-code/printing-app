import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services';
import { formatDateTime, formatCurrency, getApiError } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';
import { HiOutlineEye, HiOutlineFunnel, HiOutlineMagnifyingGlass, HiOutlineCheckCircle, HiOutlineClock, HiOutlineExclamationTriangle } from 'react-icons/hi2';

const STATUSES = ['ALL', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function Bookings() {
  const { socket } = useSocket();
  const { user, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailModal, setDetailModal] = useState(false);

  const [filters, setFilters] = useState({
    status: searchParams.get('status') || 'ALL',
    search: '',
    page: 1,
  });

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: filters.page,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
      if (filters.status !== 'ALL') params.status = filters.status;
      if (filters.search) params.search = filters.search;

      console.log('Fetching bookings with params:', params);
      console.log('User info:', { user, isAdmin });
      
      const res = await bookingService.getAll(params);
      console.log('Bookings response:', res.data);
      
      setBookings(res.data.data?.bookings || []);
      setPagination(res.data.data?.pagination || null);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      const errorMessage = getApiError(err);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [filters, user, isAdmin]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    if (!socket) return;
    const handleNew = () => fetchBookings();
    const handleStatusUpdate = () => fetchBookings();
    socket.on('new_booking_created', handleNew);
    socket.on('booking_status_updated', handleStatusUpdate);
    return () => {
      socket.off('new_booking_created', handleNew);
      socket.off('booking_status_updated', handleStatusUpdate);
    };
  }, [socket, fetchBookings]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await bookingService.updateStatus(bookingId, newStatus);
      toast.success('Booking status updated');
      fetchBookings();
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const openDetail = async (booking) => {
    try {
      const res = await bookingService.getById(booking.id);
      setSelectedBooking(res.data.data);
      setDetailModal(true);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Bookings</h1>
          <p className="text-sm text-text-secondary">Manage all customer bookings</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 px-4 py-2">
            <p className="text-xs text-text-secondary">Total Bookings</p>
            <p className="text-2xl font-bold text-blue-600">{pagination?.total || 0}</p>
          </div>
        </div>
      </div>

      {/* Auth Status Debug Info */}
      {!isAdmin && (
        <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> You need admin privileges to view bookings. Current role: {user?.role || 'Not authenticated'}
          </p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4">
          <p className="text-sm text-red-800">
            <strong>Error:</strong> {error}
          </p>
          <button
            onClick={() => fetchBookings()}
            className="mt-2 text-xs text-red-700 font-medium hover:text-red-900 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer name or ID..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            className="w-full rounded-lg border border-border bg-white py-2 pl-9 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2">
          <HiOutlineFunnel className="h-4 w-4 text-text-secondary" />
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFilters((f) => ({ ...f, status: s, page: 1 }))}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filters.status === s
                  ? 'bg-primary text-white'
                  : 'bg-white text-text-secondary border border-border hover:bg-gray-50'
              }`}
            >
              {s === 'ALL' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white shadow-sm border border-border overflow-hidden">
        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : bookings.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <HiOutlineClock className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-lg font-semibold text-text mb-1">No bookings yet</h3>
            <p className="text-sm text-text-secondary">Bookings from customers will appear here</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                    <th className="px-5 py-3">Booking ID</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Service</th>
                    <th className="px-5 py-3">Date & Time</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Update Status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                      <td className="px-5 py-3">
                        <p className="font-mono font-medium text-primary">{booking.bookingNumber}</p>
                      </td>
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-text">{booking.customerName}</p>
                          <p className="text-xs text-text-secondary">{booking.customerEmail || '—'}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-text-secondary">{booking.customerPhone}</td>
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-text">{booking.service?.name || '—'}</p>
                          <p className="text-xs text-text-secondary">{booking.service?.category?.name || '—'}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-text-secondary">
                        <p>{new Date(booking.preferredDate).toLocaleDateString()}</p>
                        <p className="text-xs">{booking.preferredTime}</p>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={booking.status}
                          onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                          className="rounded-md border border-border bg-white px-2.5 py-1.5 text-xs font-medium focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {STATUSES.filter((s) => s !== 'ALL').map((s) => (
                            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => openDetail(booking)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          <HiOutlineEye className="h-4 w-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
          </>
        )}
      </div>

      {/* Booking detail modal */}
      <Modal isOpen={detailModal} onClose={() => setDetailModal(false)} title="Booking Details" size="lg">
        {selectedBooking && (
          <div className="space-y-6">
            {/* Status Section */}
            <div className="rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-text-secondary mb-1">Booking Status</p>
                  <p className="font-mono text-sm font-bold text-text">{selectedBooking.bookingNumber}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={selectedBooking.status} />
                  <p className="text-xs text-text-secondary mt-2">
                    {new Date(selectedBooking.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div>
              <h3 className="font-semibold text-text mb-3">Customer Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
                  <p className="text-xs text-text-secondary font-medium mb-1">Name</p>
                  <p className="text-sm font-medium text-text">{selectedBooking.customerName}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
                  <p className="text-xs text-text-secondary font-medium mb-1">Phone</p>
                  <p className="text-sm font-medium text-text">{selectedBooking.customerPhone}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200 col-span-2">
                  <p className="text-xs text-text-secondary font-medium mb-1">Email</p>
                  <p className="text-sm font-medium text-text">{selectedBooking.customerEmail || '—'}</p>
                </div>
              </div>
            </div>

            {/* Service & Details */}
            <div>
              <h3 className="font-semibold text-text mb-3">Order Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 p-3 border border-blue-100">
                  <p className="text-xs text-text-secondary font-medium mb-1">Service</p>
                  <p className="text-sm font-medium text-text">{selectedBooking.service?.name || '—'}</p>
                  <p className="text-xs text-text-secondary">{selectedBooking.service?.category?.name || '—'}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
                  <p className="text-xs text-text-secondary font-medium mb-1">Quantity</p>
                  <p className="text-lg font-bold text-text">{selectedBooking.quantity}</p>
                </div>
                {selectedBooking.quality && (
                  <div className="rounded-lg bg-purple-50 p-3 border border-purple-100">
                    <p className="text-xs text-text-secondary font-medium mb-1">Quality</p>
                    <p className="text-sm font-medium text-text">{selectedBooking.quality?.name || selectedBooking.quality}</p>
                  </div>
                )}
                {selectedBooking.size && (
                  <div className="rounded-lg bg-amber-50 p-3 border border-amber-100">
                    <p className="text-xs text-text-secondary font-medium mb-1">Size</p>
                    <p className="text-sm font-medium text-text">{selectedBooking.size?.name || selectedBooking.size}</p>
                  </div>
                )}
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
                  <p className="text-xs text-text-secondary font-medium mb-1">Unit Price</p>
                  <p className="text-sm font-medium text-text">{formatCurrency(selectedBooking.unitPrice)}</p>
                </div>
                <div className="rounded-lg bg-green-50 p-3 border border-green-100">
                  <p className="text-xs text-text-secondary font-medium mb-1">Total Amount</p>
                  <p className="text-lg font-bold text-green-700">{formatCurrency(selectedBooking.totalAmount || 0)}</p>
                </div>
              </div>
            </div>

            {/* Schedule */}
            <div>
              <h3 className="font-semibold text-text mb-3">Scheduled Appointment</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
                  <p className="text-xs text-text-secondary font-medium mb-1">Date</p>
                  <p className="text-sm font-medium text-text">{new Date(selectedBooking.preferredDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
                  <p className="text-xs text-text-secondary font-medium mb-1">Time</p>
                  <p className="text-sm font-medium text-text">{selectedBooking.preferredTime || '—'}</p>
                </div>
              </div>
            </div>

            {/* Notes */}
            {selectedBooking.additionalNotes && (
              <div>
                <h3 className="font-semibold text-text mb-3">Additional Notes</h3>
                <div className="rounded-lg bg-yellow-50 border border-yellow-100 p-3">
                  <p className="text-sm text-text">{selectedBooking.additionalNotes}</p>
                </div>
              </div>
            )}

            {/* Status Update */}
            <div className="border-t border-border pt-4 space-y-3">
              <label className="block text-sm font-semibold text-text">Update Status</label>
              <select
                value={selectedBooking.status}
                onChange={(e) => handleStatusChange(selectedBooking.id, e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm font-medium focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {STATUSES.filter((s) => s !== 'ALL').map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
