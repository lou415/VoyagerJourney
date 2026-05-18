from enum import Enum

from pydantic import BaseModel


class CelestialType(str, Enum):
    rocky_planet = "rocky_planet"
    gas_giant = "gas_giant"
    ice_giant = "ice_giant"
    dwarf_planet = "dwarf_planet"
    moon = "moon"
    star = "star"


class CelestialBody(BaseModel):
    name: str
    type: CelestialType
    distance_from_sun_km: float
    distance_from_sun_au: float
    radius_km: float
    orbital_period_days: float | None = None
    description: str
    facts: list[str]


class JourneyResult(BaseModel):
    origin: str
    destination: str
    distance_km: float
    distance_au: float
    travel_times: dict[str, str]


class ScaleComparison(BaseModel):
    object_name: str
    real_radius_km: float
    analogy_object: str
    analogy_scale_description: str
