import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// Blocks /admin/dashboard (and future admin pages) unless logged in
export default function ProtectedRoute() {
  const { admin, checking } = useAuth();
  if (checking) return <div className="admin-loading">Loading…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
