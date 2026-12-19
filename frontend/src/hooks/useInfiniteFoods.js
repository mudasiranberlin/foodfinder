import { useEffect, useRef, useState } from 'react';
import { foodApi } from '../api/client';

export default function useInfiniteFoods({
  baseParams = {},
  pageSize = 12,
  enabled = true,
}) {
  const paramsKey = JSON.stringify(baseParams);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const sentinelRef = useRef(null);
  const requestRef = useRef(0);
  const pageRef = useRef(1);
  const totalRef = useRef(0);
  const foodsRef = useRef([]);
  const hasMoreRef = useRef(false);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const requestId = ++requestRef.current;
    pageRef.current = 1;
    totalRef.current = 0;
    foodsRef.current = [];
    hasMoreRef.current = false;
    loadingMoreRef.current = false;
    setFoods([]);
    setTotal(0);
    setHasMore(false);
    setLoadingMore(false);
    setError('');

    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const params = JSON.parse(paramsKey);
    foodApi
      .list({ ...params, limit: pageSize, page: 1 })
      .then((data) => {
        if (requestId !== requestRef.current) return;
        const next = data.foods || [];
        const nextTotal = Number(data.total) || next.length;
        totalRef.current = nextTotal;
        hasMoreRef.current = next.length < nextTotal;
        setFoods(next);
        foodsRef.current = next;
        setTotal(nextTotal);
        setHasMore(hasMoreRef.current);
      })
      .catch(() => {
        if (requestId === requestRef.current) {
          setError('Unable to load food listings. Please try again.');
        }
      })
      .finally(() => {
        if (requestId === requestRef.current) setLoading(false);
      });

    return () => {
      requestRef.current += 1;
    };
  }, [enabled, pageSize, paramsKey]);

  function loadMore() {
    if (!enabled || loadingMoreRef.current || !hasMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);
    const requestId = ++requestRef.current;
    const nextPage = pageRef.current + 1;
    const params = JSON.parse(paramsKey);

    foodApi
      .list({ ...params, limit: pageSize, page: nextPage })
      .then((data) => {
        if (requestId !== requestRef.current) return;
        const incoming = data.foods || [];
        const known = new Set(foodsRef.current.map((food) => food._id));
        const unique = incoming.filter((food) => !known.has(food._id));
        const combined = [...foodsRef.current, ...unique];
        foodsRef.current = combined;
        setFoods(combined);
        if (data.total != null) {
          totalRef.current = Number(data.total) || combined.length;
          setTotal(totalRef.current);
        }
        hasMoreRef.current = incoming.length > 0 && combined.length < totalRef.current;
        setHasMore(hasMoreRef.current);
        pageRef.current = nextPage;
      })
      .catch(() => {
        if (requestId === requestRef.current) {
          setError('Unable to load more restaurants. Please try again.');
        }
      })
      .finally(() => {
        if (requestId === requestRef.current) {
          loadingMoreRef.current = false;
          setLoadingMore(false);
        }
      });
  }

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !enabled || loading || loadingMore || !hasMore) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { rootMargin: '280px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, hasMore, loadMore, loading, loadingMore]);

  return {
    foods,
    loading,
    loadingMore,
    error,
    hasMore,
    total,
    sentinelRef,
  };
}
