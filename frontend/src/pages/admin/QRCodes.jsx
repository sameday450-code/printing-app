import { useState, useEffect, useCallback } from 'react';
import { qrcodeService, categoryService, serviceService } from '../../services';
import { getApiError } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineArrowDownTray, HiOutlineShare, HiOutlineQrCode } from 'react-icons/hi2';

export default function QRCodes() {
  const [qrcodes, setQrcodes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'GENERAL', categoryId: '', serviceId: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [qrRes, catRes, svcRes] = await Promise.all([
        qrcodeService.getAll(),
        categoryService.getActive(),
        serviceService.getAll({ limit: 100 }),
      ]);
      setQrcodes(qrRes.data.data || []);
      setCategories(catRes.data.data || []);
      setServices(svcRes.data.data?.services || svcRes.data.data || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('QR code name is required');
    setSubmitting(true);
    try {
      await qrcodeService.generate(form);
      toast.success('QR code generated');
      setModalOpen(false);
      setForm({ name: '', type: 'GENERAL', categoryId: '', serviceId: '' });
      fetchAll();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await qrcodeService.delete(deleteConfirm.id);
      toast.success('QR code deleted');
      setDeleteConfirm(null);
      fetchAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const downloadQR = (qr) => {
    if (qr.qrImageUrl) {
      const link = document.createElement('a');
      link.href = qr.qrImageUrl;
      link.download = `qr-${qr.name}.png`;
      link.click();
    } else {
      toast.error('QR image not available');
    }
  };

  const shareQR = async (qr) => {
    const url = qr.targetUrl || `${window.location.origin}/booking?qr=${qr.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Booking link copied to clipboard');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="mt-32" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">QR Codes</h1>
          <p className="text-sm text-text-secondary">Generate and manage booking QR codes</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-secondary-700">
          <HiOutlinePlus className="h-4 w-4" /> Generate QR Code
        </button>
      </div>

      {qrcodes.length === 0 ? (
        <div className="rounded-xl bg-white p-12 shadow-sm border border-border">
          <EmptyState
            icon={<HiOutlineQrCode />}
            title="No QR codes generated"
            description="Create QR codes for customers to scan and book services."
            action={<button onClick={() => setModalOpen(true)} className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white">Generate QR Code</button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {qrcodes.map((qr) => (
            <div key={qr.id} className="rounded-xl bg-white p-5 shadow-sm border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-text">{qr.name}</h3>
                  <p className="text-xs text-text-secondary capitalize">{qr.type?.toLowerCase().replace('_', ' ') || 'General'}</p>
                </div>
                <button onClick={() => setDeleteConfirm(qr)} className="text-danger hover:text-red-700">
                  <HiOutlineTrash className="h-4 w-4" />
                </button>
              </div>
              <div className="mx-auto my-4 flex h-32 w-32 items-center justify-center rounded-lg bg-gray-50">
                {qr.qrImageUrl ? (
                  <img src={qr.qrImageUrl} alt={qr.name} className="h-full w-full object-contain p-2" />
                ) : (
                  <HiOutlineQrCode className="h-16 w-16 text-gray-300" />
                )}
              </div>
              <div className="mb-3 text-center text-xs text-text-secondary">
                Scans: {qr.scanCount || 0}
              </div>
              <div className="flex gap-2">
                <button onClick={() => downloadQR(qr)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-2 text-xs font-medium text-text-secondary hover:bg-gray-50">
                  <HiOutlineArrowDownTray className="h-3.5 w-3.5" /> Download
                </button>
                <button onClick={() => shareQR(qr)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-2 text-xs font-medium text-text-secondary hover:bg-gray-50">
                  <HiOutlineShare className="h-3.5 w-3.5" /> Share Link
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Generate Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate QR Code">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text">QR Code Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Front Door QR" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Type</label>
            <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value, categoryId: '', serviceId: '' }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none">
              <option value="GENERAL">General Booking Portal</option>
              <option value="CATEGORY">Specific Category</option>
              <option value="SERVICE">Specific Service</option>
            </select>
          </div>
          {form.type === 'CATEGORY' && (
            <div>
              <label className="block text-sm font-medium text-text">Category</label>
              <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          {form.type === 'SERVICE' && (
            <div>
              <label className="block text-sm font-medium text-text">Service</label>
              <select value={form.serviceId} onChange={(e) => setForm((f) => ({ ...f, serviceId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none">
                <option value="">Select service</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-secondary-700 disabled:opacity-50">
              {submitting ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete QR Code"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"?`}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
}
