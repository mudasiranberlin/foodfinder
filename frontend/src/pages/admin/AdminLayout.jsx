import React from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLayout() {
  const { isAdmin, loading, logout } = useAuth();

  if (loading) return <div className="spinner" />;
  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Food Finder Admin</h2>
        <nav className="admin-nav">
          <NavLink to="/admin" end>
            <span aria-hidden="true">⌂</span> Dashboard
          </NavLink>
          <NavLink to="/admin/foods"><span aria-hidden="true">🍽</span> Foods</NavLink>
          <NavLink to="/admin/reviews"><span aria-hidden="true">★</span> Reviews</NavLink>
          <NavLink to="/admin/users"><span aria-hidden="true">☺</span> Users</NavLink>
          <NavLink to="/admin/promotions"><span aria-hidden="true">✦</span> Promotions</NavLink>
          <NavLink to="/" style={{ marginTop: 24 }}>
            ← Public site
          </NavLink>
          <button
            onClick={logout}
            style={{
              background: 'none',
              color: '#c5d0c5',
              padding: '10px 12px',
              fontWeight: 600,
              marginTop: 8,
            }}
          >
            Log out
          </button>
        </nav>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
