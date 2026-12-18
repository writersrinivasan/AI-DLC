"""Student Performance Risk - prediction API (Day 3, Module 6).

Run from the starter-kit root folder:
    uvicorn api.main:app --reload --port 8000
Roll back to another model version without code changes:
    MODEL_VERSION=v1 uvicorn api.main:app --port 8000
"""
import json
import logging
import os
import sys
import time
import uuid
from pathlib import Path
from typing import List, Literal, Optional

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))  # so joblib can import features.add_features used inside the pipeline
from features import FEATURES  # noqa: E402

MODEL_VERSION = os.getenv("MODEL_VERSION", "v1")
MODEL_PATH = ROOT / "models" / f"student_risk_{MODEL_VERSION}.joblib"
META_PATH = ROOT / "models" / f"student_risk_{MODEL_VERSION}.json"

if not MODEL_PATH.exists():
    raise RuntimeError(f"{MODEL_PATH} not found - run the Day 2 notebook first to train and save the model.")

model = joblib.load(MODEL_PATH)
META = json.loads(META_PATH.read_text())
THRESHOLD = float(META.get("threshold", 0.5))
KNOWN_CATEGORIES = META.get("categories", {})

# ---- structured logging: one JSON line per request (input to Module 7 monitoring) ----
(ROOT / "logs").mkdir(exist_ok=True)
logger = logging.getLogger("predictions")
logger.setLevel(logging.INFO)
if not logger.handlers:
    handler = logging.FileHandler(ROOT / "logs" / "predictions.log")
    handler.setFormatter(logging.Formatter("%(message)s"))
    logger.addHandler(handler)


class StudentFeatures(BaseModel):
    """Request schema = the contract between the model and its callers."""

    model_config = ConfigDict(
        extra="forbid",  # reject unexpected fields such as final_exam_score (leakage!)
        json_schema_extra={
            "example": {
                "age": 20, "attendance_pct": 62.5, "assignments_submitted_pct": 58.0,
                "avg_quiz_score": 48.5, "midterm_score": 41.0, "lms_logins_per_week": 2,
                "hours_studied_per_week": 5.5, "late_submissions": 4, "distance_from_campus_km": 18.2,
                "program": "Engineering", "study_mode": "Full-time",
                "has_part_time_job": "Yes", "scholarship": "No",
            }
        },
    )

    age: int = Field(..., ge=15, le=80)
    attendance_pct: float = Field(..., ge=0, le=100)
    assignments_submitted_pct: float = Field(..., ge=0, le=100)
    avg_quiz_score: float = Field(..., ge=0, le=100)
    midterm_score: Optional[float] = Field(None, ge=0, le=100, description="May be missing early in term")
    lms_logins_per_week: int = Field(..., ge=0, le=100)
    hours_studied_per_week: Optional[float] = Field(None, ge=0, le=100)
    late_submissions: int = Field(..., ge=0, le=50)
    distance_from_campus_km: float = Field(..., ge=0, le=500)
    program: str
    study_mode: Literal["Full-time", "Part-time"]
    has_part_time_job: Literal["Yes", "No"]
    scholarship: Literal["Yes", "No"]

    @field_validator("program")
    @classmethod
    def program_must_be_known(cls, v: str) -> str:
        known = KNOWN_CATEGORIES.get("program")
        if known and v not in known:
            raise ValueError(f"unknown program '{v}'. Model {MODEL_VERSION} was trained on {known}")
        return v


class Prediction(BaseModel):
    request_id: str
    at_risk: bool
    risk_probability: float
    risk_band: Literal["low", "medium", "high"]
    threshold: float
    model_version: str


app = FastAPI(title="Student Performance Risk API", version=MODEL_VERSION)


@app.exception_handler(RequestValidationError)
async def log_rejections(request: Request, exc: RequestValidationError):
    """Rejected requests are a monitoring signal: a spike often means upstream data changed."""
    errors = [f"{'.'.join(str(p) for p in e['loc'])}: {e['msg']}" for e in exc.errors()]
    logger.info(json.dumps({"event": "rejected", "ts": time.time(), "path": request.url.path,
                            "model_version": MODEL_VERSION, "errors": errors}))
    return JSONResponse(status_code=422, content={"detail": jsonable_encoder(exc.errors())})


def band(p: float) -> str:
    if p >= max(THRESHOLD, 0.7):
        return "high"
    return "medium" if p >= THRESHOLD else "low"


def score(students: List[StudentFeatures]) -> List[Prediction]:
    start = time.perf_counter()
    frame = pd.DataFrame([s.model_dump() for s in students])[FEATURES]  # same column order as training
    try:
        probas = model.predict_proba(frame)[:, 1]
    except Exception as exc:  # never leak a stack trace to the caller
        logger.info(json.dumps({"event": "error", "error": str(exc), "model_version": MODEL_VERSION}))
        raise HTTPException(status_code=500, detail="Prediction failed - see server logs") from exc
    latency_ms = round((time.perf_counter() - start) * 1000, 2)

    results = []
    for student, p in zip(students, probas):
        pred = Prediction(
            request_id=str(uuid.uuid4()),
            at_risk=bool(p >= THRESHOLD),
            risk_probability=round(float(p), 4),
            risk_band=band(float(p)),
            threshold=THRESHOLD,
            model_version=MODEL_VERSION,
        )
        logger.info(json.dumps({
            "event": "prediction", "ts": time.time(), "request_id": pred.request_id,
            "model_version": MODEL_VERSION, "latency_ms": latency_ms,
            "proba": pred.risk_probability, "at_risk": pred.at_risk, "inputs": student.model_dump(),
        }))
        results.append(pred)
    return results


@app.get("/health")
def health():
    return {"status": "ok", "model_version": MODEL_VERSION, "threshold": THRESHOLD,
            "trained_at": META.get("trained_at"), "features": FEATURES}


@app.post("/predict", response_model=Prediction)
def predict(student: StudentFeatures):
    return score([student])[0]


@app.post("/predict/batch", response_model=List[Prediction])
def predict_batch(students: List[StudentFeatures]):
    if not 1 <= len(students) <= 500:
        raise HTTPException(status_code=422, detail="Send between 1 and 500 students per batch")
    return score(students)
