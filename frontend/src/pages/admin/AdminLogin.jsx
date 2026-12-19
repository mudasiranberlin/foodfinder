import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/Toast.jsx';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handle(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(email, password);
      toast('Admin logged in');
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <aside className="admin-login-panel">
        <div className="admin-brand">
          <span>🍜</span>
          <strong>Food Finder</strong>
        </div>
        <div>
          <span className="admin-panel-kicker">Community control center</span>
          <h2>Manage Cambodia's best food discoveries.</h2>
          <p>Approve listings, moderate reviews, and keep the community experience fresh.</p>
        </div>
        <div className="admin-panel-pills">
          <span>✓ Listings</span>
          <span>✓ Reviews</span>
          <span>✓ Community</span>
        </div>
      </aside>
      <div className="form-card admin-login-card">
        <span className="admin-login-label">Secure administrator access</span>
        <h1>Admin Login</h1>
        <p className="sub">Manage listings, reviews, users, and promotions.</p>
        <form onSubmit={handle}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="form-error">{error}</p>}
          <button className="btn dark" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Signing in…' : 'Sign in as Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
