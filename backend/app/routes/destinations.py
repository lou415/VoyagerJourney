import random

from fastapi import APIRouter, HTTPException, Query

from backend.app.data.bodies import CELESTIAL_BODIES, get_body
from backend.app.models.celestial import CelestialBody, CelestialType

router = APIRouter(prefix="/api")


@router.get("/destinations", response_model=list[CelestialBody])
def list_destinations(type: CelestialType | None = Query(None)):
    if type is None:
        return CELESTIAL_BODIES
    return [b for b in CELESTIAL_BODIES if b.type == type]


@router.get("/destinations/{name}", response_model=CelestialBody)
def get_destination(name: str):
    body = get_body(name)
    if body is None:
        raise HTTPException(status_code=404, detail=f"Celestial body '{name}' not found.")
    return body


@router.get("/facts/random")
def random_fact():
    body = random.choice(CELESTIAL_BODIES)
    fact = random.choice(body.facts)
    return {"body": body.name, "fact": fact}
