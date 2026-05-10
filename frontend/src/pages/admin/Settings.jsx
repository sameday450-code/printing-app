export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Settings</h1>
        <p className="text-sm text-text-secondary">System configuration and preferences</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm border border-border">
          <h3 className="text-sm font-semibold text-text mb-4">Business Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text">Business Name</label>
              <input type="text" defaultValue="PrintPro" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text">Contact Email</label>
              <input type="email" defaultValue="support@printpro.com" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text">Phone Number</label>
              <input type="tel" defaultValue="+1 234 567 890" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" />
            </div>
            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
              Save Changes
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm border border-border">
          <h3 className="text-sm font-semibold text-text mb-4">Booking Configuration</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text">Business Hours Start</label>
              <input type="time" defaultValue="09:00" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text">Business Hours End</label>
              <input type="time" defaultValue="18:00" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text">Slot Duration (minutes)</label>
              <input type="number" defaultValue="30" className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none" />
            </div>
            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
