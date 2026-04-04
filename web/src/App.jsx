import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import ShopDashboard from './pages/ShopDashboard';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

// Simple Login View for the Dashboard
function Login({ setRole }) {
  return (
    <div className="container flex-col" style={{ alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="card flex-col gap-md" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--color-primary)' }}>Chhito Mitho</h1>
        <p>Sign in to access your dashboard</p>
        <button className="btn-primary" onClick={() => setRole('shop_owner')}>
          Login as Shop Owner
        </button>
        <button className="btn-secondary" onClick={() => setRole('admin')}>
          Login as Admin
        </button>
      </div>
    </div>
  );
}

function App() {
  // In a real app, role would come from Supabase Auth
  const [role, setRole] = useState(null);

  if (!role) {
    return <Login setRole={setRole} />;
  }

  return (
    <Router>
      <div className="app-layout">
        <header style={{ backgroundColor: 'var(--color-surface)', padding: 'var(--spacing-md)', borderBottom: '1px solid var(--color-border)' }}>
          <div className="container flex-row" style={{ justifyContent: 'space-between', padding: 0 }}>
            <h2 style={{ margin: 0, color: 'var(--color-primary)' }}>Chhito Mitho System</h2>
            <div className="flex-row gap-md">
              <span>{role === 'admin' ? 'Admin Portal' : 'Shop Portal'}</span>
              <button className="btn-secondary" onClick={() => setRole(null)}>Logout</button>
            </div>
          </div>
        </header>
        
        <main style={{ minHeight: 'calc(100vh - 72px)' }}>
          <Routes>
            {role === 'shop_owner' && (
              <>
                <Route path="/shop" element={<ShopDashboard />} />
                <Route path="*" element={<Navigate to="/shop" />} />
              </>
            )}
            
            {role === 'admin' && (
              <>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/admin" />} />
              </>
            )}
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
