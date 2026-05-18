import axios from 'axios';
import type { CelestialBody, CelestialType, JourneyResult, RandomFact, ScaleComparison } from '@/types';

// Axios instance — base URL comes from Vite env, falls back to local dev
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Typed fetchers ────────────────────────────────────────────────────────────

export async function fetchDestinations(type?: CelestialType): Promise<CelestialBody[]> {
  const params = type ? { type } : {};
  const { data } = await api.get<CelestialBody[]>('/destinations', { params });
  return data;
}

export async function fetchDestination(name: string): Promise<CelestialBody> {
  const { data } = await api.get<CelestialBody>(`/destinations/${encodeURIComponent(name)}`);
  return data;
}

export async function fetchJourney(origin: string, destination: string): Promise<JourneyResult> {
  const { data } = await api.get<JourneyResult>(
    `/journey/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}`,
  );
  return data;
}

export async function fetchScale(bodyName: string): Promise<ScaleComparison[]> {
  const { data } = await api.get<ScaleComparison[]>(`/scale/${encodeURIComponent(bodyName)}`);
  return data;
}

export async function fetchRandomFact(): Promise<RandomFact> {
  const { data } = await api.get<RandomFact>('/facts/random');
  return data;
}

export default api;
