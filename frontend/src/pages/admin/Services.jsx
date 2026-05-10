import { useState, useEffect, useCallback } from 'react';
import { serviceService, categoryService } from '../../services';
import { formatCurrency, getApiError } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineCog6Tooth, HiOutlineSparkles, HiOutlineSwatch } from 'react-icons/hi2';

export default function Services() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editService, setEditService] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [qualityModal, setQualityModal] = useState(null); // service object
  const [sizeModal, setSizeModal] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', categoryId: '', basePrice: '' });
  const [submitting, setSubmitting] = useState(false);

  // Quality/Size form
  const [qualityForm, setQualityForm] = useState({ name: '', unitPrice: '' });
  const [sizeForm, setSizeForm] = useState({ name: '' });

  const fetchServices = useCallback(async () => {
    try {
      const [servRes, catRes] = await Promise.all([
        serviceService.getAll({ limit: 100 }),
        categoryService.getActive(),
      ]);
      setServices(servRes.data.data?.services || servRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  const openCreate = () => {
    setEditService(null);
    setForm({ name: '', description: '', categoryId: categories[0]?.id || '', basePrice: '' });
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditService(svc);
    setForm({
      name: svc.name,
      description: svc.description || '',
      categoryId: svc.categoryId,
      basePrice: String(svc.basePrice || ''),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.categoryId || !form.basePrice) return toast.error('Please fill all required fields');
    setSubmitting(true);
    try {
      const payload = { ...form, basePrice: parseFloat(form.basePrice) };
      if (editService) {
        await serviceService.update(editService.id, payload);
        toast.success('Service updated');
      } else {
        await serviceService.create(payload);
        toast.success('Service created');
      }
      setModalOpen(false);
      fetchServices();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await serviceService.delete(deleteConfirm.id);
      toast.success('Service deleted');
      setDeleteConfirm(null);
      fetchServices();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  // Quality management
  const handleAddQuality = async (e) => {
    e.preventDefault();
    if (!qualityForm.name.trim()) return toast.error('Quality name is required');
    if (!qualityForm.unitPrice || parseFloat(qualityForm.unitPrice) < 0) return toast.error('Unit price is required and must be positive');
    try {
      await serviceService.addQuality(qualityModal.id, {
        name: qualityForm.name,
        unitPrice: parseFloat(qualityForm.unitPrice),
      });
      toast.success('Quality option added');
      setQualityForm({ name: '', unitPrice: '' });
      fetchServices();
      // Refresh the quality modal data
      const res = await serviceService.getById(qualityModal.id);
      setQualityModal(res.data.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDeleteQuality = async (qualityId) => {
    try {
      await serviceService.deleteQuality(qualityModal.id, qualityId);
      toast.success('Quality removed');
      const res = await serviceService.getById(qualityModal.id);
      setQualityModal(res.data.data);
      fetchServices();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  // Size management
  const handleAddSize = async (e) => {
    e.preventDefault();
    if (!sizeForm.name.trim()) return toast.error('Size name is required');
    try {
      await serviceService.addSize(sizeModal.id, {
        name: sizeForm.name,
      });
      toast.success('Size option added');
      setSizeForm({ name: '' });
      fetchServices();
      const res = await serviceService.getById(sizeModal.id);
      setSizeModal(res.data.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDeleteSize = async (sizeId) => {
    try {
      await serviceService.deleteSize(sizeModal.id, sizeId);
      toast.success('Size removed');
      const res = await serviceService.getById(sizeModal.id);
      setSizeModal(res.data.data);
      fetchServices();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const openQualityModal = async (svc) => {
    try {
      const res = await serviceService.getById(svc.id);
      setQualityModal(res.data.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const openSizeModal = async (svc) => {
    try {
      const res = await serviceService.getById(svc.id);
      setSizeModal(res.data.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="mt-32" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Services</h1>
          <p className="text-sm text-text-secondary">Manage printing services and products</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          <HiOutlinePlus className="h-4 w-4" /> Add Service
        </button>
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-border">
        {services.length === 0 ? (
          <EmptyState
            title="No services yet"
            description="Create your first printing service."
            action={<button onClick={openCreate} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Add Service</button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Base Price</th>
                  <th className="px-5 py-3">Qualities</th>
                  <th className="px-5 py-3">Sizes</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((svc) => (
                  <tr key={svc.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-text">{svc.name}</td>
                    <td className="px-5 py-3 text-text-secondary">{svc.category?.name || '—'}</td>
                    <td className="px-5 py-3">{svc.basePrice ? formatCurrency(svc.basePrice) : 'Not set'}</td>
                    <td className="px-5 py-3">
                      <button onClick={() => openQualityModal(svc)} className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100">
                        <HiOutlineSparkles className="h-3.5 w-3.5" />
                        {svc._count?.qualityOptions ?? svc.qualityOptions?.length ?? 0}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => openSizeModal(svc)} className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-700 hover:bg-purple-100">
                        <HiOutlineSwatch className="h-3.5 w-3.5" />
                        {svc._count?.sizeOptions ?? svc.sizeOptions?.length ?? 0}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${svc.isActive !== false ? 'bg-green-50 text-success' : 'bg-gray-100 text-gray-500'}`}>
                        {svc.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(svc)} title="Edit service" className="rounded-md p-1.5 text-text-secondary hover:bg-gray-100"><HiOutlinePencil className="h-4 w-4" /></button>
                        <button onClick={() => setDeleteConfirm(svc)} title="Delete service" className="rounded-md p-1.5 text-text-secondary hover:bg-red-50 hover:text-danger"><HiOutlineTrash className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Service Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editService ? 'Edit Service' : 'Create Service'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text">Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Category *</label>
            <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" required>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Base Price *</label>
            <input type="number" step="0.01" min="0" value={form.basePrice} onChange={(e) => setForm((f) => ({ ...f, basePrice: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">
              {submitting ? 'Saving...' : editService ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quality Options Modal */}
      <Modal isOpen={!!qualityModal} onClose={() => setQualityModal(null)} title={`Quality Options — ${qualityModal?.name || ''}`} size="lg">
        {qualityModal && (
          <div className="space-y-6">
            {/* Add Quality Form */}
            <div className="rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 p-4">
              <div className="mb-3 flex items-center gap-2">
                <HiOutlineSparkles className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-text">Add New Quality</h3>
              </div>
              <form onSubmit={handleAddQuality} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-text-secondary mb-1">Quality Name</label>
                    <input 
                      type="text" 
                      value={qualityForm.name} 
                      onChange={(e) => setQualityForm((f) => ({ ...f, name: e.target.value }))} 
                      placeholder="e.g. Premium, Standard, Budget" 
                      className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">Unit Price</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      min="0" 
                      value={qualityForm.unitPrice} 
                      onChange={(e) => setQualityForm((f) => ({ ...f, unitPrice: e.target.value }))} 
                      placeholder="0.00" 
                      className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400" 
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="w-full sm:w-auto rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 active:bg-blue-800 transition-colors"
                >
                  <HiOutlinePlus className="mr-1.5 inline h-4 w-4" />
                  Add Quality
                </button>
              </form>
            </div>

            {/* Quality List */}
            <div>
              <h3 className="text-sm font-semibold text-text mb-3">Quality Options ({qualityModal.qualityOptions?.length ?? 0})</h3>
              {qualityModal.qualityOptions?.length > 0 ? (
                <div className="space-y-2">
                  {qualityModal.qualityOptions.map((q) => (
                    <div key={q.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 hover:border-gray-300 hover:bg-white transition-colors">
                      <div>
                        <p className="font-medium text-text">{q.name}</p>
                        <p className="text-sm text-text-secondary">{formatCurrency(q.unitPrice)} per unit</p>
                      </div>
                      <button 
                        onClick={() => handleDeleteQuality(q.id)} 
                        className="rounded-lg p-2 text-text-secondary hover:bg-red-50 hover:text-danger transition-colors"
                        title="Delete quality"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center">
                  <HiOutlineSparkles className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                  <p className="text-sm text-text-secondary">No quality options yet</p>
                  <p className="text-xs text-text-muted">Add one above to get started</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Size Options Modal */}
      <Modal isOpen={!!sizeModal} onClose={() => setSizeModal(null)} title={`Size Options — ${sizeModal?.name || ''}`} size="lg">
        {sizeModal && (
          <div className="space-y-6">
            {/* Add Size Form */}
            <div className="rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 p-4">
              <div className="mb-3 flex items-center gap-2">
                <HiOutlineSwatch className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-text">Add New Size</h3>
              </div>
              <form onSubmit={handleAddSize} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Size Name</label>
                  <input 
                    type="text" 
                    value={sizeForm.name} 
                    onChange={(e) => setSizeForm((f) => ({ ...f, name: e.target.value }))} 
                    placeholder="e.g. A4, A3, A5, Custom" 
                    className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2.5 text-sm focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400" 
                  />
                </div>
                <button 
                  type="submit" 
                  className="w-full rounded-lg bg-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-purple-700 active:bg-purple-800 transition-colors"
                >
                  <HiOutlinePlus className="mr-1.5 inline h-4 w-4" />
                  Add Size
                </button>
              </form>
            </div>

            {/* Size List */}
            <div>
              <h3 className="text-sm font-semibold text-text mb-3">Size Options ({sizeModal.sizeOptions?.length ?? 0})</h3>
              {sizeModal.sizeOptions?.length > 0 ? (
                <div className="space-y-2">
                  {sizeModal.sizeOptions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 hover:border-gray-300 hover:bg-white transition-colors">
                      <div>
                        <p className="font-medium text-text">{s.name}</p>
                      </div>
                      <button 
                        onClick={() => handleDeleteSize(s.id)} 
                        className="rounded-lg p-2 text-text-secondary hover:bg-red-50 hover:text-danger transition-colors"
                        title="Delete size"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center">
                  <HiOutlineSwatch className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                  <p className="text-sm text-text-secondary">No size options yet</p>
                  <p className="text-xs text-text-muted">Add one above to get started</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Service"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"?`}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
}
