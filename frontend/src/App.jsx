import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AdminRoute, EmployeeRoute } from './components/guards/RouteGuards';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import EmployeeLayout from './layouts/EmployeeLayout';
import BookingLayout from './layouts/BookingLayout';

// Auth
import Login from './pages/auth/Login';

// Admin pages
import Dashboard from './pages/admin/Dashboard';
import Bookings from './pages/admin/Bookings';
import EmployeeEntries from './pages/admin/EmployeeEntries';
import Categories from './pages/admin/Categories';
import Services from './pages/admin/Services';
import Employees from './pages/admin/Employees';
import QRCodes from './pages/admin/QRCodes';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';
import Profile from './pages/admin/Profile';

// Employee pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import NewEntry from './pages/employee/NewEntry';
import MyEntries from './pages/employee/MyEntries';
import EmployeeProfile from './pages/employee/EmployeeProfile';

// Booking
import BookingPortal from './pages/booking/BookingPortal';

export default function App() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      {/* Login */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={isAdmin ? '/admin' : '/employee'} replace />
          ) : (
            <Login />
          )
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="employee-entries" element={<EmployeeEntries />} />
        <Route path="categories" element={<Categories />} />
        <Route path="services" element={<Services />} />
        <Route path="employees" element={<Employees />} />
        <Route path="qrcodes" element={<QRCodes />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Employee routes */}
      <Route
        path="/employee"
        element={
          <EmployeeRoute>
            <EmployeeLayout />
          </EmployeeRoute>
        }
      >
        <Route index element={<EmployeeDashboard />} />
        <Route path="new-entry" element={<NewEntry />} />
        <Route path="my-entries" element={<MyEntries />} />
        <Route path="profile" element={<EmployeeProfile />} />
      </Route>

      {/* Public booking portal */}
      <Route path="/booking" element={<BookingLayout />}>
        <Route index element={<BookingPortal />} />
      </Route>

      {/* Redirect root */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={isAdmin ? '/admin' : '/employee'} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
