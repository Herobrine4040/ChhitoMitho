import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import supabase from '../../lib/supabase.js';

export default function ShopDetailPage() {
  const { shopId } = useParams();
  const [shop, setShop] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShop();
    loadMenu();
    const saved = localStorage.getItem(`cart_${shopId}`);
    if (saved) setCart(JSON.parse(saved));
  }, [shopId]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('id', shopId).single();
    setShop(data);
  }

  async function loadMenu() {
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .eq('shop_id', shopId)
      .eq('is_available', true)
      .order('name');
    setMenu(data || []);
    setLoading(false);
  }

  function addToCart(item) {
    const updated = { ...cart, [item.id]: { ...item, qty: (cart[item.id]?.qty || 0) + 1 } };
    setCart(updated);
    localStorage.setItem(`cart_${shopId}`, JSON.stringify(updated));
  }

  function removeFromCart(itemId) {
    const updated = { ...cart };
    if (updated[itemId]?.qty > 1) updated[itemId].qty -= 1;
    else delete updated[itemId];
    setCart(updated);
    localStorage.setItem(`cart_${shopId}`, JSON.stringify(updated));
  }

  const cartCount = Object.values(cart).reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = Object.values(cart).reduce((sum, i) => sum + i.price * i.qty, 0);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/home" className="back-btn">← Back</Link>
          <h2 className="brand-name">🍜 Chhito Mitho</h2>
          <Link to="/cart" className="btn-primary btn-sm">
            🛒 Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        </div>
      </header>

      <main className="container">
        {shop && (
          <div className="shop-hero">
            {shop.image && <img src={shop.image} alt={shop.name} className="shop-hero-img" />}
            <div className="shop-hero-info">
              <h1>{shop.name}</h1>
              <span className="rating-badge large">⭐ {shop.rating?.toFixed(1) || 'New'}</span>
            </div>
          </div>
        )}

        <h2 style={{ marginTop: '2rem' }}>Menu</h2>
        <div className="menu-grid">
          {menu.map(item => (
            <div key={item.id} className="menu-card">
              {item.image && <img src={item.image} alt={item.name} className="menu-img" />}
              <div className="menu-info">
                <h3>{item.name}</h3>
                {item.description && <p>{item.description}</p>}
                <div className="menu-footer">
                  <span className="price">Rs. {item.price}</span>
                  <div className="qty-controls">
                    {cart[item.id] && (
                      <>
                        <button className="qty-btn" onClick={() => removeFromCart(item.id)}>−</button>
                        <span className="qty-num">{cart[item.id].qty}</span>
                      </>
                    )}
                    <button className="qty-btn add" onClick={() => addToCart(item)}>+</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {cartCount > 0 && (
          <div className="floating-cart">
            <span>{cartCount} items · Rs. {cartTotal}</span>
            <Link to="/cart" className="btn-primary">View Cart →</Link>
          </div>
        )}
      </main>
    </div>
  );
}
