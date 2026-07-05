// src/hooks/useFetch.js
import { useState, useEffect, useCallback } from 'react';

/**
 * Generic data-fetching hook with loading and error state.
 *
 * @param {function} fetchFn   — async function that returns an axios response
 * @param {Array}    deps      — dependency array (re-fetches when these change)
 * @param {boolean}  immediate — run on mount (default: true)
 *
 * @returns {{ data, loading, error, refetch }}
 *
 * Usage:
 *   const { data, loading, error, refetch } = useFetch(() => getMyProgress(), []);
 *   const { data: clients } = useFetch(() => getAllClients(), [], user.role === 'admin');
 */
const useFetch = (fetchFn, deps = [], immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchFn();
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (immediate) execute();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute, immediate]);

  return { data, loading, error, refetch: execute };
};

export default useFetch;
