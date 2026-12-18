# AI DLC Starter Kit: Student Performance Risk Prediction

Everything you need for the 3-day, hands-on AI Development Life Cycle workshop.

```
aidlc-starter-kit/
├── data/                         student_performance.csv, new_semester_batch.csv, data_dictionary.md
├── day1_frame_explore_prepare.ipynb   Modules 1-3
├── day2_train_evaluate.ipynb          Modules 4-5  (saves models/student_risk_v1.*)
├── day3_deploy_monitor.ipynb          Modules 6-8
├── features.py                   shared cleaning and feature code (training + inference)
├── api/                          FastAPI service, tests, sample requests
└── templates/                    problem brief, model card, experiment log, monitoring checklist
```

## Local setup (10 min)
```bash
cd aidlc-starter-kit
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
jupyter notebook                   # open day1_frame_explore_prepare.ipynb
```

## Google Colab
Upload `aidlc-starter-kit.zip`, then in the first cell:
```python
!unzip -q aidlc-starter-kit.zip -d /content && %cd /content/aidlc-starter-kit
```
Colab already ships pandas, scikit-learn, matplotlib and seaborn.

## Day 3: run the API
```bash
uvicorn api.main:app --reload --port 8000      # from the kit root
curl -X POST localhost:8000/predict -H "Content-Type: application/json" -d @api/sample_valid.json
python -m pytest -q api/test_api.py
```
Open http://localhost:8000/docs for interactive Swagger docs.

> The data is synthetic. Never use identifiable student records in training exercises.
