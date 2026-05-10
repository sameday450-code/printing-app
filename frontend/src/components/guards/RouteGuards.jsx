import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/employee" replace />;
  return children;
}

export function EmployeeRoute({ children }) {
  const { isAuthenticated, isEmployee, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isEmployee && !isAdmin) return <Navigate to="/login" replace />;
  return children;
}
