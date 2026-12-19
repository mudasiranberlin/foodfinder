import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import BottomNav from '../components/BottomNav.jsx';
import Carousel from '../components/Carousel.jsx';
import FoodCard from '../components/FoodCard.jsx';
import { imgUrl } from '../api/client';
import { useLocation } from '../context/LocationContext.jsx';
import Icon from '../components/Icon.jsx';
import useInfiniteFoods from '../hooks/useInfiniteFoods';

const CATS = [
  { id: 'Khmer', emoji: '🍛', note: 'Classic flavors' },
  { id: 'Noodles', emoji: '🍜', note: 'Warm bowls' },
  { id: 'Street Food', emoji: '🍢', note: 'Local favorites' },
  { id: 'Seafood', emoji: '🦀', note: 'Fresh catches' },
  { id: 'Café & Drinks', emoji: '☕', note: 'Sip & unwind' },
  { id: 'Halal', emoji: '☪️', note: 'Muslim-friendly' },
];

export default function Home() {
  const [openNow, setOpenNow] = useState(false);
  const [topRated, setTopRated] = useState(false);
  const { loc, locMsg, loading: locLoading, getLocation } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') || '';

  const baseParams = useMemo(() => {
    const p = {};
    if (q) p.q = q;
    if (loc) {
      p.lat = loc.lat;
      p.lng = loc.lng;
    }
    if (openNow) p.openNow = 'true';
    if (topRated) p.minRating = '4';
    return p;
  }, [q, loc, openNow, topRated]);

  const {
    foods,
    loading,
    loadingMore,
    error,
    hasMore,
    total,
    sentinelRef,
  } = useInfiniteFoods({ baseParams, pageSize: 12 });

  const heroFood = foods[0];

  return (
    <div className="app">
      <Header />
      <main className="content">
        <section className="hero home-hero">
          <div className="hero-copy">
            <span className="hero-kicker"><Icon name="sparkles" size={16} /> Cambodia's food guide</span>
            <h1>Discover the flavor of <em>Cambodia.</em></h1>
            <p>
              From hidden street stalls to unforgettable cafés, find the places locals love.
            </p>
            <div className="hero-actions">
              <button
                className="btn hero-primary"
                onClick={() => getLocation(() => navigate('/nearby'))}
                disabled={locLoading}
              >
                <Icon name="location" size={19} /> {locLoading ? 'Finding you…' : 'Use my location'}
              </button>
              <Link to="/nearby" className="btn hero-ghost">
                Explore nearby <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="hero-proof">
              <div className="hero-faces" aria-hidden="true">
                <span>🍜</span><span>🍛</span><span>☕</span>
              </div>
              <p><strong>12+ local discoveries</strong><br />Curated for every craving</p>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-glow" />
            <div className="hero-dish-card">
              {heroFood?.images?.[0] ? (
                <img src={imgUrl(heroFood.images[0])} alt="" />
              ) : (
                <span className="hero-dish-emoji">🍜</span>
              )}
              <div className="hero-dish-caption">
                <span>Today's discovery</span>
                <strong>{heroFood?.name || 'Khmer flavors'}</strong>
              </div>
            </div>
            <div className="hero-float hero-float-top">
              <span className="hero-float-icon">★</span>
              <div><strong>Top rated</strong><small>Community favorites</small></div>
            </div>
            <div className="hero-float hero-float-bottom">
              <span className="hero-float-icon">◎</span>
              <div><strong>Near you</strong><small>Fresh finds nearby</small></div>
            </div>
            <div className="hero-map-dots"><i /><i /><i /><i /></div>
          </div>
        </section>

        <div className="status" role="status" aria-live="polite">
          {locMsg}
        </div>

        <Carousel />

        <div className="section-heading">
          <div>
            <span className="section-kicker">Pick your craving</span>
            <h2 className="sectiontitle">Food Categories</h2>
          </div>
          <Link to="/category" className="section-link">View all <Icon name="arrow" size={16} /></Link>
        </div>
        <div className="cat-grid">
          {CATS.map((c) => (
            <Link key={c.id} to={`/category/${encodeURIComponent(c.id)}`} className="cat-card">
              <span className="cat-arrow"><Icon name="chevron" size={16} /></span>
              <span className="emoji">{c.emoji}</span>
              <span className="label">{c.id}</span>
              <span className="cat-note">{c.note}</span>
            </Link>
          ))}
        </div>

        <div className="filters-bar">
          <button className={`chip ${openNow ? 'active' : ''}`} onClick={() => setOpenNow((v) => !v)}>
            <span>●</span> Open Now
          </button>
          <button className={`chip ${topRated ? 'active' : ''}`} onClick={() => setTopRated((v) => !v)}>
            <Icon name="star" size={14} /> Top rated
          </button>
          {loc && (
            <span className="chip active" style={{ pointerEvents: 'none' }}>
              Near you
            </span>
          )}
        </div>

        <div className="section-heading discovery-heading">
          <div>
            <span className="section-kicker">Handpicked for you</span>
            <h2 className="sectiontitle">
              {loc ? 'Restaurants Near You' : q ? `Results for “${q}”` : 'Popular discoveries'}{' '}
              {!loading && <span className="count-pill">{total}</span>}
            </h2>
          </div>
        </div>

        {loading && <div className="spinner" />}
        {error && <div className="empty">{error}</div>}
        {!loading && !error && foods.length === 0 && (
          <div className="empty">
            <p>No listings found. Try another search or category.</p>
            <Link to="/add-food" className="btn" style={{ marginTop: 12 }}>
              ＋ Add a food spot
            </Link>
          </div>
        )}
        {!loading && foods.length > 0 && (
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

        <div className="community-card">
          <div className="community-icon" aria-hidden="true"><Icon name="sparkles" size={30} /></div>
          <div>
            <span className="section-kicker">Made by the community</span>
            <h2>Help map Cambodia&apos;s food</h2>
            <p>Found a hidden gem? Share it and help others discover something delicious.</p>
          </div>
          <Link to="/add-food" className="btn community-button">
            <Icon name="plus" size={18} /> Add a food spot
          </Link>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
