import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Links between pages can ask for something to be opened, such as ?open=42 or ?new=1.
 * Runs once the page is ready, then takes the parameter out of the address so that a reload does not repeat it.
 */
export function useLinkParam(name: string, ready: boolean, run: (value: string) => void) {
  const [params, setParams] = useSearchParams();
  const value = params.get(name);

  useEffect(() => {
    if (!ready || value === null) return;
    run(value);
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete(name);
        return next;
      },
      { replace: true },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, value]);
}
