import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categoryService, bookingService, qrcodeService } from '../../services';
import { formatCurrency, getApiError } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineCheckCircle } from 'react-icons/hi2';

const STEPS = ['Service Details', 'Date & Time', 'Your Details', 'Confirm Booking'];

export default function BookingPortal() {
  const [searchParams] = useSearchParams();
  const qrId = searchParams.get('qr');
  const categoryParam = searchParams.get('category');
  const serviceParam = searchParams.get('service');

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [qualities, setQualities] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const [form, setForm] = useState({
    categoryId: categoryParam || '',
    serviceId: serviceParam || '',
    qualityId: '',
    sizeId: '',
    quantity: '1',
    preferredDate: '',
    preferredTime: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    notes: '',
  });

  // Track QR scan
  useEffect(() => {
    if (qrId) {
      qrcodeService.trackScan(qrId).catch(() => {});
    }
  }, [qrId]);

  // Load categories with their services
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await categoryService.getActive();
        setCategories(res.data.data || res.data || []);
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
      setQualities([]);
      setSizes([]);
      return; 
    }
    // Extract services from the selected category
    const category = categories.find((c) => c.id === form.categoryId);
    if (category && category.services) {
      setServices(category.services);
    } else {
      setServices([]);
    }
    setQualities([]);
    setSizes([]);
  }, [form.categoryId, categories]);

  // Load service details when service changes
  useEffect(() => {
    if (!form.serviceId) {
      setQualities([]);
      setSizes([]);
      setSelectedService(null);
      return;
    }
    // Find service from already-loaded services
    const service = services.find((s) => s.id === form.serviceId);
    if (service) {
      setSelectedService(service);
      setQualities(service.qualityOptions || []);
      setSizes(service.sizeOptions || []);
    }
  }, [form.serviceId, services]);

  const getUnitPrice = () => {
    if (!selectedService) return 0;
    
    // If a quality is selected, use its unit price
    if (form.qualityId) {
      const quality = qualities.find((q) => q.id === form.qualityId);
      return quality ? parseFloat(quality.unitPrice) : parseFloat(selectedService.basePrice || 0);
    }
    
    // Otherwise use base price
    return parseFloat(selectedService.basePrice || 0);
  };

  const getTotalPrice = () => {
    const unitPrice = getUnitPrice();
    const quantity = parseInt(form.quantity, 10) || 0;
    return unitPrice * quantity;
  };

  // Get minimum bookable date (today)
  const getMinDate = () => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  };

  // Navigate to previous step
  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  // Submit booking on final step
  const handleSubmit = async () => {
    if (!validateStep()) return;
    
    setSubmitting(true);
    try {
      const unitPrice = getUnitPrice();
      const quantity = parseInt(form.quantity, 10);
      const totalAmount = unitPrice * quantity;

      await bookingService.create({
        categoryId: form.categoryId,
        serviceId: form.serviceId,
        qualityId: form.qualityId || undefined,
        sizeId: form.sizeId || undefined,
        quantity: quantity,
        unitPrice: unitPrice,
        totalAmount: totalAmount,
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim() || undefined,
        additionalNotes: form.notes.trim() || undefined,
        qrCodeId: qrId || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        if (!form.categoryId || !form.serviceId) {
          toast.error('Please select a category and service');
          return false;
        }
        if (parseInt(form.quantity) <= 0) {
          toast.error('Quantity must be at least 1');
          return false;
        }
        return true;
      case 2:
        if (!form.preferredDate) {
          toast.error('Please select a preferred date');
          return false;
        }
        if (!form.preferredTime) {
          toast.error('Please select a preferred time');
          return false;
        }
        const selectedDate = new Date(form.preferredDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
          toast.error('Cannot book a past date');
          return false;
        }
        return true;
      case 3:
        if (!form.customerName.trim()) {
          toast.error('Please enter your name');
          return false;
        }
        if (!form.customerPhone.trim()) {
          toast.error('Please enter your phone number');
          return false;
        }
        if (form.customerPhone.replace(/\D/g, '').length < 7) {
          toast.error('Please enter a valid phone number');
          return false;
        }
        if (form.customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) {
          toast.error('Please enter a valid email address');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = async () => {
    if (!validateStep()) return;
    if (step < 4) {
      setStep(step + 1);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-sm border border-border">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
          <HiOutlineCheckCircle className="h-10 w-10 text-success" />
        </div>
        <h2 className="text-xl font-bold text-text">Booking Confirmed!</h2>
        <p className="mt-2 text-sm text-text-secondary">
          Thank you, {form.customerName}! Your booking has been submitted successfully. We will contact you shortly to confirm your appointment.
        </p>
        <div className="mt-6 rounded-lg bg-gray-50 p-4 text-left text-sm">
          <div className="flex justify-between border-b border-border py-2">
            <span className="text-text-secondary">Service</span>
            <span className="font-medium">{selectedService?.name}</span>
          </div>
          <div className="flex justify-between border-b border-border py-2">
            <span className="text-text-secondary">Date</span>
            <span className="font-medium">{form.preferredDate}</span>
          </div>
          <div className="flex justify-between border-b border-border py-2">
            <span className="text-text-secondary">Time</span>
            <span className="font-medium">{form.preferredTime}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-text-secondary">Total</span>
            <span className="font-bold text-secondary">{formatCurrency(getTotalPrice())}</span>
          </div>
        </div>
        <button
          onClick={() => { setSubmitted(false); setStep(1); setForm({ categoryId: '', serviceId: '', qualityId: '', sizeId: '', quantity: '1', preferredDate: '', preferredTime: '', customerName: '', customerPhone: '', customerEmail: '', notes: '' }); }}
          className="mt-6 w-full rounded-lg bg-secondary py-2.5 text-sm font-medium text-white hover:bg-secondary-700"
        >
          Book Another Service
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="flex items-center justify-center gap-2">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
              step > i + 1 ? 'bg-success text-white' :
              step === i + 1 ? 'bg-secondary text-white' :
              'bg-gray-200 text-text-secondary'
            }`}>
              {i + 1}
            </div>
            <span className={`ml-2 hidden text-xs font-medium sm:block ${step === i + 1 ? 'text-secondary' : 'text-text-secondary'}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <div className={`mx-3 h-0.5 w-8 ${step > i + 1 ? 'bg-success' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main form */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-border">
            {/* Step 1: Service Details */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Select Your Service</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-text">Category *</label>
                    <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary" required>
                      <option value="">Select category</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">Service / Product *</label>
                    <select value={form.serviceId} onChange={(e) => setForm((f) => ({ ...f, serviceId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none" disabled={services.length === 0}>
                      <option value="">{services.length === 0 ? 'Select a category first' : 'Select service'}</option>
                      {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">Quality</label>
                    <select value={form.qualityId} onChange={(e) => setForm((f) => ({ ...f, qualityId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none" disabled={qualities.length === 0}>
                      <option value="">{qualities.length === 0 ? 'Select a service first' : 'Select quality'}</option>
                      {qualities.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">Size</label>
                    <select value={form.sizeId} onChange={(e) => setForm((f) => ({ ...f, sizeId: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none" disabled={sizes.length === 0}>
                      <option value="">{sizes.length === 0 ? 'Select a service first' : 'Select size'}</option>
                      {sizes.map((s) => <option key={s.id} value={s.id}>{s.label || s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-text">Quantity</label>
                    <div className="relative mt-1">
                      <input type="number" min="1" value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">pcs</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">Unit Price</label>
                    <div className="mt-1 rounded-lg border border-border bg-gray-50 px-3 py-2.5 text-sm font-medium">
                      {formatCurrency(getUnitPrice())}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">Total Price</label>
                    <div className="mt-1 rounded-lg border border-border bg-gray-50 px-3 py-2.5 text-sm font-bold text-secondary">
                      {formatCurrency(getTotalPrice())}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Date & Time */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Select Date & Time</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-text">Preferred Date *</label>
                    <input type="date" min={getMinDate()} value={form.preferredDate} onChange={(e) => setForm((f) => ({ ...f, preferredDate: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">Preferred Time *</label>
                    <input type="time" value={form.preferredTime} onChange={(e) => setForm((f) => ({ ...f, preferredTime: e.target.value }))} className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary" required />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Contact Details */}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Your Contact Details</h3>
                <div>
                  <label className="block text-sm font-medium text-text">Full Name *</label>
                  <input type="text" value={form.customerName} onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))} placeholder="Enter your full name" className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text">Phone Number *</label>
                  <input type="tel" value={form.customerPhone} onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))} placeholder="Enter your phone number" className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text">Email (optional)</label>
                  <input type="email" value={form.customerEmail} onChange={(e) => setForm((f) => ({ ...f, customerEmail: e.target.value }))} placeholder="Enter your email" className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text">Additional Notes</label>
                  <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={3} placeholder="Any special requests..." className="mt-1 w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-secondary focus:outline-none" />
                </div>
              </div>
            )}

            {/* Step 4: Confirm */}
            {step === 4 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Confirm Your Booking</h3>
                <div className="rounded-lg bg-gray-50 p-4 space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-text-secondary">Service</span><span className="font-medium">{selectedService?.name}</span></div>
                  {form.qualityId && <div className="flex justify-between"><span className="text-text-secondary">Quality</span><span className="font-medium">{qualities.find(q => q.id === form.qualityId)?.name || '—'}</span></div>}
                  {form.sizeId && <div className="flex justify-between"><span className="text-text-secondary">Size</span><span className="font-medium">{sizes.find(s => s.id === form.sizeId)?.name || '—'}</span></div>}
                  <div className="flex justify-between"><span className="text-text-secondary">Quantity</span><span className="font-medium">{form.quantity} pcs</span></div>
                  <div className="flex justify-between"><span className="text-text-secondary">Date</span><span className="font-medium">{form.preferredDate}</span></div>
                  <div className="flex justify-between"><span className="text-text-secondary">Time</span><span className="font-medium">{form.preferredTime}</span></div>
                  <div className="flex justify-between"><span className="text-text-secondary">Name</span><span className="font-medium">{form.customerName}</span></div>
                  <div className="flex justify-between"><span className="text-text-secondary">Phone</span><span className="font-medium">{form.customerPhone}</span></div>
                  {form.customerEmail && <div className="flex justify-between"><span className="text-text-secondary">Email</span><span className="font-medium">{form.customerEmail}</span></div>}
                  {form.notes && <div className="flex justify-between"><span className="text-text-secondary">Notes</span><span className="font-medium">{form.notes}</span></div>}
                  <div className="border-t border-border pt-3 flex justify-between">
                    <span className="font-semibold text-text">Total Amount</span>
                    <span className="text-lg font-bold text-secondary">{formatCurrency(getTotalPrice())}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="mt-6 flex justify-between">
              {step > 1 ? (
                <button onClick={prevStep} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium text-text-secondary hover:bg-gray-50">
                  Back
                </button>
              ) : <div />}
              {step < 4 ? (
                <button onClick={nextStep} className="rounded-lg bg-secondary px-6 py-2.5 text-sm font-medium text-white hover:bg-secondary-700">
                  Next Step
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={submitting} className="rounded-lg bg-secondary px-8 py-2.5 text-sm font-bold text-white hover:bg-secondary-700 disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Confirm Booking'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 rounded-2xl bg-white p-5 shadow-sm border border-border">
            <h4 className="text-sm font-semibold text-text mb-3">Your Selection</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Service</span>
                <span className="font-medium">{selectedService?.name || '—'}</span>
              </div>
              {form.qualityId && (
                <div className="flex justify-between">
                  <span className="text-text-secondary">Quality</span>
                  <span className="font-medium">{qualities.find(q => q.id === form.qualityId)?.name}</span>
                </div>
              )}
              {form.sizeId && (
                <div className="flex justify-between">
                  <span className="text-text-secondary">Size</span>
                  <span className="font-medium">{sizes.find(s => s.id === form.sizeId)?.name}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-text-secondary">Quantity</span>
                <span className="font-medium">{form.quantity} pcs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Unit Price</span>
                <span className="font-medium">{formatCurrency(getUnitPrice())}</span>
              </div>
              <div className="border-t border-border pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="font-semibold">Total Amount</span>
                  <span className="text-xl font-bold text-secondary">{formatCurrency(getTotalPrice())}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
