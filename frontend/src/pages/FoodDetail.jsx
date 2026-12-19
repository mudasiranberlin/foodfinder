import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { foodApi, reviewApi, imgUrl } from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocation } from '../context/LocationContext.jsx';
import { useToast } from '../components/Toast.jsx';
import Icon from '../components/Icon.jsx';

export default function FoodDetail() {
  const { id } = useParams();
  const { isLoggedIn } = useAuth();
  const { loc } = useLocation();
  const { toast } = useToast();
  const [food, setFood] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeImage, setActiveImage] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('details');
  const touchStartX = useRef(null);

  useEffect(() => {
    setLoading(true);
    const p = {};
    if (loc) {
      p.lat = loc.lat;
      p.lng = loc.lng;
    }
    Promise.all([foodApi.get(id, p), reviewApi.list(id)])
      .then(([f, r]) => {
        setFood(f.food);
        setReviews(r.reviews || []);
      })
      .catch(() => setFood(null))
      .finally(() => setLoading(false));
  }, [id, loc]);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem('ff_saved') || '[]').includes(id));
    } catch {
      setSaved(false);
    }
  }, [id]);

  useEffect(() => {
    if (activeImage === null) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function closeOnEscape(event) {
      if (event.key === 'Escape') setActiveImage(null);
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [activeImage]);

  function toggleSaved() {
    try {
      const savedIds = JSON.parse(localStorage.getItem('ff_saved') || '[]');
      const next = savedIds.includes(id)
        ? savedIds.filter((savedId) => savedId !== id)
        : [...savedIds, id];
      localStorage.setItem('ff_saved', JSON.stringify(next));
      setSaved(!saved);
      toast(saved ? 'Removed from saved places' : 'Saved for later');
    } catch {
      toast('Unable to update saved places', 'error');
    }

  }

  function goToSlide(index) {
    setSlideIndex((index + images.length) % images.length);
  }

  function handleTouchEnd(event) {
    if (touchStartX.current == null) return;
    const delta = touchStartX.current - event.changedTouches[0].clientX;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) goToSlide(slideIndex + (delta > 0 ? 1 : -1));
  }

  async function share() {
    const shareData = {
      title: food.name,
      text: `Discover ${food.name} on Food Finder Cambodia`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast('Link copied');
      }
    } catch (err) {
      if (err.name !== 'AbortError') toast('Unable to share this place', 'error');
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!isLoggedIn) {
      toast('You must log in before writing a review.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const data = await reviewApi.create(id, { rating, comment });
      setReviews((r) => [data.review, ...r]);
      setComment('');
      toast('Review submitted!');
      // refresh food for updated rating
      const f = await foodApi.get(id, loc ? { lat: loc.lat, lng: loc.lng } : {});
      setFood(f.food);
    } catch (err) {
      toast(err.message || 'Could not submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="app">
        <Header />
        <main className="content">
          <div className="spinner" />
        </main>
        <BottomNav />
      </div>
    );
  }

  if (!food) {
    return (
      <div className="app">
        <Header />
        <main className="content">
          <div className="empty">Restaurant not found.</div>
          <Link to="/" className="btn">
            Back home
          </Link>
        </main>
        <BottomNav />
      </div>
    );
  }

  const dist =
    food.distance != null
      ? food.distance < 1
        ? `${Math.round(food.distance * 1000)} m`
        : `${food.distance.toFixed(1)} km`
      : null;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${food.latitude},${food.longitude}`;
  const embedUrl = `https://maps.google.com/maps?q=${food.latitude},${food.longitude}&z=15&output=embed`;
  const telegramHandle = food.telegram?.replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '');
  const telegramUrl = telegramHandle
    ? `https://t.me/${telegramHandle.replace(/^\//, '')}`
    : '';
  const images = food.images?.length ? food.images : [''];
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
    .format(new Date())
    .toLowerCase()
    .slice(0, 3);

  return (
    <div className="app">
      <Header />
      <main className="content">
        <Link to="/" className="detail-back">
          <Icon name="chevron" size={17} /> Back to discoveries
        </Link>

        <section className="detail-hero">
          <div
            className="detail-gallery"
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0].clientX;
            }}
            onTouchEnd={handleTouchEnd}
          >
            <div className="detail-gallery-track" style={{ transform: `translateX(-${slideIndex * 100}%)` }}>
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  className="detail-photo"
                  onClick={() => setActiveImage(i)}
                  aria-label={`Open ${food.name} photo ${i + 1}`}
                >
                  {img ? <img src={imgUrl(img)} alt={`${food.name} ${i + 1}`} /> : <span>🍽️</span>}
                  {i === slideIndex && <span className="photo-hint">Tap to view <Icon name="search" size={14} /></span>}
                </button>
              ))}
            </div>
            {images.length > 1 && (
              <>
                <button className="gallery-slider-nav prev" onClick={() => goToSlide(slideIndex - 1)} aria-label="Previous photo">‹</button>
                <button className="gallery-slider-nav next" onClick={() => goToSlide(slideIndex + 1)} aria-label="Next photo">›</button>
                <div className="gallery-slider-dots">
                  {images.map((_, i) => (
                    <button key={i} className={i === slideIndex ? 'active' : ''} onClick={() => goToSlide(i)} aria-label={`Go to photo ${i + 1}`} />
                  ))}
                </div>
                <span className="gallery-slide-count">{slideIndex + 1} / {images.length}</span>
              </>
            )}
          </div>
          <div className="detail-info">
            <div className="detail-topline">
              <span className="detail-category">{food.category}</span>
              {food.openStatus && (
                <span className={`detail-open ${food.openStatus.status}`}>
                  <i /> {food.openStatus.label}
                </span>
              )}
            </div>
            <h1>{food.name}</h1>
            <div className="detail-meta">
              <span className="detail-rating">
                <Icon name="star" size={17} /> <strong>{food.averageRating?.toFixed(1) || '—'}</strong>
                <small>({food.reviewCount || 0} reviews)</small>
              </span>
              {dist && <span className="detail-distance"><Icon name="location" size={16} /> {dist} away</span>}
              {food.priceRange && <span className="detail-price">{food.priceRange}</span>}
            </div>
            <p className="detail-description">{food.description}</p>
            <div className="detail-badges">
              {food.isDemo && <span className="detail-badge demo">Demo listing</span>}
              {!food.isDemo && food.isVerified && <span className="detail-badge verified">✓ Verified place</span>}
            </div>
            <div className="detail-actions">
              <a className="btn" href={mapsUrl} target="_blank" rel="noreferrer">
                <Icon name="location" size={18} /> Get directions
              </a>
              {food.phone && (
                <a className="btn secondary" href={`tel:${food.phone}`}>
                  <span aria-hidden="true">☎</span> Call
                </a>
              )}
              {food.email && (
                <a className="btn secondary" href={`mailto:${food.email}`}>
                  <span aria-hidden="true">✉</span> Email
                </a>
              )}
              {telegramUrl && (
                <a className="btn secondary" href={telegramUrl} target="_blank" rel="noreferrer">
                  <span aria-hidden="true">✈</span> Telegram
                </a>
              )}
              <button className={`detail-icon-btn ${saved ? 'saved' : ''}`} onClick={toggleSaved} aria-label={saved ? 'Remove saved place' : 'Save place'}>
                <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
              </button>
              <button className="detail-icon-btn" onClick={share} aria-label="Share place">
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        </section>

        <div className="detail-tabs" role="tablist">
          <button className={tab === 'details' ? 'active' : ''} onClick={() => setTab('details')} role="tab" aria-selected={tab === 'details'}>
            About & hours
          </button>
          <button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')} role="tab" aria-selected={tab === 'reviews'}>
            Reviews <span>{reviews.length}</span>
          </button>
        </div>

        {tab === 'details' ? (
          <div className="detail-layout">
            <section className="detail-section location-card">
              <div className="detail-section-heading">
                <div><span className="section-kicker">Find your way</span><h2>Location & hours</h2></div>
                <a className="section-link" href={mapsUrl} target="_blank" rel="noreferrer">Open maps <Icon name="arrow" size={16} /></a>
              </div>
              <div className="location-address">
                <span><Icon name="location" size={19} /></span>
                <div><strong>{food.address}</strong><small>{food.city}</small></div>
              </div>
              {food.phone && <a className="contact-row" href={`tel:${food.phone}`}><span>☎</span><div><strong>{food.phone}</strong><small>Tap to call</small></div></a>}
              {food.email && <a className="contact-row" href={`mailto:${food.email}`}><span>✉</span><div><strong>{food.email}</strong><small>Send an email</small></div></a>}
              {telegramUrl && <a className="contact-row source-link" href={telegramUrl} target="_blank" rel="noreferrer"><span>✈</span><div><strong>{food.telegram}</strong><small>Chat on Telegram</small></div></a>}
              {food.website && (
                <a className="contact-row source-link" href={food.website} target="_blank" rel="noreferrer">
                  <span>↗</span><div><strong>Official website</strong><small>Menu, booking, or contact</small></div>
                </a>
              )}
              {food.sourceUrl && (
                <a className="contact-row source-link" href={food.sourceUrl} target="_blank" rel="noreferrer">
                  <span>◎</span><div><strong>Source listing</strong><small>Restaurant directory details</small></div>
                </a>
              )}
              {food.mapsUrl && (
                <a className="contact-row source-link" href={food.mapsUrl} target="_blank" rel="noreferrer">
                  <span>⌖</span><div><strong>View on Google Maps</strong><small>Map listing and directions</small></div>
                </a>
              )}
              <iframe className="map-embed" title={`Map for ${food.name}`} src={embedUrl} loading="lazy" />
            </section>

            <section className="detail-section hours-card">
              <div className="detail-section-heading">
                <div><span className="section-kicker">Plan your visit</span><h2>Business hours</h2></div>
              </div>
              <div className="hours-list">
                {(food.businessHours || []).map((h) => (
                  <div key={h.day} className={h.day === today ? 'today' : ''}>
                    <span>{h.day.charAt(0).toUpperCase() + h.day.slice(1)}</span>
                    <strong>{h.closed ? 'Closed' : `${h.open} – ${h.close}`}</strong>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <section className="detail-section reviews-section">
            <div className="detail-section-heading">
              <div><span className="section-kicker">Community voices</span><h2>Reviews</h2></div>
              <span className="reviews-score"><Icon name="star" size={18} /> {food.averageRating?.toFixed(1) || '—'}</span>
            </div>
            {isLoggedIn ? (
              <form onSubmit={submitReview} className="review-form">
                <div className="review-form-top">
                  <div>
                    <strong>How was your visit?</strong>
                    <small>Tap a star to rate</small>
                  </div>
                  <div className="star-input" role="group" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={`${n} stars`}>
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share what made it special…" required />
                <button className="btn" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Submit review'}</button>
              </form>
            ) : (
              <div className="review-login"><span>☺</span><div><strong>Been here?</strong><p>Log in to share your experience with the community.</p></div><Link to="/login" className="btn sm">Log in</Link></div>
            )}
            {reviews.length === 0 && <div className="reviews-empty">No reviews yet. Be the first to share your experience!</div>}
            {reviews.map((r) => (
              <article key={r._id} className="review-item">
                <div className="review-avatar">{r.user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
                <div>
                  <div className="review-header"><strong>{r.user?.name || 'User'}</strong><span className="stars">★ {r.rating}</span></div>
                  <p>{r.comment}</p>
                  <small>{new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</small>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
      <div className="mobile-detail-actions">
        {food.phone && <a href={`tel:${food.phone}`} aria-label="Call"><span>☎</span> Call</a>}
        <a href={mapsUrl} target="_blank" rel="noreferrer"><Icon name="location" size={18} /> Directions</a>
        <button onClick={toggleSaved} aria-label="Save place"><span>{saved ? '♥' : '♡'}</span></button>
      </div>
      {activeImage !== null && (
        <div className="gallery-modal" role="dialog" aria-modal="true" aria-label="Photo gallery" onClick={() => setActiveImage(null)}>
          <button className="gallery-close" onClick={() => setActiveImage(null)} aria-label="Close">×</button>
          <button className="gallery-nav prev" onClick={(e) => { e.stopPropagation(); setActiveImage((activeImage - 1 + images.length) % images.length); }} aria-label="Previous photo">‹</button>
          <img src={images[activeImage] ? imgUrl(images[activeImage]) : ''} alt={`${food.name} photo ${activeImage + 1}`} onClick={(e) => e.stopPropagation()} />
          <button className="gallery-nav next" onClick={(e) => { e.stopPropagation(); setActiveImage((activeImage + 1) % images.length); }} aria-label="Next photo">›</button>
          <span className="gallery-count">{activeImage + 1} / {images.length}</span>
        </div>
      )}
      <BottomNav />
    </div>
  );
}
