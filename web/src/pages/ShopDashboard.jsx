import { useState, useEffect } from 'react';

export default function ShopDashboard() {
  const [orders, setOrders] = useState([
    { id: '1', customerName: 'Ram Sharma', items: 'Momo x2, Coke x1', status: 'Pending', total: 415, time: '2 mins ago' },
    { id: '2', customerName: 'Sita Thapa', items: 'Chicken Burger x1', status: 'Accepted', total: 250, time: '15 mins ago' }
  ]);

  const playNotificationSound = () => {
    // In a real app, load a valid audio file
    // const audio = new Audio('/notification.mp3');
    // audio.play().catch(e => console.log('Audio play failed: ', e));
    console.log("DING! New order arrived");
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return '#f59e0b';
      case 'Accepted': return '#3b82f6';
      case 'Preparing': return '#8b5cf6';
      case 'Out for Delivery': return '#06b6d4';
      case 'Delivered': return '#10b981';
      default: return 'var(--color-text-secondary)';
    }
  };

  return (
    <div className="container" id="shop-dashboard-container">
      <div className="flex-row" style={{ justifyContent: 'space-between', marginBottom: 'var(--spacing-lg)' }}>
        <h1 id="shop-dashboard-title">Live Orders</h1>
        <button id="btn-menu-editor" className="btn-secondary">Menu Editor</button>
      </div>
      
      <div className="flex-col gap-md" id="orders-list">
        {orders.map(order => (
          <div key={order.id} id={`order-card-${order.id}`} className="card flex-col gap-sm">
            <div className="flex-row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>Order #{order.id} - {order.customerName}</h3>
              <span style={{ fontWeight: 'bold', color: getStatusColor(order.status) }}>{order.status}</span>
            </div>
            <p style={{ margin: 0 }}>{order.items}</p>
            <div className="flex-row" style={{ justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              <span>Total: Rs. {order.total} (includes Rs. 15 fee)</span>
              <span>{order.time}</span>
            </div>
            
            <div className="flex-row gap-sm mt-sm" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)' }}>
              {order.status === 'Pending' && <button id={`btn-accept-${order.id}`} className="btn-primary" onClick={() => updateOrderStatus(order.id, 'Accepted')}>Accept</button>}
              {order.status === 'Accepted' && <button id={`btn-prep-${order.id}`} className="btn-primary" onClick={() => updateOrderStatus(order.id, 'Preparing')}>Start Preparing</button>}
              {order.status === 'Preparing' && <button id={`btn-out-${order.id}`} className="btn-primary" onClick={() => updateOrderStatus(order.id, 'Out for Delivery')}>Out for Delivery</button>}
              {order.status === 'Out for Delivery' && <button id={`btn-deliver-${order.id}`} className="btn-primary" style={{ backgroundColor: '#10b981' }} onClick={() => updateOrderStatus(order.id, 'Delivered')}>Mark Delivered</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
