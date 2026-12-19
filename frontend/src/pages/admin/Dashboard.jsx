import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';
import AdminPageHeader from '../../components/AdminPageHeader.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.dashboard().then((d) => setStats(d.stats)).catch(() => {});
  }, []);

  if (!stats) return <div className="spinner" />;

  const items = [
    { lbl: 'Total listings', num: stats.totalFoods },
    { lbl: 'Pending', num: stats.pendingFoods },
    { lbl: 'Approved', num: stats.approvedFoods },
    { lbl: 'Rejected', num: stats.rejectedFoods },
    { lbl: 'Users', num: stats.totalUsers },
    { lbl: 'Reviews', num: stats.totalReviews },
    { lbl: 'Pending reviews', num: stats.pendingReviews },
    { lbl: 'Active promos', num: stats.activePromos },
  ];

  return (
    <div>
      <AdminPageHeader
        icon="⌂"
        title="Dashboard"
        text="A clear overview of your food community."
      />
      <div className="stats-grid">
        {items.map((s) => (
          <div key={s.lbl} className="stat-card">
            <div className="num">{s.num}</div>
            <div className="lbl">{s.lbl}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
