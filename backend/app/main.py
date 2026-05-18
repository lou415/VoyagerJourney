from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routes import destinations_router, journey_router

app = FastAPI(
    title="Voyager",
    description="Interactive space exploration dashboard API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(destinations_router)
app.include_router(journey_router)


@app.get("/")
def root():
    return {"name": "Voyager API", "version": "0.1.0"}
