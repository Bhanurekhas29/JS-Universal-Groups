import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { canView } from '../permissions.js';

// Route guard: a page the user cannot view sends them to the dashboard.
// (The backend also rejects the API calls; this only stops the screen from showing.)
export default function RequireAccess({ item, children }) {
  const { admin } = useAuth();
  return canView(admin, item) ? children : <Navigate to="/admin/dashboard" replace />;
}
