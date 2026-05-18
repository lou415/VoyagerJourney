# VOYAGER — Project Specification & Phase Checklist

## Overview
Interactive space exploration dashboard. Start as a blob of light on Earth, choose a destination, experience the scale of our solar system and nearest stars. Starfield (game) aesthetic, educational, portfolio-worthy.

**Stack:** FastAPI backend, React/Three.js frontend, Typer CLI, Docker

---

## PHASE 0: File Structure

```
voyager/
├── README.md
├── LICENSE
├── Makefile
├── docker-compose.yml
├── .gitignore
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── __init__.py
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── celestial.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── destinations.py
│   │   │   └── journey.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── journey.py
│   │   │   └── scale.py
│   │   └── data/
│   │       ├── __init__.py
│   │       └── bodies.py
│   └── cli/
│       ├── __init__.py
│       └── __main__.py
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   ├── .env
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── vite-env.d.ts
│       ├── index.css
│       ├── api/
│       │   └── client.ts
│       ├── types/
│       │   └── index.ts
│       ├── hooks/
│       │   └── useDestinations.ts
│       ├── components/
│       │   ├── DestinationCard.tsx
│       │   ├── SpeedComparison.tsx
│       │   ├── ScaleDisplay.tsx
│       │   ├── FactToast.tsx
│       │   ├── LoadingScreen.tsx
│       │   ├── SoundToggle.tsx
│       │   └── ShareCard.tsx
│       ├── pages/
│       │   ├── NavigationHub.tsx
│       │   ├── JourneyView.tsx
│       │   └── ScaleView.tsx
│       └── scenes/
│           ├── StarfieldBackground.tsx
│           ├── PlayerBlob.tsx
│           ├── JourneyVisualization.tsx
│           └── DestinationOrb.tsx
└── assets/
    └── sounds/
        └── .gitkeep
```

---

## PHASE 1: Data Layer & API

### Models (backend/app/models/celestial.py)
- [ ] `CelestialBody` Pydantic model: name, type (enum: rocky_planet, gas_giant, ice_giant, dwarf_planet, moon, star), distance_from_sun_km, distance_from_sun_au, radius_km, orbital_period_days (nullable), description, facts (list[str])
- [ ] `JourneyResult` Pydantic model: origin, destination, distance_km, distance_au, travel_times (dict[str, str])
- [ ] `ScaleComparison` Pydantic model: object_name, real_radius_km, analogy_object, analogy_scale_description

### Data (backend/app/data/bodies.py)
- [ ] All 8 planets with real NASA/IAU values
- [ ] Pluto, Earth's Moon, Europa, Titan, Ceres
- [ ] Stars: Sun, Alpha Centauri A/B, Proxima Centauri, Barnard's Star, Wolf 359, Sirius A
- [ ] Each body has 3-5 facts

### Services
- [ ] `journey.py`: computes distance between any two bodies
- [ ] `journey.py`: calculates travel time at 9 speeds: walking (5 km/h), car (100 km/h), jet (900 km/h), SR-71 (3,529 km/h), Voyager 1 (61,000 km/h), New Horizons (58,000 km/h), 1% c, 10% c, c (299,792 km/s)
- [ ] `journey.py`: returns human-readable durations ("4 years, 73 days" not raw seconds)
- [ ] `scale.py`: basketball Sun analogy
- [ ] `scale.py`: tennis ball Earth analogy
- [ ] `scale.py`: football field solar system analogy

### Routes
- [ ] `GET /api/destinations` — list all, filterable by ?type=
- [ ] `GET /api/destinations/{name}` — single body details
- [ ] `GET /api/journey/{origin}/{destination}` — JourneyResult with all travel times
- [ ] `GET /api/scale/{body_name}` — scale analogies
- [ ] `GET /api/facts/random` — random fact from random body
- [ ] Case-insensitive name matching, hyphens and spaces both work

### Main
- [ ] CORS middleware (allow all origins for dev)
- [ ] All routers mounted

---

## PHASE 2: CLI (Typer + Rich)

- [ ] Uses Typer framework
- [ ] Imports data/services directly (no HTTP calls)
- [ ] Uses Rich for all formatting
- [ ] ASCII art VOYAGER header on every command
- [ ] Color scheme: cyan, amber, white

### Commands
- [ ] `voyager destinations` — Rich table (Name, Type, Distance AU, Radius km), --type filter
- [ ] `voyager info <name>` — detailed output with facts as bullets, case-insensitive
- [ ] `voyager journey <origin> <destination>` — Rich panel: distance km/AU, speed table, light-speed highlighted, perspective line
- [ ] `voyager scale <body>` — scale analogies formatted
- [ ] `voyager random-fact` — random fact with body name
- [ ] Runnable via `python -m cli` from backend/

---

## PHASE 3: React Shell & Core UI

### API Layer
- [ ] `src/api/client.ts` — axios with VITE_API_URL, typed responses
- [ ] `src/types/index.ts` — TS interfaces matching backend models

### Pages
- [ ] `NavigationHub.tsx` — "VOYAGER" title, subtitle "You are here. A pale blue dot.", destination card grid grouped by category, click → JourneyView
- [ ] `JourneyView.tsx` — "Earth → [Dest]" header, speed comparison list, staggered Framer Motion entrance, light-speed row distinct, perspective callout, Scale button, Back button
- [ ] `ScaleView.tsx` — scale analogies, clean typographic layout

### Components
- [ ] `DestinationCard.tsx` — name, type badge, distance
- [ ] `SpeedComparison.tsx` — single speed row
- [ ] `ScaleDisplay.tsx` — renders analogies

### Design System (Starfield aesthetic)
- [ ] Background: #0a0b0f
- [ ] Primary text: #e8e2d6
- [ ] Amber accent: #c4956a
- [ ] Ice blue accent: #7eb8d4
- [ ] Green accent: #6b9e78
- [ ] Space Mono (headers) + Inter (body) fonts
- [ ] Scan-line overlay (CSS repeating-linear-gradient)
- [ ] Angular/clipped corners (CSS clip-path)
- [ ] Transitions 200-300ms ease-out

### State & Data
- [ ] View switching via state (no react-router)
- [ ] Loading states
- [ ] Error boundary

---

## PHASE 4: Three.js & 3D Layer

### StarfieldBackground.tsx
- [ ] React Three Fiber Canvas
- [ ] 2000+ particle stars, varying size (0.5-2px) and brightness
- [ ] Slow rotation (0.0001 rad/frame)
- [ ] Twinkle effect (random opacity oscillation)
- [ ] Larger bright stars with glow/bloom
- [ ] Absolute positioned, z-index -1, pointer-events none

### PlayerBlob.tsx
- [ ] Glowing warm-white sphere with bloom/halo
- [ ] Pulsing scale animation (0.95-1.05)
- [ ] Visible on NavigationHub, center
- [ ] Departure animation on destination select

### JourneyVisualization.tsx
- [ ] Origin dot (amber, left) + destination dot (ice blue, right)
- [ ] Dotted line or particle trail connecting them
- [ ] Moving light particle along path
- [ ] Speed-reactive (changes with selected speed row)
- [ ] Distance markers with waypoint labels

### DestinationOrb.tsx
- [ ] Color-coded by type (rocky=brown, gas=amber, ice=blue, star=yellow-white)
- [ ] Size proportional to radius (log scale)
- [ ] Rotation + hover-glow

### Integration
- [ ] StarfieldBackground wraps entire app
- [ ] NavigationHub shows PlayerBlob + DestinationOrbs
- [ ] JourneyView shows JourneyVisualization
- [ ] UI renders on top of canvas

### Performance
- [ ] useMemo for geometries
- [ ] Instanced meshes for stars

---

## PHASE 5: Docker & Deployment

### backend/Dockerfile
- [ ] python:3.12-slim base
- [ ] uv/pip install from pyproject.toml
- [ ] Expose 8000, CMD uvicorn

### frontend/Dockerfile
- [ ] Multi-stage: node:20-alpine build → nginx:alpine serve
- [ ] Build output copied to nginx html dir

### nginx.conf
- [ ] SPA try_files fallback
- [ ] /api/* proxy to backend

### docker-compose.yml
- [ ] Backend service (port 8000)
- [ ] Frontend service (port 80, depends_on backend)
- [ ] Shared network

### Makefile
- [ ] `make dev` — uvicorn --reload + vite dev
- [ ] `make docker` — docker-compose up --build
- [ ] `make cli` — python -m cli
- [ ] `make clean` — docker-compose down

### README.md
- [ ] Project title + tagline
- [ ] "Why I Built This" section
- [ ] Screenshots section
- [ ] Quick start (docker-compose up)
- [ ] CLI usage examples
- [ ] Tech stack + architecture
- [ ] API docs with example responses
- [ ] Data sources (NASA/JPL/IAU)
- [ ] MIT License

---

## PHASE 6: Polish & Portfolio

- [ ] Ambient sound (Howler.js) with speaker toggle, off by default
- [ ] UI click sounds on navigation
- [ ] "Did You Know?" toast every 30s using /api/facts/random
- [ ] Keyboard navigation: arrows (cards), enter (select), escape (back), 1-9 (speed rows)
- [ ] "Share Your Journey" — generates image card with html-to-image
- [ ] Loading screen: VOYAGER typing animation → "Calibrating sensors..." → "Mapping known space..." → "Ready." (2-3s total)
- [ ] Open Graph meta tags
- [ ] Favicon (glowing dot)
- [ ] Page title: "VOYAGER | Explore the Cosmic Scale"
