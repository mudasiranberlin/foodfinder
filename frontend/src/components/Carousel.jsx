import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { promoApi, imgUrl } from '../api/client';

const FALLBACK = [
  { title: 'Discover Khmer Food', description: 'Authentic flavors from every province', link: '/category/Khmer', icon: '🍛' },
  { title: 'Best Street Food in Cambodia', description: 'From night markets to roadside gems', link: '/category/Street Food', icon: '🍢' },
  { title: 'Seafood Near You', description: 'Fresh catches from the coast', link: '/category/Seafood', icon: '🦀' },
  { title: 'Café & Drinks', description: 'Coffee, juice, and chill spots', link: '/category/Café & Drinks', icon: '☕' },
  { title: 'Discover New Food Spots', description: 'Community-submitted favorites', link: '/nearby', icon: '📍' },
];

function slideIcon(slide) {
  if (slide.icon) return slide.icon;
  const title = slide.title?.toLowerCase() || '';
  if (title.includes('street')) return '🍢';
  if (title.includes('seafood')) return '🦀';
  if (title.includes('café') || title.includes('coffee')) return '☕';
  if (title.includes('near') || title.includes('new')) return '📍';
  return '🍛';
}

export default function Carousel() {
  const [slides, setSlides] = useState(FALLBACK);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    promoApi
      .list()
      .then((d) => {
        if (d.promotions?.length) setSlides(d.promotions);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length, paused]);

  function go(i) {
    setIdx(((i % slides.length) + slides.length) % slides.length);
  }

  function handleKeyDown(event, link) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (link) navigate(link);
    }
  }

  function handleTouchEnd(event) {
    if (touchX.current == null) return;
    const delta = touchX.current - event.changedTouches[0].clientX;
    touchX.current = null;
    if (Math.abs(delta) > 45) go(idx + (delta > 0 ? 1 : -1));
  }

  return (
    <div
      className="carousel"
      role="region"
      aria-label="Promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => {
        touchX.current = event.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(event) => {
        handleTouchEnd(event);
        setPaused(false);
      }}
    >
      <div className="carousel-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {slides.map((s, i) => (
          <div
            key={s._id || i}
            className="carousel-slide"
            onClick={() => s.link && navigate(s.link)}
            onKeyDown={(event) => handleKeyDown(event, s.link)}
            role="button"
            tabIndex={0}
          >
            {s.image && (
              <img className="carousel-image" src={imgUrl(s.image)} alt="" aria-hidden="true" />
            )}
            <div className="carousel-copy">
              <span className="carousel-kicker">Taste Cambodia</span>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <span className="carousel-action">Explore now <b>→</b></span>
            </div>
            <span className="carousel-icon" aria-hidden="true">{slideIcon(s)}</span>
          </div>
        ))}
      </div>
      <button className="carousel-btn prev" onClick={() => go(idx - 1)} aria-label="Previous">
        ‹
      </button>
      <button className="carousel-btn next" onClick={() => go(idx + 1)} aria-label="Next">
        ›
      </button>
      <div className="carousel-dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className={i === idx ? 'active' : ''}
            onClick={() => go(i)}
            aria-label={`Go to promotion ${i + 1}`}
            aria-current={i === idx ? 'true' : undefined}
          />
        ))}
      </div>
    </div>
  );
}
