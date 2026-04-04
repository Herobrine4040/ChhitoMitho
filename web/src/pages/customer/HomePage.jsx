import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import supabase from '../../lib/supabase.js';

export default function HomePage() {
  const { user, signOut } = useAuth();
  const [shops, setShops] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShops();
  }, []);

  async function loadShops() {
    setLoading(true);
    const { data } = await supabase
      .from('shops')
      .select('*')
      .eq('verification_status', 'approved')
      .order('rating', { ascending: false });
    setShops(data || []);
    setLoading(false);
  }

  const filtered = shops.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <h2 className="brand-name">🍜 Chhito Mitho</h2>
          <div className="flex-row gap-md">
            <Link to="/orders" className="btn-secondary btn-sm">My Orders</Link>
            <Link to="/profile" className="btn-secondary btn-sm">Profile</Link>
            <Link to="/cart" className="btn-secondary btn-sm">🛒 Cart</Link>
            <button className="btn-secondary btn-sm" onClick={signOut}>Logout</button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="hero-section">
          <h1>What are you craving?</h1>
          <p>Order fresh, local food from shops near you</p>
          <input
            type="text"
            className="input-field search-bar"
            placeholder="🔍  Search for restaurants..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="loading-grid">
            {[1,2,3,4,5,6].map(i => <div key={i} className="shop-card skeleton" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span>😔</span>
            <p>No shops found matching "{search}"</p>
          </div>
        ) : (
          <div className="shop-grid">
            {filtered.map(shop => (
              <Link to={`/shop/${shop.id}`} key={shop.id} className="shop-card" style={{ textDecoration: 'none' }}>
                <div className="shop-image">
                  {shop.image
                    ? <img src={shop.image} alt={shop.name} />
                    : <div className="shop-image-placeholder">🏪</div>
                  }
                </div>
                <div className="shop-info">
                  <h3>{shop.name}</h3>
                  <div className="flex-row gap-sm">
                    <span className="rating-badge">⭐ {shop.rating?.toFixed(1) || '—'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
