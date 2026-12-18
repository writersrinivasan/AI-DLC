# Model card: student_risk_v1

## Model details
- Owner / team:
- Version, date:
- Algorithm and key parameters:

## Intended use
- Primary use: early-warning signal for academic advisors
- Out of scope: grading, admissions, disciplinary or funding decisions

## Training data
- Source, size, period:
- Features used / excluded (and why):

## Evaluation (held-out test set)
| Metric | Value | Acceptance criterion | Pass? |
|---|---|---|---|
| Recall (at-risk) | | ≥ 0.80 | |
| Precision (at-risk) | | ≥ 0.55 | |
| ROC-AUC | | ≥ 0.80 | |
| Recall gap between groups | | ≤ 0.10 | |

Decision threshold and why:

## Fairness and subgroup analysis

## Limitations and known failure modes

## Ethical considerations
- Human in the loop: the score supports an advisor's decision and never makes it.
- Students can ask how they were flagged.

## Monitoring and maintenance
- See monitoring_checklist.md
