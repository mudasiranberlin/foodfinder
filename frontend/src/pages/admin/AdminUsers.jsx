import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';
import { useToast } from '../../components/Toast.jsx';
import AdminPageHeader from '../../components/AdminPageHeader.jsx';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  function load() {
    setLoading(true);
    adminApi
      .users()
      .then((d) => setUsers(d.users || []))
      .catch(() => toast('Failed to load users', 'error'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(u) {
    try {
      await adminApi.updateUser(u._id, { isActive: !u.isActive });
      toast(u.isActive ? 'User disabled' : 'User enabled');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function remove(id) {
    if (!confirm('Delete this user?')) return;
    try {
      await adminApi.deleteUser(id);
      toast('User deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  return (
    <div>
      <AdminPageHeader
        icon="☺"
        title="Users"
        text="Manage account access and community membership."
      />
      {loading && <div className="spinner" />}
      {!loading && (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone || '—'}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td>{u.isActive ? 'Active' : 'Disabled'}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn secondary sm" onClick={() => toggle(u)}>
                    {u.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button className="btn ghost sm" onClick={() => remove(u._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No users yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
