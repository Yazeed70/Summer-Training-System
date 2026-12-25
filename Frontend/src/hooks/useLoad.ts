import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data when the page opens and again on reload(). Request errors are already shown
 * by the API client, so a failure only marks the page as failed and offers a retry.
 */
export function useLoad<T>(load: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [refreshing, setRefreshing] = useState(false);
  const loadRef = useRef(load);
  loadRef.current = load;
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const run = ++latest.current;
    setRefreshing(true);
    try {
      const next = await loadRef.current();
      if (run !== latest.current) return true;
      setData(next);
      setState('ready');
      return true;
    } catch (err) {
      console.error('Failed to load page data:', err);
      if (run === latest.current) setState((s) => (s === 'ready' ? s : 'failed'));
      return false;
    } finally {
      if (run === latest.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, loading: state === 'loading', failed: state === 'failed', refreshing, reload };
}
