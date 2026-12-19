import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';
import { useToast } from '../../components/Toast.jsx';
import AdminPageHeader from '../../components/AdminPageHeader.jsx';

export default function AdminPromotions() {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', description: '', link: '/', order: 0 });
  const { toast } = useToast();

  function load() {
    setLoading(true);
    adminApi
      .promotions()
      .then((d) => setPromos(d.promotions || []))
      .catch(() => toast('Failed to load', 'error'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      await adminApi.createPromo(fd);
      toast('Promotion created');
      setForm({ title: '', description: '', link: '/', order: 0 });
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function toggle(p) {
    try {
      const fd = new FormData();
      fd.append('status', p.status === 'active' ? 'inactive' : 'active');
      await adminApi.updatePromo(p._id, fd);
      toast('Updated');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function remove(id) {
    if (!confirm('Delete promotion?')) return;
    try {
      await adminApi.deletePromo(id);
      toast('Deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  return (
    <div>
      <AdminPageHeader
        icon="✦"
        title="Promotions"
        text="Create and manage the featured carousel on the public home page."
      />
      <form onSubmit={create} className="form-card" style={{ marginBottom: 24, maxWidth: 500 }}>
        <h3 style={{ marginTop: 0 }}>Add promotion</h3>
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Link</label>
          <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
        </div>
        <button className="btn sm" type="submit">
          Create
        </button>
      </form>
      {loading && <div className="spinner" />}
      {!loading && (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Link</th>
              <th>Order</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p._id}>
                <td>{p.title}</td>
                <td>{p.link}</td>
                <td>{p.order}</td>
                <td>{p.status}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn secondary sm" onClick={() => toggle(p)}>
                    {p.status === 'active' ? 'Disable' : 'Enable'}
                  </button>
                  <button className="btn ghost sm" onClick={() => remove(p._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
