import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../../lib/supabase.js';

export default function AllOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => { loadOrders(); }, []);

  async function loadOrders() {
    const { data } = await supabase
      .from('orders')
      .select('*, shops(name), users(name)')
      .order('created_at', { ascending: false })
      .limit(100);
    setOrders(data || []);
  }

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/admin" className="back-btn">← Approvals</Link>
          <h2 className="brand-name">All Orders</h2>
          <Link to="/admin/users" className="btn-secondary btn-sm">Users</Link>
        </div>
      </header>

      <main className="container">
        <div className="flex-row gap-sm" style={{ marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['All', 'Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'].map(s => (
            <button key={s} className={filter === s ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Shop</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id}>
                  <td>#{o.id.slice(0, 8)}</td>
                  <td>{o.users?.name || '—'}</td>
                  <td>{o.shops?.name || '—'}</td>
                  <td>Rs. {o.total}</td>
                  <td>{o.payment_method.toUpperCase()}</td>
                  <td><span className={`status-chip ${o.status.toLowerCase().replace(/ /g, '-')}`}>{o.status}</span></td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
