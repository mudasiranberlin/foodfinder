import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

export default function Header({ onSearch }) {
  const { user, isLoggedIn } = useAuth();
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  function submit(e) {
    e.preventDefault();
    if (onSearch) onSearch(q);
    else navigate(`/?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="top">
      <div className="topinner">
        <Link to="/" className="logo">
          <span className="brand-mark"><Icon name="sparkles" size={19} /></span>
          <span className="brand-name">Food <b>Finder</b></span>
        </Link>
        <form className="search" onSubmit={submit}>
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Search food, restaurants, places…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search"
          />
        </form>
        <Link to="/add-food" className="btn hide-mobile">
          <Icon name="plus" size={18} /> Add Food
        </Link>
        {isLoggedIn ? (
          <Link to="/account" className="btn secondary hide-mobile">
            <span className="account-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
            {user?.name?.split(' ')[0] || 'Account'}
          </Link>
        ) : (
          <Link to="/login" className="btn secondary hide-mobile">
            <Icon name="account" size={18} /> Account
          </Link>
        )}
      </div>
    </header>
  );
}
