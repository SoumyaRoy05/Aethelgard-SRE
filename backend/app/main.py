from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app import models
from app.db import Base, engine, get_db

# Create database tables in PostgreSQL if they do not exist yet
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-SRE")

# Allow the Vite/React frontend to call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], # allows frontend to connect with backend
    allow_credentials=True, # allows to send cookies, tokens, etc.
    allow_methods=["*"], # allows all methods (GET, POST, DELETE, PUT, OPTIONS)
    allow_headers=["*"], # allows all headers
)


# this will take a message as input from frontend and return it back to frontend
class MessagePayload(BaseModel):
    message: str


# health check endpoint (GET) which tells if the backend is running or not
@app.get("/health")
def health():
    return {"status": "ok"}


# echo endpoint (POST) which will take a message as input from frontend and return it back to frontend
@app.post("/echo")
def echo(payload: MessagePayload):
    return {"reply": f"Backend received: {payload.message}", "status": "ok"}


# Request schema for logging a new incident
class IncidentCreate(BaseModel):
    source: str = "sentinel"
    endpoint: str
    observed_latency_ms: float
    z_score: float = 0.0


# (GET) List all recorded incidents (newest first)
@app.get("/incidents")
def list_incidents(db: Session = Depends(get_db)):
    return db.query(models.Incident).order_by(models.Incident.id.desc()).all()


# (POST) Record a new incident into PostgreSQL
@app.post("/incidents")
def create_incident(payload: IncidentCreate, db: Session = Depends(get_db)):
    incident = models.Incident(
        source=payload.source,
        endpoint=payload.endpoint,
        observed_latency_ms=payload.observed_latency_ms,
        z_score=payload.z_score,
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident
