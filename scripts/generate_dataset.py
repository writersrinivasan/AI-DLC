"""Generate the synthetic Student Performance Risk dataset used across all 3 workshop days.

Pure standard library so it runs anywhere:  python scripts/generate_dataset.py

Outputs (public/starter-kit/aidlc-starter-kit/data/):
  student_performance.csv  - training data (612 rows incl. 12 duplicates) with planted quality issues
  new_semester_batch.csv   - a later, drifted batch for the Day 3 monitoring lab

Planted issues (for learners to discover):
  * missing values in age, midterm_score, hours_studied_per_week, lms_logins_per_week
  * 12 exact duplicate rows
  * inconsistent gender labels (M / Male / male / F / female ...)
  * impossible attendance values (> 100 or < 0)
  * mixed date formats in enrollment_date
  * final_exam_score  -> TARGET LEAKAGE (the label is defined from it)
  * student_id        -> identifier, must never be a feature
"""
import csv
import math
import os
import random

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "starter-kit", "aidlc-starter-kit", "data")
PROGRAMS = ["Engineering", "Business", "Arts", "Science"]
COLUMNS = [
    "student_id", "gender", "age", "program", "study_mode", "enrollment_date",
    "attendance_pct", "assignments_submitted_pct", "avg_quiz_score", "midterm_score",
    "lms_logins_per_week", "hours_studied_per_week", "late_submissions",
    "has_part_time_job", "scholarship", "distance_from_campus_km",
    "final_exam_score", "at_risk",
]


def clip(v, lo, hi):
    return max(lo, min(hi, v))


def make_student(rng, idx, drift=False):
    gender = rng.choice(["M", "F"])
    program = rng.choice(PROGRAMS + (["Data Science"] * 2 if drift else []))
    study_mode = "Part-time" if rng.random() < (0.35 if drift else 0.22) else "Full-time"
    job = rng.random() < (0.55 if drift else 0.35) or study_mode == "Part-time" and rng.random() < 0.6
    ability = rng.gauss(0, 1)                      # latent, never observed
    engagement = rng.gauss(0, 1) - (0.5 if job else 0)

    attendance = clip(82 + 9 * engagement + rng.gauss(0, 5) - (12 if drift else 0), 20, 100)
    assignments = clip(80 + 10 * engagement + 4 * ability + rng.gauss(0, 6), 10, 100)
    quiz = clip(65 + 11 * ability + 4 * engagement + rng.gauss(0, 7), 5, 100)
    midterm = clip(62 + 12 * ability + 3 * engagement + rng.gauss(0, 8), 0, 100)
    logins = max(0, round(5 + 2.2 * engagement + rng.gauss(0, 1.2) + (3 if drift else 0)))
    hours = clip(10 + 3.5 * engagement + 1.5 * ability + rng.gauss(0, 2.5) - (2 if drift else 0), 0, 40)
    late = max(0, round(2 - 1.3 * engagement + rng.gauss(0, 1.1)))
    distance = round(abs(rng.gauss(12, 9)), 1)
    scholarship = rng.random() < 0.18 + 0.1 * (ability > 0.8)
    age = rng.randint(17, 24) if study_mode == "Full-time" else rng.randint(19, 35)

    # Final exam is driven by the same latent factors -> it is an OUTCOME, not a predictor.
    final = clip(
        62 + 12 * ability + 6 * engagement + 0.08 * (attendance - 80)
        - (4 if job else 0) - 0.03 * distance + rng.gauss(0, 7)
        - (4 if drift else 0),  # concept drift: harder assessments next semester
        0, 100,
    )
    final = round(final, 1)
    at_risk = 1 if final < 50 else 0

    day, month = rng.randint(1, 28), rng.choice([7, 8, 9])
    date = f"2025-{month:02d}-{day:02d}" if rng.random() < 0.8 else f"{day:02d}/{month:02d}/2025"

    return {
        "student_id": f"{'N' if drift else 'S'}{idx:04d}",
        "gender": gender,
        "age": age,
        "program": program,
        "study_mode": study_mode,
        "enrollment_date": date,
        "attendance_pct": round(attendance, 1),
        "assignments_submitted_pct": round(assignments, 1),
        "avg_quiz_score": round(quiz, 1),
        "midterm_score": round(midterm, 1),
        "lms_logins_per_week": logins,
        "hours_studied_per_week": round(hours, 1),
        "late_submissions": late,
        "has_part_time_job": "Yes" if job else "No",
        "scholarship": "Yes" if scholarship else "No",
        "distance_from_campus_km": distance,
        "final_exam_score": round(final, 1),
        "at_risk": at_risk,
    }


def plant_issues(rng, rows):
    variants = {"M": ["M", "Male", "male", "M "], "F": ["F", "Female", "female", "f"]}
    for r in rows:
        if rng.random() < 0.15:
            r["gender"] = rng.choice(variants[r["gender"]])
        for col, p in [("age", 0.04), ("midterm_score", 0.07),
                       ("hours_studied_per_week", 0.06), ("lms_logins_per_week", 0.03)]:
            if rng.random() < p:
                r[col] = ""
    for r in rng.sample(rows, 6):
        r["attendance_pct"] = rng.choice([150.0, 120.5, 999.0, -5.0, 110.0, 135.0])
    return rows


def write(path, rows):
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=COLUMNS)
        w.writeheader()
        w.writerows(rows)


def main():
    os.makedirs(OUT, exist_ok=True)
    rng = random.Random(42)
    rows = plant_issues(rng, [make_student(rng, i + 1) for i in range(600)])
    rows += [dict(r) for r in rng.sample(rows, 12)]  # exact duplicates
    rng.shuffle(rows)
    write(os.path.join(OUT, "student_performance.csv"), rows)

    rng2 = random.Random(7)
    batch = [make_student(rng2, i + 1, drift=True) for i in range(300)]
    write(os.path.join(OUT, "new_semester_batch.csv"), batch)

    rate = sum(r["at_risk"] for r in rows) / len(rows)
    rate2 = sum(r["at_risk"] for r in batch) / len(batch)
    print(f"train rows={len(rows)} at_risk={rate:.1%} | new batch rows={len(batch)} at_risk={rate2:.1%}")


if __name__ == "__main__":
    main()
