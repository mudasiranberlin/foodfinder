import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import BottomNav from '../components/BottomNav.jsx';
import FoodCard from '../components/FoodCard.jsx';
import PageHero from '../components/PageHero.jsx';
import { useLocation } from '../context/LocationContext.jsx';
import useInfiniteFoods from '../hooks/useInfiniteFoods';

const ALL = [
  { id: 'Khmer', emoji: '🍛' },
  { id: 'Noodles', emoji: '🍜' },
  { id: 'Street Food', emoji: '🍢' },
  { id: 'Seafood', emoji: '🦀' },
  { id: 'Café & Drinks', emoji: '☕' },
  { id: 'Desserts', emoji: '🍧' },
  { id: 'Halal', emoji: '☪️' },
];

export default function Category() {
  const { category } = useParams();
  const { loc } = useLocation();

  const baseParams = useMemo(() => {
    const p = {};
    if (category) p.category = category;
    if (loc) {
      p.lat = loc.lat;
      p.lng = loc.lng;
    }
    return p;
  }, [category, loc]);

  const {
    foods,
    loading,
    loadingMore,
    error,
    hasMore,
    sentinelRef,
  } = useInfiniteFoods({ baseParams, pageSize: 12, enabled: Boolean(category) });

  if (!category) {
    return (
      <div className="app">
        <Header />
        <main className="content">
          <PageHero
            icon="🍽️"
            eyebrow="Taste by mood"
            title="Food Categories"
            text="Browse Cambodia's favorite dishes, local flavors, cafés, and street-food finds."
          />
          <div className="cat-grid">
            {ALL.map((c) => (
              <Link key={c.id} to={`/category/${encodeURIComponent(c.id)}`} className="cat-card">
                <span className="emoji">{c.emoji}</span>
                <span className="label">{c.id}</span>
              </Link>
            ))}
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="app">
      <Header />
      <main className="content">
        <PageHero
          icon={ALL.find((c) => c.id === category)?.emoji || '🍽️'}
          eyebrow="Category discovery"
          title={category}
          text={`Explore delicious ${category.toLowerCase()} spots across Cambodia.`}
          compact
        />
        <div className="chips">
          {ALL.map((c) => (
            <Link
              key={c.id}
              to={`/category/${encodeURIComponent(c.id)}`}
              className={`chip ${c.id === category ? 'active' : ''}`}
            >
              {c.emoji} {c.id}
            </Link>
          ))}
        </div>
        {loading && <div className="spinner" />}
        {error && <div className="empty">{error}</div>}
        {!loading && !error && foods.length === 0 && <div className="empty">No listings in this category yet.</div>}
        {foods.length > 0 && (
          <>
            <div className="grid">
              {foods.map((f) => (
                <FoodCard key={f._id} food={f} />
              ))}
            </div>
            <div ref={sentinelRef} className="infinite-sentinel" aria-hidden="true" />
            {loadingMore && <div className="infinite-loader"><span className="spinner" />Loading more restaurants…</div>}
            {!hasMore && !loadingMore && <p className="infinite-end">You’ve seen all restaurants.</p>}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
