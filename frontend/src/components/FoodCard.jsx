import React from 'react';
import { Link } from 'react-router-dom';
import { imgUrl } from '../api/client';

export default function FoodCard({ food }) {
  const img = food.images?.[0] ? imgUrl(food.images[0]) : '';
  const dist =
    food.distance != null ? (food.distance < 1 ? `${Math.round(food.distance * 1000)} m` : `${food.distance.toFixed(1)} km`) : null;
  const open = food.openStatus;

  return (
    <Link to={`/food/${food._id}`} className="food">
      <div className="photo">
        {img ? <img src={img} alt={food.name} loading="lazy" /> : <div style={{ height: '100%', background: 'var(--surface-2)' }} />}
        {food.isDemo && <span className="badge demo">Demo Listing</span>}
        {!food.isDemo && food.isVerified && <span className="badge verified">✓ Verified</span>}
        {open && (
          <span className={`badge ${open.status === 'open' ? 'open' : 'closed'}`}>{open.label}</span>
        )}
      </div>
      <div className="cardbody">
        <h3>{food.name}</h3>
        <p className="sub">
          {food.category} · {food.city || food.address}
        </p>
        {food.description && (
          <p className="sub" style={{ marginTop: 4 }}>
            {food.description.slice(0, 80)}
            {food.description.length > 80 ? '…' : ''}
          </p>
        )}
        <div className="cardfoot">
          <span className="stars">
            ★ {food.averageRating?.toFixed(1) || '—'}{' '}
            <span style={{ color: 'var(--muted)', fontWeight: 500 }}>
              ({food.reviewCount || 0})
            </span>
          </span>
          {dist && <span className="distance">{dist}</span>}
          <span className="card-arrow" aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}
