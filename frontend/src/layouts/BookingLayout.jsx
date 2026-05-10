import { Outlet } from 'react-router-dom';

export default function BookingLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-secondary to-secondary-700 text-white">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 font-bold text-lg">
              PP
            </div>
            <div>
              <h1 className="text-lg font-bold">PrintPro</h1>
              <p className="text-xs text-purple-200">Book Your Printing Service</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-purple-100">
            High Quality Printing · Fast & Reliable Service
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-white py-4 text-center text-xs text-text-secondary">
        Need help? Call us at +1 234 567 890 or email support@printpro.com
      </footer>
    </div>
  );
}
