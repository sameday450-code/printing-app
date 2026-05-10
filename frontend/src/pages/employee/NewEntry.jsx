import { useState, useEffect } from 'react';
import { serviceService, categoryService, entryService } from '../../services';
import { formatCurrency, getApiError } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineCheckCircle } from 'react-icons/hi2';

export default function NewEntry() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [qualities, setQualities] = useState([]);

  const [form, setForm] = useState({
    categoryId: '',
    serviceId: '',
    qualityId: '',
    quantity: '',
  });

  const [unitPrice, setUnitPrice] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Load categories
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await categoryService.getActive();
        setCategories(res.data.data || []);
      } catch (err) {
        toast.error(getApiError(err));
      }
    };
    fetch();
  }, []);

  // Load services when category changes
  useEffect(() => {
    if (!form.categoryId) {
      setServices([]);
      return;
    }
    const fetch = async () => {
      try {
        const res = await serviceService.getAll({ categoryId: form.categoryId, limit: 100 });
        setServices(res.data.data?.services || res.data.data || []);
      } catch (err) {
        toast.error(getApiError(err));
      }
    };
    fetch();
    setForm((f) => ({ ...f, serviceId: '', qualityId: '' }));
    setQualities([]);
    setUnitPrice(0);
  }, [form.categoryId]);

  // Load qualities when service changes
  useEffect(() => {
    if (!form.serviceId) {
      setQualities([]);
      setUnitPrice(0);
      return;
    }
    const fetch = async () => {
      try {
        const res = await serviceService.getById(form.serviceId);
        const svc = res.data.data;
        setQualities(svc.qualities || []);
        if (!svc.qualities || svc.qualities.length === 0) {
          setUnitPrice(svc.basePrice || 0);
        }
      } catch (err) {
        toast.error(getApiError(err));
      }
    };
    fetch();
    setForm((f) => ({ ...f, qualityId: '' }));
  }, [form.serviceId]);

  // Update unit price when quality changes
  useEffect(() => {
    if (form.qualityId && qualities.length > 0) {
      const quality = qualities.find((q) => q.id === form.qualityId);
      const service = services.find((s) => s.id === form.serviceId);
      if (quality && service) {
        setUnitPrice(service.basePrice * quality.priceMultiplier);
      }
    } else if (form.serviceId && !form.qualityId) {
      const service = services.find((s) => s.id === form.serviceId);
      setUnitPrice(service?.basePrice || 0);
    }
  }, [form.qualityId, form.serviceId, qualities, services]);

  // Calculate total
  useEffect(() => {
    const qty = parseInt(form.quantity) || 0;
    setTotalAmount(unitPrice * qty);
  }, [unitPrice, form.quantity]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.serviceId || !form.quantity) {
      return toast.error('Please fill all required fields');
    }
    const qty = parseInt(form.quantity);
    if (qty <= 0) return toast.error('Quantity must be greater than 0');

    setSubmitting(true);
    try {
      await entryService.create({
        serviceId: form.serviceId,
        qualityId: form.qualityId || undefined,
        quantity: qty,
        unitPrice,
        totalAmount,
      });
      setSuccess(true);
      setForm({ categoryId: '', serviceId: '', qualityId: '', quantity: '' });
      setUnitPrice(0);
      setTotalAmount(0);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">New Entry</h1>
        <p className="text-sm text-text-secondary">Add new service entry</p>
      </div>

      {success && (
        <div className="flex items-center gap-3 rounded-lg bg-green-50 border border-green-200 p-4">
          <HiOutlineCheckCircle className="h-6 w-6 text-success flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-800">Entry submitted successfully!</p>
            <p className="text-xs text-green-600">Your entry has been recorded.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl bg-white p-6 shadow-sm border border-border space-y-5">
        {/* Service Selection */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-text">Select Service / Product</label>
            <select
              value={form.serviceId}
              onChange={(e) => setForm((f) => ({ ...f, serviceId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-employee focus:outline-none focus:ring-1 focus:ring-employee"
              required
            >
              <option value="">Select a service</option>
              {categories.map((cat) => (
                <optgroup key={cat.id} label={cat.name}>
                  {services.filter((s) => s.categoryId === cat.id).length > 0
                    ? services.filter((s) => s.categoryId === cat.id).map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))
                    : null}
                </optgroup>
              ))}
              {/* Also show all services flat if categories haven't loaded yet */}
              {categories.length === 0 && services.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text">Quality</label>
            <select
              value={form.qualityId}
              onChange={(e) => setForm((f) => ({ ...f, qualityId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-employee focus:outline-none focus:ring-1 focus:ring-employee"
              disabled={qualities.length === 0}
            >
              <option value="">{qualities.length === 0 ? 'No quality options' : 'Select quality'}</option>
              {qualities.map((q) => (
                <option key={q.id} value={q.id}>{q.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quantity & Price */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-text">Quantity</label>
            <div className="relative mt-1">
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                placeholder="Enter quantity"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-employee focus:outline-none focus:ring-1 focus:ring-employee"
                required
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">pcs</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text">Unit Price</label>
            <div className="mt-1 rounded-lg border border-border bg-gray-50 px-3 py-2.5 text-lg font-bold text-text">
              {formatCurrency(unitPrice)}
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="rounded-lg bg-gray-50 p-4 text-center">
          <p className="text-xs text-text-secondary">Total Amount</p>
          <p className="text-3xl font-bold text-text">{formatCurrency(totalAmount)}</p>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-employee-light py-3 text-sm font-semibold text-white transition-colors hover:bg-employee-hover disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Entry'}
        </button>
      </form>
    </div>
  );
}
