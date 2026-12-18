# Data dictionary: student_performance.csv

Synthetic data generated for training. No real student records. 612 rows (600 students + 12 planted duplicates).

| Column | Type | Range / values | Available at prediction time? | Notes |
|---|---|---|---|---|
| student_id | string | S0001 to S0600 | Yes | **Identifier: never a feature.** |
| gender | category | M / F (dirty labels: Male, male, f, "M ") | Yes | Sensitive attribute. Use only for fairness checks. |
| age | int | 17 to 35 | Yes | ~4% missing |
| program | category | Engineering, Business, Arts, Science | Yes | |
| study_mode | category | Full-time, Part-time | Yes | |
| enrollment_date | date | Jul to Sep 2025 | Yes | **Mixed formats** (YYYY-MM-DD and DD/MM/YYYY) |
| attendance_pct | float | 0 to 100 | Yes (to date) | **Six impossible values** (>100 or <0) |
| assignments_submitted_pct | float | 0 to 100 | Yes (to date) | |
| avg_quiz_score | float | 0 to 100 | Yes (to date) | |
| midterm_score | float | 0 to 100 | Yes (after week 7) | ~7% missing |
| lms_logins_per_week | int | 0 and up | Yes | ~3% missing |
| hours_studied_per_week | float | 0 to 40 | Self-reported | ~6% missing |
| late_submissions | int | 0 and up | Yes (to date) | |
| has_part_time_job | category | Yes / No | Self-reported | |
| scholarship | category | Yes / No | Yes | |
| distance_from_campus_km | float | 0 and up | Yes | |
| final_exam_score | float | 0 to 100 | **NO: end of term** | **TARGET LEAKAGE.** at_risk is defined from it. |
| at_risk | int | 0 / 1 | (label) | **Target:** 1 if final_exam_score < 50 |

## Planted traps: can your team find all 7?
1. Exact duplicate rows
2. Inconsistent gender labels
3. Missing values in four columns
4. Impossible attendance values
5. Mixed date formats
6. A leakage column
7. An identifier that looks numeric-ish but must not be used

`new_semester_batch.csv` (300 rows) is a later semester used in the Day 3 monitoring lab. It deliberately contains input drift, a brand-new program category and concept drift.
