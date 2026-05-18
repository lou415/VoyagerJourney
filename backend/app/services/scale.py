from backend.app.models.celestial import CelestialBody, ScaleComparison
from backend.app.data.bodies import get_body

SUN_RADIUS_KM = 696_340
EARTH_RADIUS_KM = 6_371.0

BASKETBALL_DIAMETER_CM = 24.0
TENNIS_BALL_DIAMETER_CM = 6.7
FOOTBALL_FIELD_M = 91.44  # 100 yards


def _cm_to_human(cm: float) -> str:
    if cm < 0.01:
        return f"{cm * 10000:.1f} \u00b5m"
    if cm < 0.1:
        return f"{cm * 10:.2f} mm"
    if cm < 1:
        return f"{cm * 10:.1f} mm"
    if cm < 100:
        return f"{cm:.1f} cm"
    if cm < 100_000:
        return f"{cm / 100:.1f} m"
    return f"{cm / 100_000:.1f} km"


def _m_to_human(m: float) -> str:
    if m < 0.01:
        return f"{m * 1000:.1f} mm"
    if m < 1:
        return f"{m * 100:.1f} cm"
    if m < 1000:
        return f"{m:.1f} m"
    return f"{m / 1000:.1f} km"


def _basketball_sun_scale(body: CelestialBody) -> list[ScaleComparison]:
    """If the Sun were a basketball (24 cm diameter)."""
    scale_factor = BASKETBALL_DIAMETER_CM / (SUN_RADIUS_KM * 2)

    scaled_diameter_cm = body.radius_km * 2 * scale_factor
    scaled_distance_cm = body.distance_from_sun_km * scale_factor
    scaled_distance_m = scaled_distance_cm / 100

    size_desc = _cm_to_human(scaled_diameter_cm)
    dist_desc = _m_to_human(scaled_distance_m)

    return [ScaleComparison(
        object_name=body.name,
        real_radius_km=body.radius_km,
        analogy_object="Basketball Sun (24 cm)",
        analogy_scale_description=(
            f"If the Sun were a basketball, {body.name} would be {size_desc} in diameter, "
            f"placed {dist_desc} away."
        ),
    )]


def _tennis_ball_earth_scale(body: CelestialBody) -> list[ScaleComparison]:
    """If Earth were a tennis ball (6.7 cm diameter)."""
    scale_factor = TENNIS_BALL_DIAMETER_CM / (EARTH_RADIUS_KM * 2)

    scaled_diameter_cm = body.radius_km * 2 * scale_factor
    size_desc = _cm_to_human(scaled_diameter_cm)

    return [ScaleComparison(
        object_name=body.name,
        real_radius_km=body.radius_km,
        analogy_object="Tennis Ball Earth (6.7 cm)",
        analogy_scale_description=(
            f"If Earth were a tennis ball, {body.name} would be {size_desc} in diameter."
        ),
    )]


def _football_field_solar_system_scale(body: CelestialBody) -> list[ScaleComparison]:
    """If the Solar System (Sun to Neptune) fit on a 100-yard football field."""
    neptune = get_body("neptune")
    if neptune is None:
        return []
    field_scale = FOOTBALL_FIELD_M / neptune.distance_from_sun_km  # meters per km

    scaled_distance_m = body.distance_from_sun_km * field_scale
    dist_desc = _m_to_human(scaled_distance_m)

    sun_scaled_diameter_cm = SUN_RADIUS_KM * 2 * field_scale * 100
    body_diameter_cm = body.radius_km * 2 * field_scale * 100
    size_desc = _cm_to_human(body_diameter_cm)

    return [ScaleComparison(
        object_name=body.name,
        real_radius_km=body.radius_km,
        analogy_object="Football Field Solar System",
        analogy_scale_description=(
            f"If the Sun-to-Neptune distance fit on a football field, {body.name} would be "
            f"{dist_desc} from one end and {size_desc} in diameter "
            f"(the Sun would be {_cm_to_human(sun_scaled_diameter_cm)} wide)."
        ),
    )]


def compute_scale_analogies(body: CelestialBody) -> list[ScaleComparison]:
    results: list[ScaleComparison] = []
    results.extend(_basketball_sun_scale(body))
    results.extend(_tennis_ball_earth_scale(body))
    results.extend(_football_field_solar_system_scale(body))
    return results
