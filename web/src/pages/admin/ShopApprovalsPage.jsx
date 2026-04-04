import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import supabase from '../../lib/supabase.js';

export default function ShopApprovalsPage() {
  const { signOut } = useAuth();
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadApplications(); }, [filter]);

  async function loadApplications() {
    const { data } = await supabase
      .from('shop_applications')
      .select('*, users(name, email)')
      .eq('status', filter)
      .order('submitted_at', { ascending: false });
    setApplications(data || []);
  }

  async function reviewApplication(appId, userId, status, notes = '') {
    setLoading(true);
    await supabase.from('shop_applications').update({ status, admin_notes: notes, reviewed_at: new Date().toISOString() }).eq('id', appId);

    if (status === 'approved') {
      // Update user role to shop_owner
      await supabase.from('users').update({ role: 'shop_owner' }).eq('id', userId);
      // Create the shop entry
      const app = applications.find(a => a.id === appId);
      if (app) {
        await supabase.from('shops').insert({ name: app.shop_name, owner_id: userId, verification_status: 'approved' });
      }
    }
    setLoading(false);
    loadApplications();
  }

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <h2 className="brand-name">🍜 Admin Panel</h2>
          <div className="flex-row gap-md">
            <Link to="/admin/orders" className="btn-secondary btn-sm">All Orders</Link>
            <Link to="/admin/users" className="btn-secondary btn-sm">Users</Link>
            <button className="btn-secondary btn-sm" onClick={signOut}>Logout</button>
          </div>
        </div>
      </header>

      <main className="container">
        <h1>Shop Applications</h1>
        <div className="flex-row gap-sm" style={{ marginBottom: '1.5rem' }}>
          {['pending', 'approved', 'rejected'].map(s => (
            <button key={s} className={filter === s ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {applications.length === 0 ? (
          <div className="empty-state"><span>📋</span><p>No {filter} applications</p></div>
        ) : (
          <div className="flex-col gap-md">
            {applications.map(app => (
              <div key={app.id} className="card application-card">
                <div className="application-header">
                  <div>
                    <h3>{app.shop_name}</h3>
                    <p>By {app.owner_name} · {app.users?.email}</p>
                    <p>📍 {app.address}</p>
                    <p>📞 {app.phone}</p>
                    <p className="text-secondary text-sm">Submitted: {new Date(app.submitted_at).toLocaleDateString()}</p>
                  </div>
                  {app.shop_image && (
                    <img src={app.shop_image} alt="Shop" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8 }} />
                  )}
                </div>
                {filter === 'pending' && (
                  <div className="flex-row gap-md" style={{ marginTop: '1rem' }}>
                    <button
                      className="btn-primary btn-sm"
                      disabled={loading}
                      onClick={() => reviewApplication(app.id, app.user_id, 'approved')}>
                      ✅ Approve
                    </button>
                    <button
                      className="btn-danger btn-sm"
                      disabled={loading}
                      onClick={() => {
                        const notes = prompt('Reason for rejection (optional):');
                        reviewApplication(app.id, app.user_id, 'rejected', notes || '');
                      }}>
                      ❌ Reject
                    </button>
                  </div>
                )}
                {app.admin_notes && <div className="admin-note">Note: {app.admin_notes}</div>}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
