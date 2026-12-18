export const glossary: { term: string; def: string; module: number }[] = [
  { term: "AI DLC", def: "AI Development Life Cycle: frame → data → prepare → model → evaluate → deploy → monitor → improve, as an iterative loop.", module: 1 },
  { term: "Target variable", def: "The value the model predicts. Here at_risk = 1 if final_exam_score < 50.", module: 1 },
  { term: "Baseline", def: "The simplest reference model or rule (e.g. 'flag nobody', 'midterm < 50') a real model must beat.", module: 1 },
  { term: "Accuracy trap", def: "With imbalanced classes a useless model gets high accuracy (≈70% here by predicting 'not at risk').", module: 1 },
  { term: "Human in the loop", def: "A person reviews or acts on the prediction; the model supports rather than replaces the decision.", module: 1 },
  { term: "Data dictionary", def: "Documentation of each column: meaning, type, range, source and availability at prediction time.", module: 2 },
  { term: "Target leakage", def: "A feature that contains information about the label that won't exist at prediction time (final_exam_score).", module: 2 },
  { term: "Stratified split", def: "A train/test split that preserves the class ratio in both sets.", module: 2 },
  { term: "Data quality dimensions", def: "Completeness, uniqueness, validity, consistency, accuracy, timeliness.", module: 2 },
  { term: "Imputation", def: "Filling missing values (median, most-frequent, model-based) using statistics learned on training data only.", module: 3 },
  { term: "One-hot encoding", def: "Turns a category into binary columns, one per value. Use handle_unknown='ignore' for production.", module: 3 },
  { term: "Standardisation", def: "Rescaling to mean 0, std 1 (StandardScaler). Important for linear models, irrelevant for trees.", module: 3 },
  { term: "Pipeline", def: "A scikit-learn object chaining preprocessing and model so fit/predict apply the same steps everywhere.", module: 3 },
  { term: "ColumnTransformer", def: "Applies different preprocessing to different column groups (numeric vs categorical).", module: 3 },
  { term: "Feature engineering", def: "Creating informative inputs from raw columns using domain knowledge (academic_avg, engagement_score).", module: 4 },
  { term: "Cross-validation", def: "Repeated train/validate splits on training data (k-fold) to estimate generalisation and compare models.", module: 4 },
  { term: "Hyperparameter", def: "A setting you choose before training (C, max_depth), tuned with GridSearchCV.", module: 4 },
  { term: "class_weight='balanced'", def: "Weights errors on rare classes more heavily during training.", module: 4 },
  { term: "Model artefact", def: "The saved, versioned trained pipeline (joblib) plus its metadata JSON.", module: 4 },
  { term: "Confusion matrix", def: "2×2 table of TP, FP, TN, FN, the basis of every classification metric.", module: 5 },
  { term: "Precision", def: "TP / (TP + FP): of the students flagged, how many were really at risk.", module: 5 },
  { term: "Recall", def: "TP / (TP + FN): of the students really at risk, how many we flagged.", module: 5 },
  { term: "F1-score", def: "Harmonic mean of precision and recall.", module: 5 },
  { term: "ROC-AUC", def: "Probability that a random positive gets a higher score than a random negative (0.5 = random, 1 = perfect).", module: 5 },
  { term: "Decision threshold", def: "Probability cut-off that turns scores into flags; chosen from costs and capacity on validation data.", module: 5 },
  { term: "Permutation importance", def: "Drop in a metric when one feature's values are shuffled, which shows how much the model relies on it.", module: 5 },
  { term: "Model card", def: "A short document describing a model's intended use, data, metrics, fairness, limitations and ethics.", module: 5 },
  { term: "Training/serving skew", def: "Different preprocessing or data at inference than at training, which causes silent errors.", module: 6 },
  { term: "Pydantic schema", def: "Typed request contract that validates API inputs and returns 422 errors for bad data.", module: 6 },
  { term: "Batch vs online inference", def: "Scoring many records on a schedule vs scoring single requests in real time.", module: 6 },
  { term: "Data drift", def: "The input distribution changes (attendance drops) compared with training.", module: 7 },
  { term: "Concept drift", def: "The relationship between inputs and target changes (same quiz score is now riskier).", module: 7 },
  { term: "PSI", def: "Population Stability Index: binned distribution-shift score; > 0.25 = significant.", module: 7 },
  { term: "Retraining trigger", def: "A pre-agreed, evidence-based condition (e.g. live recall < 0.75) that starts retraining.", module: 7 },
  { term: "Rollback", def: "Switching back to the previous model version quickly (MODEL_VERSION=v1).", module: 7 },
  { term: "Traceability", def: "The documented link from business objective to every decision, artefact and monitoring rule.", module: 8 },
  { term: "LangGraph", def: "A framework for building agents as state machines (nodes + edges + shared state). It powers this app's AI Coach.", module: 8 },
];

export const cheatsheets: { title: string; emoji: string; color: string; lang: string; code: string }[] = [
  {
    title: "pandas: profile in 60 seconds",
    emoji: "🐼",
    color: "from-orange-400 to-amber-300",
    lang: "python",
    code: `df.shape, df.dtypes
df.describe().T                       # ranges → impossible values?
df.isna().mean().sort_values()        # missingness
df.duplicated().sum()                 # exact duplicates
df["col"].value_counts(dropna=False)  # dirty labels
df.select_dtypes("number").corr()["target"]  # leakage hunt
df.groupby("cat")["target"].mean()    # risk by group`,
  },
  {
    title: "scikit-learn: leak-proof pipeline",
    emoji: "🧪",
    color: "from-emerald-400 to-teal-500",
    lang: "python",
    code: `pre = ColumnTransformer([
  ("num", Pipeline([("imp", SimpleImputer(strategy="median")),
                    ("sc", StandardScaler())]), NUMERIC),
  ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                    ("oh", OneHotEncoder(handle_unknown="ignore"))]), CATEGORICAL)])
pipe = Pipeline([("pre", pre), ("model", LogisticRegression(max_iter=1000))])
cross_validate(pipe, X_train, y_train, cv=StratifiedKFold(5, shuffle=True, random_state=42),
               scoring=["recall", "precision", "roc_auc"])`,
  },
  {
    title: "Metrics on one card",
    emoji: "⚖️",
    color: "from-sky-500 to-indigo-500",
    lang: "text",
    code: `precision = TP / (TP + FP)      "of flagged, how many right?"
recall    = TP / (TP + FN)      "of at-risk, how many caught?"
F1        = 2·P·R / (P + R)
accuracy  = (TP + TN) / N       beware imbalance!
ROC-AUC   = P(score_pos > score_neg)   0.5 random · 1.0 perfect
lower threshold → recall ↑ precision ↓`,
  },
  {
    title: "FastAPI: model endpoint skeleton",
    emoji: "🚀",
    color: "from-cyan-400 to-blue-500",
    lang: "python",
    code: `model = joblib.load("models/student_risk_v1.joblib")

class Student(BaseModel):
    model_config = ConfigDict(extra="forbid")
    attendance_pct: float = Field(..., ge=0, le=100)
    ...

@app.post("/predict")
def predict(s: Student):
    p = model.predict_proba(pd.DataFrame([s.model_dump()])[FEATURES])[0, 1]
    return {"at_risk": p >= THRESHOLD, "risk_probability": round(float(p), 4)}`,
  },
  {
    title: "Drift: PSI rules of thumb",
    emoji: "📡",
    color: "from-fuchsia-500 to-pink-500",
    lang: "text",
    code: `PSI = Σ (actual% − expected%) · ln(actual% / expected%)
< 0.10   🟢 stable
0.10–0.25 🟡 moderate: investigate
> 0.25   🔴 significant: alert
Data drift   → inputs moved  (detect now)
Concept drift → P(y|x) moved (needs labels → later)
Retrain on performance evidence, not on drift alone.`,
  },
  {
    title: "Run commands",
    emoji: "⌨️",
    color: "from-violet-500 to-purple-500",
    lang: "bash",
    code: `python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
jupyter notebook                          # Day 1-3 notebooks
uvicorn api.main:app --reload --port 8000 # run from kit root!
curl -X POST localhost:8000/predict -H "Content-Type: application/json" -d @api/sample_valid.json
python -m pytest -q api/test_api.py
MODEL_VERSION=v2 uvicorn api.main:app     # rollback: v1`,
  },
];
