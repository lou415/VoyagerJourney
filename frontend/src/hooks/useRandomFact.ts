import { useState, useEffect } from 'react';
import { fetchRandomFact } from '@/api/client';
import type { RandomFact } from '@/types';

interface UseRandomFactResult {
  data: RandomFact | null;
  loading: boolean;
  error: string | null;
}

export function useRandomFact(): UseRandomFactResult {
  const [data, setData] = useState<RandomFact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchRandomFact()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load fact';
          setError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
}
