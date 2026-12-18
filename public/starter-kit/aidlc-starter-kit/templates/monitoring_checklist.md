# Monitoring checklist: student_risk API

| # | What we watch | How | Threshold / alert | Owner | Action |
|---|---|---|---|---|---|
| 1 | API availability | /health every 1 min | 2 failures in a row | Platform | Restart, then page |
| 2 | Latency p95 | logs/predictions.log | > 300 ms | Platform | Scale / profile |
| 3 | Error / 422 rejection rate | logs | > 5% of requests | ML eng | Check schema & upstream data |
| 4 | Input drift per feature | PSI vs training | PSI ≥ 0.10 warn, ≥ 0.25 alert | Data sci | Investigate source |
| 5 | Unseen categories | set difference | any | Data sci | Decide: map, retrain, or reject |
| 6 | Prediction drift | mean proba / flag rate | ±10 pts vs baseline | Data sci | Investigate |
| 7 | Performance (labels after term) | recall, precision | recall < 0.75 | Data sci | **Retrain trigger** |
| 8 | Fairness | recall by group | gap > 0.10 | Responsible-AI lead | Review & mitigate |

## Retraining trigger
Retrain when (7) fires, OR (4) ≥ 0.25 on any top-5 feature for 2 consecutive weeks, OR (5) affects > 5% of traffic.

## Rollback plan
1. Keep the previous model file + metadata (`student_risk_v1.*`).
2. Deploy new version with `MODEL_VERSION=v2`.
3. If error rate, latency or live recall degrade, restart with `MODEL_VERSION=v1` (< 5 min).
4. Record the incident and decision in the model registry / changelog.
