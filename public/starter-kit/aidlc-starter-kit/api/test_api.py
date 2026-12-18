"""Deployment tests (Module 6). Run from the starter-kit root:  python -m pytest -q api/test_api.py"""
import json
from pathlib import Path

import joblib
import pandas as pd
from fastapi.testclient import TestClient

from api.main import MODEL_PATH, app
from features import FEATURES

client = TestClient(app)
HERE = Path(__file__).parent
VALID = json.loads((HERE / "sample_valid.json").read_text())
INVALID = json.loads((HERE / "sample_invalid.json").read_text())


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_valid_request_returns_probability():
    r = client.post("/predict", json=VALID)
    assert r.status_code == 200
    body = r.json()
    assert 0.0 <= body["risk_probability"] <= 1.0
    assert body["risk_band"] in {"low", "medium", "high"}


def test_invalid_request_is_rejected_with_422():
    r = client.post("/predict", json=INVALID)
    assert r.status_code == 422


def test_leakage_field_is_rejected():
    r = client.post("/predict", json={**VALID, "final_exam_score": 35})
    assert r.status_code == 422


def test_optional_midterm_can_be_missing():
    payload = {k: v for k, v in VALID.items() if k != "midterm_score"}
    assert client.post("/predict", json=payload).status_code == 200


def test_unknown_program_is_rejected():
    assert client.post("/predict", json={**VALID, "program": "Astrology"}).status_code == 422


def test_api_matches_offline_model():
    """Training/serving skew check: the API must give the same answer as the saved pipeline."""
    offline = joblib.load(MODEL_PATH).predict_proba(pd.DataFrame([VALID])[FEATURES])[0, 1]
    online = client.post("/predict", json=VALID).json()["risk_probability"]
    assert abs(online - round(float(offline), 4)) < 1e-6
