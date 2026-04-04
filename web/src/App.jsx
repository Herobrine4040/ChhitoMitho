import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthProvider.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';

// Auth pages
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Customer pages
import HomePage from './pages/customer/HomePage.jsx';
import ShopDetailPage from './pages/customer/ShopDetailPage.jsx';
import CartPage from './pages/customer/CartPage.jsx';
import OrderStatusPage from './pages/customer/OrderStatusPage.jsx';
import ProfilePage from './pages/customer/ProfilePage.jsx';

// Shop Owner pages
import LiveOrdersPage from './pages/shop_owner/LiveOrdersPage.jsx';
import MenuPage from './pages/shop_owner/MenuPage.jsx';
import ShopProfilePage from './pages/shop_owner/ShopProfilePage.jsx';

// Admin pages
import ShopApprovalsPage from './pages/admin/ShopApprovalsPage.jsx';
import AllOrdersPage from './pages/admin/AllOrdersPage.jsx';
import UsersPage from './pages/admin/UsersPage.jsx';

import './index.css';

// Smart root redirect based on role
function RootRedirect() {
  const { user, role, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  const map = { customer: '/home', shop_owner: '/shop', admin: '/admin' };
  return <Navigate to={map[role] || '/login'} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<RootRedirect />} />

      {/* Customer */}
      <Route path="/home" element={<ProtectedRoute allowedRoles={['customer']}><HomePage /></ProtectedRoute>} />
      <Route path="/shop/:shopId" element={<ProtectedRoute allowedRoles={['customer']}><ShopDetailPage /></ProtectedRoute>} />
      <Route path="/cart" element={<ProtectedRoute allowedRoles={['customer']}><CartPage /></ProtectedRoute>} />
      <Route path="/orders/:orderId" element={<ProtectedRoute allowedRoles={['customer']}><OrderStatusPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute allowedRoles={['customer']}><ProfilePage /></ProtectedRoute>} />

      {/* Shop Owner */}
      <Route path="/shop" element={<ProtectedRoute allowedRoles={['shop_owner']}><LiveOrdersPage /></ProtectedRoute>} />
      <Route path="/shop/menu" element={<ProtectedRoute allowedRoles={['shop_owner']}><MenuPage /></ProtectedRoute>} />
      <Route path="/shop/profile" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopProfilePage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><ShopApprovalsPage /></ProtectedRoute>} />
      <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={['admin']}><AllOrdersPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UsersPage /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
