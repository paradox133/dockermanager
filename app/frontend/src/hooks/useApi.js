import { useState, useEffect, useCallback } from 'react';

export function useApi(fetchFn, deps = [], opts = {}) {
  const { interval = null, immediate = true } = opts;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const result = await fetchFn();
      setData(result);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (immediate) load();
    if (interval) {
      const t = setInterval(load, interval);
      return () => clearInterval(t);
    }
    return undefined;
  }, [load, interval, immediate]);

  return { data, loading, error, refresh: load };
}
