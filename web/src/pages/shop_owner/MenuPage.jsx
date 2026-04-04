import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import supabase from '../../lib/supabase.js';

export default function MenuPage() {
  const { user } = useAuth();
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', price: '' });
  const [imageFile, setImageFile] = useState(null);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadShop(); }, [user]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).single();
    if (data) { setShop(data); loadItems(data.id); }
  }

  async function loadItems(shopId) {
    const { data } = await supabase.from('menu_items').select('*').eq('shop_id', shopId).order('name');
    setItems(data || []);
  }

  async function addItem(e) {
    e.preventDefault();
    if (!shop) return;
    setLoading(true);
    let imageUrl = null;
    if (imageFile) {
      const { data: uploadData } = await supabase.storage.from('menu-images').upload(`${shop.id}/${Date.now()}`, imageFile);
      if (uploadData) {
        const { data: urlData } = supabase.storage.from('menu-images').getPublicUrl(uploadData.path);
        imageUrl = urlData.publicUrl;
      }
    }
    await supabase.from('menu_items').insert({ ...form, price: parseFloat(form.price), shop_id: shop.id, image: imageUrl });
    setForm({ name: '', description: '', price: '' });
    setImageFile(null);
    setAdding(false);
    setLoading(false);
    loadItems(shop.id);
  }

  async function toggleAvailability(item) {
    await supabase.from('menu_items').update({ is_available: !item.is_available }).eq('id', item.id);
    loadItems(shop.id);
  }

  async function deleteItem(itemId) {
    if (!confirm('Delete this item?')) return;
    await supabase.from('menu_items').delete().eq('id', itemId);
    loadItems(shop.id);
  }

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/shop" className="back-btn">← Orders</Link>
          <h2 className="brand-name">Menu Management</h2>
          <button className="btn-primary btn-sm" onClick={() => setAdding(!adding)}>+ Add Item</button>
        </div>
      </header>

      <main className="container">
        {adding && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3>New Menu Item</h3>
            <form onSubmit={addItem} className="flex-col gap-md">
              <div className="form-group"><label>Item Name *</label>
                <input className="input-field" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group"><label>Description</label>
                <textarea className="input-field" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group"><label>Price (Rs.) *</label>
                <input className="input-field" type="number" required min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="form-group"><label>Photo</label>
                <input className="input-field" type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
              </div>
              <div className="flex-row gap-md">
                <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add to Menu'}</button>
                <button type="button" className="btn-secondary" onClick={() => setAdding(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="menu-admin-grid">
          {items.map(item => (
            <div key={item.id} className={`menu-admin-card card ${!item.is_available ? 'unavailable' : ''}`}>
              {item.image && <img src={item.image} alt={item.name} className="menu-admin-img" />}
              <div className="menu-admin-info">
                <h4>{item.name}</h4>
                {item.description && <p>{item.description}</p>}
                <strong>Rs. {item.price}</strong>
              </div>
              <div className="menu-admin-actions">
                <button className={`btn-sm ${item.is_available ? 'btn-secondary' : 'btn-primary'}`} onClick={() => toggleAvailability(item)}>
                  {item.is_available ? 'Mark Unavailable' : 'Mark Available'}
                </button>
                <button className="btn-danger btn-sm" onClick={() => deleteItem(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
