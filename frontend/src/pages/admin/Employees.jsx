import { useState, useEffect, useCallback } from 'react';
import { employeeService } from '../../services';
import { getApiError } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi2';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await employeeService.getAll({ limit: 100 });
      setEmployees(res.data.data?.employees || res.data.data || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const openCreate = () => {
    setEditEmployee(null);
    setForm({ name: '', email: '', password: '', phone: '' });
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditEmployee(emp);
    setForm({ name: emp.name, email: emp.email, password: '', phone: emp.phone || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return toast.error('Name and email are required');
    if (!editEmployee && !form.password) return toast.error('Password is required for new employee');
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (editEmployee && !payload.password) delete payload.password;
      if (editEmployee) {
        await employeeService.update(editEmployee.id, payload);
        toast.success('Employee updated');
      } else {
        await employeeService.create(payload);
        toast.success('Employee created');
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await employeeService.delete(deleteConfirm.id);
      toast.success('Employee deleted');
      setDeleteConfirm(null);
      fetchEmployees();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="mt-32" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Employees</h1>
          <p className="text-sm text-text-secondary">Manage employee accounts</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
          <HiOutlinePlus className="h-4 w-4" /> Add Employee
        </button>
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-border">
        {employees.length === 0 ? (
          <EmptyState
            title="No employees yet"
            description="Add your first employee."
            action={<button onClick={openCreate} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Add Employee</button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-text-secondary">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Entries</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-text">{emp.name}</td>
                    <td className="px-5 py-3 text-text-secondary">{emp.email}</td>
                    <td className="px-5 py-3 text-text-secondary">{emp.phone || '—'}</td>
                    <td className="px-5 py-3">{emp._count?.entries ?? 0}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${emp.isActive !== false ? 'bg-green-50 text-success' : 'bg-gray-100 text-gray-500'}`}>
                        {emp.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(emp)} className="text-primary hover:text-primary-700"><HiOutlinePencil className="h-4 w-4" /></button>
                        <button onClick={() => setDeleteConfirm(emp)} className="text-danger hover:text-red-700"><HiOutlineTrash className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editEmployee ? 'Edit Employee' : 'Add Employee'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text">Full Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Email *</label>
            <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Password {editEmployee ? '(leave blank to keep current)' : '*'}</label>
            <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" {...(!editEmployee ? { required: true } : {})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Phone</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">
              {submitting ? 'Saving...' : editEmployee ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"?`}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
}
