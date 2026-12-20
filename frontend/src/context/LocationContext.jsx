import React, { createContext, useContext, useState, useCallback } from 'react';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [loc, setLocState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ff_location') || 'null');
      return saved?.lat != null && saved?.lng != null ? saved : null;
    } catch {
      return null;
    }
  });
  const [locMsg, setLocMsg] = useState(() =>
    loc
      ? 'Saved location active. Listings sorted by distance.'
      : 'Location not shared yet. Enable location to sort by distance.'
  );
  const [loading, setLoading] = useState(false);

  const setLoc = useCallback((value) => {
    setLocState(value);
    try {
      if (value) localStorage.setItem('ff_location', JSON.stringify(value));
      else localStorage.removeItem('ff_location');
    } catch {
      // Location remains available for the current session.
    }
  }, []);

  const getLocation = useCallback((onSuccess) => {
    if (!navigator.geolocation) {
      setLocMsg('This browser does not support GPS. You can still browse and search normally.');
      return;
    }
    if (!window.isSecureContext) {
      setLocMsg('Location requires HTTPS or localhost. Please allow location on a secure connection.');
      return;
    }
    setLoading(true);
    setLocMsg('Requesting location permission…');

    const success = (p) => {
      setLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
      setLocMsg(
        `Location active (±${Math.round(p.coords.accuracy)} m). Listings sorted by distance.`
      );
      setLoading(false);
      if (typeof onSuccess === 'function') onSuccess();
    };

    const fail = (error, retryLowAccuracy = false) => {
      if (retryLowAccuracy && error.code !== 1) {
        navigator.geolocation.getCurrentPosition(
          success,
          (finalError) => {
            setLocMsg(
              finalError.code === 1
                ? 'Location permission denied. Allow location in browser settings and try again.'
                : finalError.code === 2
                ? 'GPS position unavailable. Turn on device location, move outdoors, or choose your city.'
                : 'Location request timed out. Move outdoors or try again.'
            );
            setLoading(false);
          },
          { enableHighAccuracy: false, timeout: 20000, maximumAge: 300000 }
        );
        return;
      }

      setLocMsg(
        error.code === 1
          ? 'Location permission denied. Allow location in browser settings and try again.'
          : error.code === 2
          ? 'GPS position unavailable. Turn on device location, move outdoors, or choose your city.'
          : 'Location request timed out. Try again.'
      );
      setLoading(false);
    };

    navigator.geolocation.getCurrentPosition(
      success,
      (error) => fail(error, error.code !== 1),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }, [setLoc]);

  return (
    <LocationContext.Provider value={{ loc, locMsg, loading, getLocation, setLoc }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  return useContext(LocationContext);
}

export function useLocation() {
  return useContext(LocationContext);
}