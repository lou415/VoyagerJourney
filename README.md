# VOYAGER
### Explore the Cosmic Scale

An interactive solar system explorer. Pick a destination, see how long it would take to get there by walking, by car, by spacecraft, or at the speed of light — and feel the absurdity of cosmic distances through real-world analogies.

---

## Why I Built This

Numbers alone don't communicate scale. "Mars is 78 million kilometers away" is technically accurate and completely meaningless to a human brain that evolved to navigate savanna, not solar systems.

VOYAGER makes those numbers feel real:

- **Travel times** at speeds humans can relate to (walking pace, a car, a passenger jet, the fastest spacecraft ever launched) make the distances visceral.
- **Scale analogies** — if the Sun were a basketball, where would Earth be? — give you a physical anchor.
- **A 3D visualization** shows a particle traversing the path at a speed that actually changes when you switch from "car" to "speed of light."

It's a portfolio project, but one I'd actually use to settle arguments at dinner.

---

## Screenshots

> _Add screenshots after first deployment. Suggested captures:_
>
> - NavigationHub with the PlayerBlob + DestinationOrbs scene
> - JourneyView showing Earth → Proxima Centauri with "Speed of Light" selected
> - ScaleView for Jupiter
> - CLI: `voyager journey earth proxima-centauri`

---

## Quick Start

### Docker (recommended — one command)

```bash
docker-compose up --build
```

- Frontend: http://localhost
- Backend API: http://localhost:8000
- API docs (Swagger): http://localhost:8000/docs

### Local development

Requirements: Python 3.12+, Node 20+

```bash
# Install backend dependencies
pip install fastapi uvicorn pydantic typer rich

# Install frontend dependencies
cd frontend && npm install && cd ..

# Start both servers
make dev
```

Frontend hot-reloads on http://localhost:5173. Backend auto-reloads on http://localhost:8000.

---

## CLI Usage

Run from the project root:

```bash
python -m backend.cli <command>
```

Or via Make:

```bash
make cli
```

### `voyager destinations`

List all known celestial bodies.

```
voyager destinations
voyager destinations --type rocky_planet
voyager destinations --type star
```

Valid types: `rocky_planet`, `gas_giant`, `ice_giant`, `dwarf_planet`, `moon`, `star`

### `voyager info <name>`

Full details and facts about any body. Name matching is case-insensitive; hyphens and spaces are interchangeable.

```
voyager info mars
voyager info "proxima centauri"
voyager info proxima-centauri
```

### `voyager journey <origin> <destination>`

Travel times at 9 speeds, plus a perspective footnote.

```
voyager journey earth mars
voyager journey earth proxima-centauri
voyager journey mars jupiter
```

**9 speeds:** Walking (5 km/h) · Car (100 km/h) · Commercial Jet (900 km/h) · SR-71 Blackbird (3,529 km/h) · New Horizons (58,000 km/h) · Voyager 1 (61,000 km/h) · 1% Speed of Light · 10% Speed of Light · Speed of Light

### `voyager scale <body>`

Three real-world size analogies for any body.

```
voyager scale sun
voyager scale jupiter
voyager scale moon
```

**Three analogies:**
1. Basketball Sun — if the Sun were 24 cm across, how big and far would your body be?
2. Tennis Ball Earth — if Earth were 6.7 cm across, how does everything else compare?
3. Football Field Solar System — if Sun-to-Neptune fit on a 100-yard field, where does your body sit?

### `voyager random-fact`

One random fact from a random body. Good for procrastination.

```
voyager random-fact
```

---

## Tech Stack & Architecture

```
voyager/
├── backend/          FastAPI — Python 3.12
│   ├── app/
│   │   ├── models/   Pydantic models (CelestialBody, JourneyResult, ScaleComparison)
│   │   ├── data/     Static body catalog (real NASA/IAU values)
│   │   ├── services/ Business logic (journey computation, scale analogies)
│   │   └── routes/   REST API routes
│   └── cli/          Typer + Rich terminal UI
└── frontend/         React 19 + TypeScript + Vite
    └── src/
        ├── api/       Axios client (typed fetchers)
        ├── hooks/     useDestinations, useJourney, useScale, useRandomFact
        ├── pages/     NavigationHub, JourneyView, ScaleView
        ├── scenes/    Three.js scenes (R3F)
        └── components/ UI components
```

### Backend

| Layer | Technology |
|---|---|
| Framework | FastAPI |
| Models | Pydantic v2 |
| Runtime | Python 3.12 |
| CLI | Typer + Rich |
| Server | Uvicorn |

### Frontend

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 |
| Animations | Framer Motion 12 |
| 3D | React Three Fiber v9 + Three.js v0.172 |
| 3D helpers | @react-three/drei v10 |
| Sound | Web Audio API (no files — synthesized) |
| Share card | html-to-image |
| HTTP | Axios |

### Design decisions

**No routing library.** Three views, two transitions, one `useState`. React Router would add indirection with zero benefit at this scale.

**Separate Canvases, not a shared one.** The fixed starfield background uses its own Canvas. Each page gets a second inline Canvas for its 3D scene. This avoids threading body state and selectedSpeed through a global scene graph.

**Instanced meshes for stars.** Two `THREE.InstancedMesh` objects (2000 dim stars + 40 bright stars) with per-instance colors allow a twinkle effect without spawning 2040 individual draw calls.

**Web Audio API synthesis.** No audio files to bundle or host. Click and select sounds are oscillator bursts generated at runtime. The ambient drone is a 55 Hz sine wave (A1) that fades in over 2 seconds.

---

## API Reference

Base URL: `http://localhost:8000/api`

Interactive docs: `http://localhost:8000/docs`

All name parameters are case-insensitive. Spaces and hyphens are interchangeable (`proxima centauri` = `proxima-centauri`).

---

### `GET /api/destinations`

List all celestial bodies.

**Query parameters**

| Param | Type | Description |
|---|---|---|
| `type` | string | Filter by type: `rocky_planet`, `gas_giant`, `ice_giant`, `dwarf_planet`, `moon`, `star` |

**Example**

```
GET /api/destinations?type=rocky_planet
```

```json
[
  {
    "name": "Mercury",
    "type": "rocky_planet",
    "distance_from_sun_km": 57909050,
    "distance_from_sun_au": 0.387,
    "radius_km": 2439.7,
    "orbital_period_days": 87.97,
    "description": "The smallest planet and closest to the Sun...",
    "facts": ["Mercury has no atmosphere...", "..."]
  }
]
```

---

### `GET /api/destinations/{name}`

Single body details.

```
GET /api/destinations/mars
```

```json
{
  "name": "Mars",
  "type": "rocky_planet",
  "distance_from_sun_km": 227936640,
  "distance_from_sun_au": 1.524,
  "radius_km": 3389.5,
  "orbital_period_days": 686.97,
  "description": "The Red Planet — a cold desert world...",
  "facts": ["Mars has the tallest volcano in the solar system...", "..."]
}
```

**Errors**

| Code | Meaning |
|---|---|
| 404 | Body name not found |

---

### `GET /api/journey/{origin}/{destination}`

Travel times from origin to destination at all 9 speeds.

```
GET /api/journey/earth/mars
```

```json
{
  "origin": "Earth",
  "destination": "Mars",
  "distance_km": 78339170.0,
  "distance_au": 0.5234,
  "travel_times": {
    "Walking (5 km/h)": "1,789 years",
    "Car (100 km/h)": "89 years, 219 days",
    "Commercial Jet (900 km/h)": "9 years, 328 days",
    "SR-71 Blackbird (3,529 km/h)": "2 years, 186 days",
    "New Horizons (58,000 km/h)": "54 days",
    "Voyager 1 (61,000 km/h)": "51 days",
    "1% Speed of Light": "26 minutes",
    "10% Speed of Light": "3 minutes",
    "Speed of Light": "4 minutes"
  }
}
```

Note: distances are computed as the absolute difference in each body's mean distance from the Sun — a simplified straight-line model, not an orbital trajectory.

---

### `GET /api/scale/{body_name}`

Three scale analogies for a body.

```
GET /api/scale/jupiter
```

```json
[
  {
    "object_name": "Jupiter",
    "real_radius_km": 69911.0,
    "analogy_object": "Basketball Sun (24 cm)",
    "analogy_scale_description": "If the Sun were a basketball, Jupiter would be 2.4 cm in diameter, placed 12.4 m away."
  },
  {
    "object_name": "Jupiter",
    "real_radius_km": 69911.0,
    "analogy_object": "Tennis Ball Earth (6.7 cm)",
    "analogy_scale_description": "If Earth were a tennis ball, Jupiter would be 73.8 cm in diameter."
  },
  {
    "object_name": "Jupiter",
    "real_radius_km": 69911.0,
    "analogy_object": "Football Field Solar System",
    "analogy_scale_description": "If the Sun-to-Neptune distance fit on a football field, Jupiter would be 43.2 m from one end and 0.6 mm in diameter (the Sun would be 6.3 mm wide)."
  }
]
```

---

### `GET /api/facts/random`

One random fact from a random body.

```
GET /api/facts/random
```

```json
{
  "body": "Saturn",
  "fact": "Saturn's rings are made mostly of ice particles ranging from tiny grains to chunks as large as houses."
}
```

---

## Data Sources

Body catalog values are sourced from:

| Source | Used for |
|---|---|
| [NASA Planetary Fact Sheets](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) | Planet radii, distances, orbital periods |
| [IAU Minor Planet Center](https://www.minorplanetcenter.net/) | Dwarf planet and minor body data |
| [NASA/JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) | Precise distance values |
| [ESA / HIPPARCOS catalogue](https://www.cosmos.esa.int/web/hipparcos) | Nearby star distances and radii |
| Speed of light | NIST CODATA 2018 — 299,792.458 km/s (exact) |

All values use mean distances from the Sun (semi-major axis), not live ephemeris positions.

---

## License

MIT — see [LICENSE](LICENSE).

Copyright (c) 2026 Voyager. Free to use, modify, and distribute.
