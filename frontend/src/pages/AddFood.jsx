import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { foodApi } from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocation } from '../context/LocationContext.jsx';
import { useToast } from '../components/Toast.jsx';
import PageHero from '../components/PageHero.jsx';

const CATEGORIES = ['Khmer', 'Noodles', 'Street Food', 'Seafood', 'Café & Drinks', 'Desserts', 'Halal'];
const MAX_IMAGES = 6;

export default function AddFood() {
  const { isLoggedIn } = useAuth();
  const { loc, getLocation } = useLocation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const previewUrls = useRef([]);
  const [form, setForm] = useState({
    name: '',
    category: 'Khmer',
    description: '',
    address: '',
    city: 'Phnom Penh',
    phone: '',
    email: '',
    telegram: '',
    latitude: '',
    longitude: '',
    priceRange: '',
  });

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  useEffect(() => {
    return () => previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function selectImages(event) {
    const selected = Array.from(event.target.files || []).slice(0, MAX_IMAGES);
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    const urls = selected.map((file) => URL.createObjectURL(file));
    previewUrls.current = urls;
    setFiles(selected);
    setPreviews(urls);
  }

  function removeImage(index) {
    URL.revokeObjectURL(previewUrls.current[index]);
    previewUrls.current = previewUrls.current.filter((_, i) => i !== index);
    setFiles((current) => current.filter((_, i) => i !== index));
    setPreviews((current) => current.filter((_, i) => i !== index));
  }

  function useMyLocation() {
    if (loc) {
      set('latitude', loc.lat.toFixed(6));
      set('longitude', loc.lng.toFixed(6));
      toast('Location filled from GPS');
    } else {
      getLocation();
      toast('Please allow location, then tap again', 'error');
    }
  }

  async function handle(e) {
    e.preventDefault();
    if (!isLoggedIn) {
      toast('Please log in to submit a food spot', 'error');
      navigate('/login');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append('images', f));
      await foodApi.create(fd);
      toast('Your food submission has been received and is waiting for approval.');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="app">
        <Header />
        <main className="content">
          <PageHero
            icon="＋"
            eyebrow="Community map"
            title="Add a food spot"
            text="Share a favorite restaurant or hidden gem with the Cambodia food community."
            compact
          />
          <div className="empty">
            <p>You need an account to submit a food spot.</p>
            <Link to="/login" className="btn" style={{ marginTop: 12 }}>
              Log in
            </Link>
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
          icon="＋"
          eyebrow="Community map"
          title="Add a food spot"
          text="Share a favorite restaurant or hidden gem with the Cambodia food community."
          compact
        />
        <div className="form-card" style={{ maxWidth: 640 }}>
          <p className="sub">
            Submissions are reviewed by an administrator before appearing publicly.
          </p>
          <form onSubmit={handle}>
            <div className="form-group">
              <label>Restaurant / Food name *</label>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={(e) => set('category', e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Price range</label>
                <select value={form.priceRange} onChange={(e) => set('priceRange', e.target.value)}>
                  <option value="">—</option>
                  <option value="$">$ Budget</option>
                  <option value="$$">$$ Moderate</option>
                  <option value="$$$">$$$ Premium</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="What makes this place special?"
              />
            </div>
            <div className="form-group">
              <label>Address *</label>
              <input value={form.address} onChange={(e) => set('address', e.target.value)} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input value={form.city} onChange={(e) => set('city', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email (optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="restaurant@example.com"
                />
              </div>
              <div className="form-group">
                <label>Telegram (optional)</label>
                <input
                  value={form.telegram}
                  onChange={(e) => set('telegram', e.target.value)}
                  placeholder="@restaurant or telegram link"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Latitude *</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => set('latitude', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Longitude *</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => set('longitude', e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="button" className="btn secondary sm" onClick={useMyLocation}>
              ◎ Use my current location
            </button>
            <div className="form-group" style={{ marginTop: 16 }}>
              <label>Photos (up to {MAX_IMAGES})</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={selectImages}
              />
              {files.length > 0 && (
                <div className="upload-preview-list">
                  {previews.map((src, i) => (
                    <div key={src} className="upload-preview">
                      <img src={src} alt={`Selected photo ${i + 1}`} />
                      <button type="button" onClick={() => removeImage(i)} aria-label={`Remove photo ${i + 1}`}>×</button>
                      <span>{i + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {error && <p className="form-error">{error}</p>}
            <div className="form-actions">
              <button className="btn" type="submit" disabled={loading}>
                {loading ? 'Submitting…' : 'Submit for approval'}
              </button>
            </div>
          </form>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
