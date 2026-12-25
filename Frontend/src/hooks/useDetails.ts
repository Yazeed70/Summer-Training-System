import { useRef, useState } from 'react';

/**
 * A record opened from a list: the row right away, and its full details once they are here.
 * Request errors are already shown by the API client, so a failure only closes the record again.
 */
export function useDetails<Row, Details>(load: (row: Row) => Promise<Details>) {
  const [row, setRow] = useState<Row | null>(null);
  const [details, setDetails] = useState<Details | null>(null);
  /** Keeps a slow answer from landing in a record that was opened after it. */
  const latest = useRef<Row | null>(null);

  const close = () => {
    latest.current = null;
    setRow(null);
  };

  const open = async (next: Row) => {
    latest.current = next;
    setDetails(null);
    setRow(next);
    try {
      const data = await load(next);
      if (latest.current === next) setDetails(data);
    } catch (err) {
      console.error('Failed to load details:', err);
      if (latest.current === next) close();
    }
  };

  return { row, details, setRow, setDetails, open, close };
}
