import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import supabase from '../../lib/supabase.js';

export default function ShopProfilePage() {
  const { user } = useAuth();
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState({ name: '' });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { loadShop(); }, [user]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).single();
    if (data) { setShop(data); setForm({ name: data.name }); }
  }

  async function saveShop(e) {
    e.preventDefault();
    setLoading(true);
    let updates = { name: form.name };
    if (imageFile) {
      const { data: uploadData } = await supabase.storage.from('shop-images').upload(`${shop.id}/cover_${Date.now()}`, imageFile);
      if (uploadData) {
        const { data: urlData } = supabase.storage.from('shop-images').getPublicUrl(uploadData.path);
        updates.image = urlData.publicUrl;
      }
    }
    await supabase.from('shops').update(updates).eq('id', shop.id);
    setLoading(false);
    setMessage('Shop profile updated!');
    loadShop();
    setTimeout(() => setMessage(''), 3000);
  }

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/shop" className="back-btn">← Orders</Link>
          <h2 className="brand-name">Shop Profile</h2>
          <div />
        </div>
      </header>

      <main className="container" style={{ maxWidth: 560 }}>
        {message && <div className="success-banner">{message}</div>}
        <div className="card">
          {shop?.image && <img src={shop.image} alt={shop.name} style={{ width: '100%', borderRadius: 12, marginBottom: '1rem', objectFit: 'cover', height: 200 }} />}
          <div className="rating-badge large" style={{ marginBottom: '1rem' }}>⭐ {shop?.rating?.toFixed(1) || '—'} Rating</div>
          <form onSubmit={saveShop} className="flex-col gap-md">
            <div className="form-group">
              <label>Shop Name</label>
              <input className="input-field" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Update Cover Photo</label>
              <input className="input-field" type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
          </form>
        </div>
      </main>
    </div>
  );
}
