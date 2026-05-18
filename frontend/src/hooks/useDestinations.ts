import { useState, useEffect } from 'react';
import { fetchDestinations } from '@/api/client';
import type { CelestialBody, CelestialType } from '@/types';

interface UseDestinationsResult {
  bodies: CelestialBody[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useDestinations(type?: CelestialType): UseDestinationsResult {
  const [bodies, setBodies] = useState<CelestialBody[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchDestinations(type)
      .then((data) => {
        if (!cancelled) setBodies(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load destinations';
          setError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [type, tick]);

  return { bodies, loading, error, refetch: () => setTick((t) => t + 1) };
}
