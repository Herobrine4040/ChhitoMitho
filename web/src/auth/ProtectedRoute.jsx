import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthProvider.jsx';

/**
 * Wraps a route to enforce authentication and optional role gating.
 *
 * Usage:
 *   <ProtectedRoute allowedRoles={['customer']}>
 *     <CustomerHome />
 *   </ProtectedRoute>
 *
 * If not logged in → redirects to /login
 * If wrong role → redirects to their correct home
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#F9FAFB'
      }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to correct home based on actual role
    const homeMap = { customer: '/home', shop_owner: '/shop', admin: '/admin' };
    return <Navigate to={homeMap[role] || '/login'} replace />;
  }

  return children;
}
