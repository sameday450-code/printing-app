import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services';
import { getApiError } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function EmployeeProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setSubmitting(true);
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-text">Profile</h1>

      <div className="rounded-xl bg-white p-6 shadow-sm border border-border space-y-3">
        <div>
          <p className="text-xs text-text-secondary">Name</p>
          <p className="text-sm font-medium">{user?.name}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Email</p>
          <p className="text-sm font-medium">{user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Role</p>
          <p className="text-sm font-medium">Employee</p>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm border border-border">
        <h3 className="mb-4 text-sm font-semibold text-text">Change Password</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text">Current Password</label>
            <input type="password" value={form.currentPassword} onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-employee focus:outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">New Password</label>
            <input type="password" value={form.newPassword} onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-employee focus:outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Confirm Password</label>
            <input type="password" value={form.confirmPassword} onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-employee focus:outline-none" required />
          </div>
          <button type="submit" disabled={submitting} className="rounded-lg bg-employee-light px-4 py-2 text-sm font-medium text-white hover:bg-employee-hover disabled:opacity-50">
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
