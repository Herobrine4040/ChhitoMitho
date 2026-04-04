import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider.jsx';
import supabase from '../../lib/supabase.js';

const STATUS_STEPS = ['Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'];

export default function LiveOrdersPage() {
  const { user, signOut } = useAuth();
  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('Pending');

  useEffect(() => {
    loadShop();
  }, [user]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).single();
    if (data) { setShop(data); loadOrders(data.id); subscribeOrders(data.id); }
  }

  async function loadOrders(shopId) {
    const { data } = await supabase.from('orders').select('*').eq('shop_id', shopId).order('created_at', { ascending: false });
    setOrders(data || []);
  }

  function subscribeOrders(shopId) {
    supabase.channel(`shop_orders_${shopId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `shop_id=eq.${shopId}` },
        () => loadOrders(shopId))
      .subscribe();
  }

  async function updateStatus(orderId, newStatus) {
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
  }

  const filtered = orders.filter(o => filter === 'All' || o.status === filter);

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <h2 className="brand-name">🍜 {shop?.name || 'Shop Dashboard'}</h2>
          <div className="flex-row gap-md">
            <Link to="/shop/menu" className="btn-secondary btn-sm">Menu</Link>
            <Link to="/shop/profile" className="btn-secondary btn-sm">Shop Profile</Link>
            <button className="btn-secondary btn-sm" onClick={signOut}>Logout</button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="flex-row gap-sm" style={{ marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['All', ...STATUS_STEPS].map(s => (
            <button key={s} className={filter === s ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state"><span>📭</span><p>No {filter} orders</p></div>
        ) : (
          <div className="orders-grid">
            {filtered.map(order => (
              <div key={order.id} className="order-card card">
                <div className="order-card-header">
                  <span className="order-id">#{order.id.slice(0, 8)}</span>
                  <span className={`status-chip ${order.status.toLowerCase().replace(/ /g, '-')}`}>{order.status}</span>
                </div>
                <div className="order-items-list">
                  {order.items.map((item, i) => (
                    <div key={i}>{item.name} × {item.quantity}</div>
                  ))}
                </div>
                <div className="order-card-footer">
                  <span>Rs. {order.total} · {order.payment_method.toUpperCase()}</span>
                  <div className="flex-row gap-sm">
                    {STATUS_STEPS.indexOf(order.status) < STATUS_STEPS.length - 1 && (
                      <button className="btn-primary btn-sm"
                        onClick={() => updateStatus(order.id, STATUS_STEPS[STATUS_STEPS.indexOf(order.status) + 1])}>
                        → {STATUS_STEPS[STATUS_STEPS.indexOf(order.status) + 1]}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
