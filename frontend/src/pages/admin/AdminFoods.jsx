import React, { useEffect, useState } from 'react';
import { foodApi } from '../../api/client';
import { useToast } from '../../components/Toast.jsx';
import AdminPageHeader from '../../components/AdminPageHeader.jsx';

export default function AdminFoods() {
  const [foods, setFoods] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  function load() {
    setLoading(true);
    foodApi
      .list({ status, limit: 100 })
      .then((d) => setFoods(d.foods || []))
      .catch(() => toast('Failed to load', 'error'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [status]);

  async function approve(id) {
    try {
      await foodApi.approve(id);
      toast('Approved');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }
  async function reject(id) {
    try {
      await foodApi.reject(id);
      toast('Rejected');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }
  async function remove(id) {
    if (!confirm('Delete this listing permanently?')) return;
    try {
      await foodApi.delete(id);
      toast('Deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  return (
    <div>
      <AdminPageHeader
        icon="🍽"
        title="Food listings"
        text="Review, approve, reject, or remove community submissions."
      />
      <div className="filters-bar">
        {['pending', 'approved', 'rejected', 'all'].map((s) => (
          <button key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
      </div>
      {loading && <div className="spinner" />}
      {!loading && (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Status</th>
              <th>Demo</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {foods.map((f) => (
              <tr key={f._id}>
                <td>
                  <strong>{f.name}</strong>
                  <div className="sub">{f.address}</div>
                </td>
                <td>{f.category}</td>
                <td>{f.status}</td>
                <td>{f.isDemo ? 'Yes' : '—'}</td>
                <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {f.status === 'pending' && (
                    <>
                      <button className="btn sm" onClick={() => approve(f._id)}>
                        Approve
                      </button>
                      <button className="btn secondary sm" onClick={() => reject(f._id)}>
                        Reject
                      </button>
                    </>
                  )}
                  <button className="btn ghost sm" onClick={() => remove(f._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {foods.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No listings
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
