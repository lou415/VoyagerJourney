// ── Celestial body ────────────────────────────────────────────────────────────

export type CelestialType =
  | 'rocky_planet'
  | 'gas_giant'
  | 'ice_giant'
  | 'dwarf_planet'
  | 'moon'
  | 'star';

export interface CelestialBody {
  name: string;
  type: CelestialType;
  distance_from_sun_km: number;
  distance_from_sun_au: number;
  radius_km: number;
  orbital_period_days: number | null;
  description: string;
  facts: string[];
}

// ── Journey ───────────────────────────────────────────────────────────────────

export interface JourneyResult {
  origin: string;
  destination: string;
  distance_km: number;
  distance_au: number;
  travel_times: Record<string, string>;
}

// ── Scale ─────────────────────────────────────────────────────────────────────

export interface ScaleComparison {
  object_name: string;
  real_radius_km: number;
  analogy_object: string;
  analogy_scale_description: string;
}

// ── Facts ─────────────────────────────────────────────────────────────────────

export interface RandomFact {
  body: string;
  fact: string;
}

// ── App navigation ────────────────────────────────────────────────────────────

export type View = 'hub' | 'journey' | 'scale';
