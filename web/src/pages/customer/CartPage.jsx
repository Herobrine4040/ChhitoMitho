import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import supabase from '../../lib/supabase.js';

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [shopId, setShopId] = useState(null);
  const [payment, setPayment] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Find cart in localStorage
    const keys = Object.keys(localStorage).filter(k => k.startsWith('cart_'));
    if (keys.length > 0) {
      const key = keys[0];
      const sid = key.replace('cart_', '');
      setShopId(sid);
      const data = JSON.parse(localStorage.getItem(key));
      setCartItems(Object.values(data));
    }
  }, []);

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const platformFee = 15;
  const total = subtotal + platformFee;

  const handleCheckout = async () => {
    if (!shopId || cartItems.length === 0) return;
    setLoading(true);
    setError('');

    const orderItems = cartItems.map(i => ({
      menu_item_id: i.id,
      name: i.name,
      price: i.price,
      quantity: i.qty,
    }));

    const { data, error: err } = await supabase.from('orders').insert({
      customer_id: user.id,
      shop_id: shopId,
      items: orderItems,
      subtotal,
      platform_fee: platformFee,
      total,
      payment_method: payment,
      status: 'Pending',
    }).select().single();

    setLoading(false);
    if (err) return setError(err.message);

    // Clear cart
    Object.keys(localStorage).filter(k => k.startsWith('cart_')).forEach(k => localStorage.removeItem(k));
    navigate(`/orders/${data.id}`);
  };

  if (cartItems.length === 0) {
    return (
      <div className="page-layout">
        <header className="app-header">
          <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
            <Link to="/home" className="back-btn">← Back</Link>
            <h2 className="brand-name">🍜 Cart</h2>
            <div />
          </div>
        </header>
        <div className="empty-state">
          <span>🛒</span>
          <h3>Your cart is empty</h3>
          <Link to="/home" className="btn-primary">Browse Shops</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/home" className="back-btn">← Back</Link>
          <h2 className="brand-name">🍜 Your Cart</h2>
          <div />
        </div>
      </header>

      <main className="container">
        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-row">
                <div>
                  <h4>{item.name}</h4>
                  <span className="text-secondary">Rs. {item.price} × {item.qty}</span>
                </div>
                <span className="price">Rs. {item.price * item.qty}</span>
              </div>
            ))}
          </div>

          <div className="cart-summary card">
            <h3>Order Summary</h3>
            <div className="summary-row"><span>Subtotal</span><span>Rs. {subtotal}</span></div>
            <div className="summary-row"><span>Platform Fee</span><span>Rs. {platformFee}</span></div>
            <div className="summary-row total"><span>Total</span><span>Rs. {total}</span></div>

            <h4 style={{ marginTop: '1.5rem' }}>Payment Method</h4>
            <div className="payment-options">
              {['cod', 'esewa'].map(m => (
                <label key={m} className={`payment-option ${payment === m ? 'selected' : ''}`}>
                  <input type="radio" value={m} checked={payment === m} onChange={() => setPayment(m)} />
                  {m === 'cod' ? '💵 Cash on Delivery' : '📱 eSewa'}
                </label>
              ))}
            </div>

            {error && <div className="auth-error">{error}</div>}
            <button className="btn-primary w-full" onClick={handleCheckout} disabled={loading}>
              {loading ? 'Placing Order...' : `Place Order · Rs. ${total}`}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
