import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

export default function BottomNav() {
  const { isLoggedIn } = useAuth();
  return (
    <nav className="bottom" aria-label="Main">
      <NavLink to="/" end>
        <span className="icon"><Icon name="home" /></span>
        Home
      </NavLink>
      <NavLink to="/nearby">
        <span className="icon"><Icon name="nearby" /></span>
        Nearby
      </NavLink>
      <NavLink to="/category">
        <span className="icon"><Icon name="category" /></span>
        Category
      </NavLink>
      <NavLink to="/add-food">
        <span className="icon add-icon"><Icon name="plus" /></span>
        Add
      </NavLink>
      <NavLink to={isLoggedIn ? '/account' : '/login'}>
        <span className="icon"><Icon name="account" /></span>
        Account
      </NavLink>
    </nav>
  );
}
