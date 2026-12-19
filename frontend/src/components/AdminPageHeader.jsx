import React from 'react';

export default function AdminPageHeader({ icon, title, text, action }) {
  return (
    <header className="admin-page-header">
      <div>
        <span className="admin-page-icon" aria-hidden="true">{icon}</span>
        <div>
          <h1>{title}</h1>
          {text && <p>{text}</p>}
        </div>
      </div>
      {action}
    </header>
  );
}
