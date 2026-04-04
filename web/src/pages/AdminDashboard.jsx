import { useState } from 'react';

export default function AdminDashboard() {
  const [shops, setShops] = useState([
    { id: 's1', name: 'Kathmandu Momo Center', owner: 'Hari Thapa', status: 'pending' },
    { id: 's2', name: 'Burger House', owner: 'Gita Karki', status: 'approved' }
  ]);

  const [stats] = useState({
    totalOrders: 1450,
    totalFees: 21750 // 1450 * 15
  });

  const approveShop = (shopId) => {
    setShops(shops.map(s => s.id === shopId ? { ...s, status: 'approved' } : s));
  };

  return (
    <div className="container" id="admin-dashboard-container">
      <h1 id="admin-dashboard-title">Admin Dashboard</h1>
      
      <div className="flex-row gap-lg" style={{ marginBottom: 'var(--spacing-xl)' }}>
        <div id="stat-total-orders" className="card" style={{ flex: 1, backgroundColor: 'var(--color-primary)', color: 'white' }}>
          <h3 style={{ color: 'white', margin: 0 }}>Total Orders</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0 0', color: 'white' }}>{stats.totalOrders}</p>
        </div>
        <div id="stat-platform-fees" className="card" style={{ flex: 1, backgroundColor: '#10b981', color: 'white' }}>
          <h3 style={{ color: 'white', margin: 0 }}>Total Platform Fees (Rs 15/order)</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0 0', color: 'white' }}>Rs. {stats.totalFees}</p>
        </div>
      </div>

      <h2 id="pending-shops-title">Shop Management</h2>
      <div className="flex-col gap-md" id="shops-list">
        {shops.map(shop => (
          <div key={shop.id} id={`shop-card-${shop.id}`} className="card flex-row" style={{ justifyContent: 'space-between' }}>
            <div className="flex-col">
              <h3 style={{ margin: 0 }}>{shop.name}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Owner: {shop.owner}</p>
            </div>
            <div className="flex-row gap-md">
              <span style={{ 
                padding: '4px 8px', 
                borderRadius: 'var(--radius-sm)',
                backgroundColor: shop.status === 'approved' ? '#d1fae5' : '#fef3c7',
                color: shop.status === 'approved' ? '#065f46' : '#92400e',
                fontWeight: 'bold',
                textTransform: 'capitalize'
              }}>
                {shop.status}
              </span>
              {shop.status === 'pending' && (
                <button id={`btn-approve-${shop.id}`} className="btn-primary" onClick={() => approveShop(shop.id)}>
                  Approve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
