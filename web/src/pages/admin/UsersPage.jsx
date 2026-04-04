import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../../lib/supabase.js';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-layout">
      <header className="app-header">
        <div className="container flex-row" style={{ justifyContent: 'space-between' }}>
          <Link to="/admin" className="back-btn">← Approvals</Link>
          <h2 className="brand-name">User Management</h2>
          <Link to="/admin/orders" className="btn-secondary btn-sm">Orders</Link>
        </div>
      </header>

      <main className="container">
        <input
          type="text"
          className="input-field"
          placeholder="🔍 Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginBottom: '1.5rem', maxWidth: 400 }}
        />

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Name</th><th>Phone</th><th>Role</th><th>Address</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.phone || '—'}</td>
                  <td><span className={`role-chip ${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                  <td>{u.address || '—'}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
