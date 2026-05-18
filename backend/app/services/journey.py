from backend.app.models.celestial import CelestialBody, JourneyResult

AU_KM = 149_597_870.7

SPEEDS_KMH: dict[str, float] = {
    "Walking (5 km/h)": 5,
    "Car (100 km/h)": 100,
    "Commercial Jet (900 km/h)": 900,
    "SR-71 Blackbird (3,529 km/h)": 3_529,
    "New Horizons (58,000 km/h)": 58_000,
    "Voyager 1 (61,000 km/h)": 61_000,
    "1% Speed of Light": 299_792.458 * 0.01 * 3_600,
    "10% Speed of Light": 299_792.458 * 0.10 * 3_600,
    "Speed of Light": 299_792.458 * 3_600,
}


def _format_duration(total_hours: float) -> str:
    if total_hours < 1 / 60:
        seconds = total_hours * 3600
        s = round(seconds)
        return f"{s} second{'s' if s != 1 else ''}"

    if total_hours < 1:
        minutes = round(total_hours * 60)
        return f"{minutes} minute{'s' if minutes != 1 else ''}"

    if total_hours < 24:
        h = int(total_hours)
        m = round((total_hours - h) * 60)
        parts = []
        if h:
            parts.append(f"{h} hour{'s' if h != 1 else ''}")
        if m:
            parts.append(f"{m} minute{'s' if m != 1 else ''}")
        return ", ".join(parts) or "0 minutes"

    total_days = total_hours / 24
    if total_days < 365.25:
        d = round(total_days)
        return f"{d} day{'s' if d != 1 else ''}"

    years = int(total_days / 365.25)
    remaining_days = round(total_days - years * 365.25)

    if years >= 1_000_000:
        millions = years / 1_000_000
        if millions >= 100:
            return f"{round(millions):,} million years"
        return f"{millions:,.1f} million years"

    if years >= 1_000:
        thousands = years / 1_000
        if thousands >= 100:
            return f"{round(thousands):,} thousand years"
        return f"{thousands:,.1f} thousand years"

    parts = []
    if years:
        parts.append(f"{years:,} year{'s' if years != 1 else ''}")
    if remaining_days:
        parts.append(f"{remaining_days} day{'s' if remaining_days != 1 else ''}")
    return ", ".join(parts) or "0 days"


def compute_journey(origin: CelestialBody, destination: CelestialBody) -> JourneyResult:
    distance_km = abs(origin.distance_from_sun_km - destination.distance_from_sun_km)
    distance_au = distance_km / AU_KM

    travel_times: dict[str, str] = {}
    for label, speed_kmh in SPEEDS_KMH.items():
        hours = distance_km / speed_kmh
        travel_times[label] = _format_duration(hours)

    return JourneyResult(
        origin=origin.name,
        destination=destination.name,
        distance_km=round(distance_km, 1),
        distance_au=round(distance_au, 4),
        travel_times=travel_times,
    )
