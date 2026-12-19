import React from 'react';

export default function PageHero({ icon, eyebrow, title, text, compact = false }) {
  return (
    <section className={`page-hero ${compact ? 'compact' : ''}`}>
      <div className="page-hero-copy">
        <span className="page-hero-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <div className="page-hero-icon" aria-hidden="true">
        {icon}
      </div>
    </section>
  );
}
