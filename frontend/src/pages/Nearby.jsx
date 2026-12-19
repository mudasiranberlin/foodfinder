import React, { useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import BottomNav from '../components/BottomNav.jsx';
import FoodCard from '../components/FoodCard.jsx';
import PageHero from '../components/PageHero.jsx';
import { useLocation } from '../context/LocationContext.jsx';
import useInfiniteFoods from '../hooks/useInfiniteFoods';

export default function Nearby() {
  const { loc, locMsg, getLocation, setLoc, loading: locLoading } = useLocation();
  const [manual, setManual] = useState(false);
  const [manualCity, setManualCity] = useState('Phnom Penh');

  const cityCoords = {
    'Phnom Penh': { lat: 11.5564, lng: 104.9282 },
    'Siem Reap': { lat: 13.3633, lng: 103.8564 },
    Battambang: { lat: 13.0957, lng: 103.2022 },
    Kampot: { lat: 10.6104, lng: 104.1815 },
    Sihanoukville: { lat: 10.6253, lng: 103.5234 },
    Kep: { lat: 10.4829, lng: 104.3167 },
  };

  const baseParams = useMemo(
    () => (loc ? { lat: loc.lat, lng: loc.lng } : {}),
    [loc]
  );
  const {
    foods,
    loading,
    loadingMore,
    error,
    hasMore,
    sentinelRef,
  } = useInfiniteFoods({ baseParams, pageSize: 12, enabled: Boolean(loc) });

  return (
    <div className="app">
      <Header />
      <main className="content">
        <PageHero
          icon="📍"
          eyebrow="Around you"
          title="Nearby Restaurants"
          text="Share your location and discover delicious food spots closest to you."
          compact
        />
        <div className="status">{locMsg}</div>
        {!loc && (
          <div className="empty">
            <p>Share your location or choose your city to see restaurants near you.</p>
            <button className="btn" onClick={getLocation} disabled={locLoading} style={{ marginTop: 12 }}>
              {locLoading ? 'Locating…' : '◎ Enable location'}
            </button>
            <button className="btn ghost sm" onClick={() => setManual((v) => !v)} style={{ marginLeft: 8 }}>
              Choose city instead
            </button>
            {manual && (
              <div className="manual-location">
                <label htmlFor="manual-city">Your city</label>
                <select id="manual-city" value={manualCity} onChange={(e) => setManualCity(e.target.value)}>
                  {Object.keys(cityCoords).map((city) => <option key={city}>{city}</option>)}
                </select>
                <button
                  className="btn sm"
                  onClick={() => {
                    const next = cityCoords[manualCity];
                    setLoc(next);
                    setManual(false);
                  }}
                >
                  Use {manualCity}
                </button>
              </div>
            )}
          </div>
        )}
        {loading && <div className="spinner" />}
        {error && <div className="empty">{error}</div>}
        {loc && !loading && foods.length === 0 && !error && (
          <div className="empty">No restaurants found near you yet.</div>
        )}
        {foods.length > 0 && (
          <>
            <div className="grid">
              {foods.map((f) => (
                <FoodCard key={f._id} food={f} />
              ))}
            </div>
            <div ref={sentinelRef} className="infinite-sentinel" aria-hidden="true" />
            {loadingMore && <div className="infinite-loader"><span className="spinner" />Loading more restaurants…</div>}
            {!hasMore && !loadingMore && <p className="infinite-end">You’ve seen all nearby restaurants.</p>}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
