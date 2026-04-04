import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import supabase from '../../lib/supabase.js';

const STATUS_STEPS = ['Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'];
const STATUS_ICONS = { Pending: '⏳', Accepted: '✅', Preparing: '👨‍🍳', 'Out for Delivery': '🛵', Delivered: '🎉' };

export default function OrderStatusPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
    // Real-time subscription
    const channel = supabase
      .channel(`order_${orderId}`)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}`
      }, payload => setOrder(payload.new))
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [orderId]);

  async function loadOrder() {
    const { data } = await supabase.from('orders').select('*').eq('id', orderId).single();
    setOrder(data);
    setLoading(false);
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!order) return <div className="empty-state"><span>❌</span><p>Order not found</p></div>;

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/orders" className="back-btn">← My Orders</Link>
          <h2 className="brand-name">Order #{order.id.slice(0, 8)}</h2>
          <div />
        </div>
      </header>

      <main className="container">
        <div className="order-status-card card">
          <div className="status-icon-big">{STATUS_ICONS[order.status]}</div>
          <h2>{order.status}</h2>
          <p className="text-secondary">
            {order.status === 'Delivered'
              ? 'Your order has been delivered. Enjoy!'
              : 'This page updates automatically — no need to refresh.'}
          </p>

          <div className="progress-track">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className={`progress-step ${i <= currentStep ? 'done' : ''} ${i === currentStep ? 'active' : ''}`}>
                <div className="step-dot" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3>Items Ordered</h3>
          {order.items.map((item, i) => (
            <div key={i} className="cart-row">
              <span>{item.name} × {item.quantity}</span>
              <span>Rs. {item.price * item.quantity}</span>
            </div>
          ))}
          <div className="summary-row total" style={{ marginTop: '1rem' }}>
            <span>Total</span>
            <span>Rs. {order.total}</span>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <span>{order.payment_method === 'cod' ? '💵 Cash on Delivery' : '📱 eSewa'}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
