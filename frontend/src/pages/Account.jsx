import React from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHero from '../components/PageHero.jsx';

export default function Account() {
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app">
      <Header />
      <main className="content">
        <PageHero
          icon="☺"
          eyebrow="Your profile"
          title="Your account"
          text="Manage your Food Finder profile and continue exploring Cambodia's food."
          compact
        />
        <div className="form-card">
          <p>
            <strong>{user.name}</strong>
          </p>
          <p className="sub">{user.email}</p>
          {user.phone && <p className="sub">{user.phone}</p>}
          <p className="sub">Role: {user.role}</p>
          <div className="form-actions">
            <Link to="/add-food" className="btn">
              ＋ Add food spot
            </Link>
            {isAdmin && (
              <Link to="/admin" className="btn dark">
                Admin dashboard
              </Link>
            )}
            <button
              className="btn secondary"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
