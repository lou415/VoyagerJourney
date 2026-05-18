from fastapi import APIRouter, HTTPException

from backend.app.data.bodies import get_body
from backend.app.models.celestial import JourneyResult, ScaleComparison
from backend.app.services.journey import compute_journey
from backend.app.services.scale import compute_scale_analogies

router = APIRouter(prefix="/api")


@router.get("/journey/{origin}/{destination}", response_model=JourneyResult)
def get_journey(origin: str, destination: str):
    origin_body = get_body(origin)
    if origin_body is None:
        raise HTTPException(status_code=404, detail=f"Origin '{origin}' not found.")
    dest_body = get_body(destination)
    if dest_body is None:
        raise HTTPException(status_code=404, detail=f"Destination '{destination}' not found.")
    return compute_journey(origin_body, dest_body)


@router.get("/scale/{body_name}", response_model=list[ScaleComparison])
def get_scale(body_name: str):
    body = get_body(body_name)
    if body is None:
        raise HTTPException(status_code=404, detail=f"Celestial body '{body_name}' not found.")
    return compute_scale_analogies(body)
