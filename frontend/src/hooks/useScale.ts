import { useState, useEffect } from 'react';
import { fetchScale } from '@/api/client';
import type { ScaleComparison } from '@/types';

interface UseScaleResult {
  data: ScaleComparison[] | null;
  loading: boolean;
  error: string | null;
}

export function useScale(bodyName: string): UseScaleResult {
  const [data, setData] = useState<ScaleComparison[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchScale(bodyName)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load scale data';
          setError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bodyName]);

  return { data, loading, error };
}
