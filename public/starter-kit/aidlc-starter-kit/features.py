"""Shared data-prep and feature code for the AI DLC workshop.

ONE module, imported by the notebooks (training) AND the API (inference),
so the exact same transformations run in both places.
If a function lives only inside a notebook, joblib cannot re-load a pipeline
that uses it from the API -> keep reusable logic here.
"""
import numpy as np
import pandas as pd

TARGET = "at_risk"

# Columns we can legitimately know at prediction time (mid-semester).
NUMERIC = [
    "age",
    "attendance_pct",
    "assignments_submitted_pct",
    "avg_quiz_score",
    "midterm_score",
    "lms_logins_per_week",
    "hours_studied_per_week",
    "late_submissions",
    "distance_from_campus_km",
]
CATEGORICAL = ["program", "study_mode", "has_part_time_job", "scholarship"]
FEATURES = NUMERIC + CATEGORICAL

# Engineered features created by add_features()
ENGINEERED = ["academic_avg", "engagement_score", "late_per_login"]

# Never use as model inputs
EXCLUDED = {
    "student_id": "identifier - no predictive meaning, privacy risk",
    "final_exam_score": "TARGET LEAKAGE - only known after the term; the label is derived from it",
    "gender": "sensitive attribute - kept only for fairness checks",
    "enrollment_date": "administrative; low signal for v1",
}


def clean(raw: pd.DataFrame) -> pd.DataFrame:
    """Row-level cleaning only (no statistics learned) -> safe to run before the split."""
    out = raw.drop_duplicates().copy()
    # 'M', 'Male', 'male', 'M ' -> 'M'
    out["gender"] = out["gender"].astype("string").str.strip().str.upper().str[0].map({"M": "M", "F": "F"})
    # impossible values become missing; the imputer inside the pipeline fills them later
    impossible = (out["attendance_pct"] < 0) | (out["attendance_pct"] > 100)
    out.loc[impossible, "attendance_pct"] = np.nan
    out["enrollment_date"] = pd.to_datetime(out["enrollment_date"], format="mixed", dayfirst=True)
    return out


def add_features(X: pd.DataFrame) -> pd.DataFrame:
    """Domain-informed features. NaN-safe and row-wise, so it behaves the same for 1 row or 10,000."""
    X = X.copy()
    X["academic_avg"] = X[["avg_quiz_score", "midterm_score"]].mean(axis=1)
    X["engagement_score"] = X[["attendance_pct", "assignments_submitted_pct"]].mean(axis=1)
    X["late_per_login"] = X["late_submissions"] / (X["lms_logins_per_week"].fillna(0) + 1)
    return X
