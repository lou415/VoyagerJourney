import { useState, useEffect } from 'react';
import { fetchJourney } from '@/api/client';
import type { JourneyResult } from '@/types';

interface UseJourneyResult {
  data: JourneyResult | null;
  loading: boolean;
  error: string | null;
}

export function useJourney(origin: string, destination: string): UseJourneyResult {
  const [data, setData] = useState<JourneyResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setData(null);

    fetchJourney(origin, destination)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load journey data';
          setError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [origin, destination]);

  return { data, loading, error };
}
