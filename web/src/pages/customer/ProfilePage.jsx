import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import { getUserProfile, updateUserProfile } from '@shared/authHelpers.js';
import { SHOP_APPLICATION_FIELDS } from '@shared/shopApplicationFields.js';
import { initSupabase } from '@shared/supabaseClient.js';
import supabase from '../../lib/supabase.js';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [application, setApplication] = useState(null);
  const [editing, setEditing] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [form, setForm] = useState({});
  const [appForm, setAppForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadAll();
  }, [user]);

  async function loadAll() {
    if (!user) return;
    const { profile: p } = await getUserProfile(user.id);
    setProfile(p);
    setForm({ name: p?.name || '', phone: p?.phone || '', address: p?.address || '' });

    const { data: ord } = await supabase.from('orders').select('*').eq('customer_id', user.id).order('created_at', { ascending: false }).limit(5);
    setOrders(ord || []);

    const { data: app } = await supabase.from('shop_applications').select('*').eq('user_id', user.id).single();
    setApplication(app);
  }

  async function saveProfile() {
    setLoading(true);
    await updateUserProfile(user.id, form);
    setLoading(false);
    setEditing(false);
    setMessage('Profile saved!');
    setTimeout(() => setMessage(''), 3000);
  }

  async function submitApplication(e) {
    e.preventDefault();
    setLoading(true);
    // Handle image upload if provided
    let imageUrl = null;
    if (appForm.shop_image instanceof File) {
      const { data } = await supabase.storage.from('shop-images').upload(`${user.id}/${Date.now()}`, appForm.shop_image);
      if (data) {
        const { data: urlData } = supabase.storage.from('shop-images').getPublicUrl(data.path);
        imageUrl = urlData.publicUrl;
      }
    }
    const payload = { ...appForm, shop_image: imageUrl, user_id: user.id };
    await supabase.from('shop_applications').insert(payload);
    setLoading(false);
    setApplyOpen(false);
    setMessage('Application submitted! The admin will review it shortly.');
    loadAll();
  }

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/home" className="back-btn">← Home</Link>
          <h2 className="brand-name">My Profile</h2>
          <button className="btn-secondary btn-sm" onClick={signOut}>Logout</button>
        </div>
      </header>

      <main className="container" style={{ maxWidth: 640 }}>
        {message && <div className="success-banner">{message}</div>}

        {/* Profile Card */}
        <div className="card">
          <div className="flex-row" style={{ justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3>Profile Info</h3>
            <button className="btn-secondary btn-sm" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>
          {editing ? (
            <div className="flex-col gap-md">
              {['name', 'phone', 'address'].map(field => (
                <div className="form-group" key={field}>
                  <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                  <input className="input-field" value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}
              <button className="btn-primary" onClick={saveProfile} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
            </div>
          ) : (
            <div className="flex-col gap-sm">
              <div><strong>Name:</strong> {profile?.name}</div>
              <div><strong>Email:</strong> {user?.email}</div>
              <div><strong>Phone:</strong> {profile?.phone || 'Not set'}</div>
              <div><strong>Address:</strong> {profile?.address || 'Not set'}</div>
            </div>
          )}
        </div>

        {/* Shop Owner Application Section */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3>Become a Shop Owner</h3>
          {application ? (
            <div className={`application-status ${application.status}`}>
              <strong>Application Status: </strong>
              {application.status === 'pending' && '⏳ Pending Review'}
              {application.status === 'approved' && '✅ Approved — Re-login to access your shop dashboard!'}
              {application.status === 'rejected' && `❌ Rejected${application.admin_notes ? `: ${application.admin_notes}` : ''}`}
            </div>
          ) : (
            <>
              <p>Want to sell on Chhito Mitho? Apply to become a shop owner.</p>
              {!applyOpen ? (
                <button className="btn-primary" onClick={() => setApplyOpen(true)}>Apply Now</button>
              ) : (
                <form onSubmit={submitApplication} className="flex-col gap-md" style={{ marginTop: '1rem' }}>
                  {SHOP_APPLICATION_FIELDS.map(field => (
                    <div className="form-group" key={field.key}>
                      <label>{field.label}{field.required && ' *'}</label>
                      {field.type === 'image' ? (
                        <input
                          type="file"
                          accept="image/*"
                          className="input-field"
                          required={field.required}
                          onChange={e => setAppForm({ ...appForm, [field.key]: e.target.files[0] })}
                        />
                      ) : field.type === 'textarea' ? (
                        <textarea
                          className="input-field"
                          placeholder={field.placeholder}
                          required={field.required}
                          rows={3}
                          onChange={e => setAppForm({ ...appForm, [field.key]: e.target.value })}
                        />
                      ) : (
                        <input
                          type={field.type === 'phone' ? 'tel' : 'text'}
                          className="input-field"
                          placeholder={field.placeholder}
                          required={field.required}
                          onChange={e => setAppForm({ ...appForm, [field.key]: e.target.value })}
                        />
                      )}
                    </div>
                  ))}
                  <div className="flex-row gap-md">
                    <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</button>
                    <button type="button" className="btn-secondary" onClick={() => setApplyOpen(false)}>Cancel</button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3>Recent Orders</h3>
          {orders.length === 0 ? (
            <p>No orders yet. <Link to="/home">Start ordering!</Link></p>
          ) : (
            orders.map(o => (
              <Link to={`/orders/${o.id}`} key={o.id} className="order-row">
                <span>Order #{o.id.slice(0, 8)}</span>
                <span className={`status-chip ${o.status.toLowerCase().replace(/ /g, '-')}`}>{o.status}</span>
                <span>Rs. {o.total}</span>
              </Link>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
