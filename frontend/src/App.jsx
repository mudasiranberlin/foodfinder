import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/Toast.jsx';
import Home from './pages/Home.jsx';
import Nearby from './pages/Nearby.jsx';
import Category from './pages/Category.jsx';
import FoodDetail from './pages/FoodDetail.jsx';
import AddFood from './pages/AddFood.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Account from './pages/Account.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import AdminFoods from './pages/admin/AdminFoods.jsx';
import AdminReviews from './pages/admin/AdminReviews.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminPromotions from './pages/admin/AdminPromotions.jsx';
import ScrollProgress from './components/ScrollProgress.jsx';

export default function App() {
  const location = useLocation();

  useEffect(() => {
    const targets = document.querySelectorAll(
      'main .page-hero, main .hero, main .carousel, main .cat-grid, main .filters-bar, main .sectiontitle, main .grid, main .form-card, main .detail-hero, main .detail-section, main .toolbar, main .empty'
    );

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px' }
    );

    targets.forEach((el) => {
      el.classList.add('reveal-on-scroll');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <ToastProvider>
      <ScrollProgress />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/nearby" element={<Nearby />} />
        <Route path="/category" element={<Category />} />
        <Route path="/category/:category" element={<Category />} />
        <Route path="/food/:id" element={<FoodDetail />} />
        <Route path="/add-food" element={<AddFood />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/account" element={<Account />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="foods" element={<AdminFoods />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="promotions" element={<AdminPromotions />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}
