import React, { useEffect, useState } from 'react';
import { reviewApi } from '../../api/client';
import { useToast } from '../../components/Toast.jsx';
import AdminPageHeader from '../../components/AdminPageHeader.jsx';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  function load() {
    setLoading(true);
    reviewApi
      .adminList({})
      .then((d) => setReviews(d.reviews || []))
      .catch(() => toast('Failed to load reviews', 'error'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    if (!confirm('Delete this review?')) return;
    try {
      await reviewApi.delete(id);
      toast('Review deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  return (
    <div>
      <AdminPageHeader
        icon="★"
        title="Reviews"
        text="Moderate community feedback and keep reviews helpful."
      />
      {loading && <div className="spinner" />}
      {!loading && (
        <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Restaurant</th>
              <th>User</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r._id}>
                <td>{r.food?.name || '—'}</td>
                <td>{r.user?.name || '—'}</td>
                <td>★ {r.rating}</td>
                <td style={{ maxWidth: 240 }}>{r.comment}</td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="btn ghost sm" onClick={() => remove(r._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {reviews.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No reviews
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
