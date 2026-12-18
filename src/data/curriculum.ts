// Single source of truth for the workshop content.
// Used by the web app AND by scripts/build-kit.ts (which generates the Jupyter notebooks),
// so keep this file free of runtime imports.

export type Lang = "python" | "bash" | "json" | "markdown" | "text";

export interface LabStep {
  title: string;
  instruction: string;
  code?: string;
  lang?: Lang; // default python
  file?: string; // show a starter-kit file instead of inline code (path relative to kit root)
  expected?: string; // what learners should see
  tip?: string;
}

export interface Concept {
  title: string;
  body: string;
  points: string[];
}

export interface UseCase {
  industry: string;
  title: string;
  scenario: string;
  apply: string;
  activity: string;
}

export interface Challenge {
  title: string;
  minutes: number;
  task: string;
  hint: string;
  solution: string;
}

export interface QuizQ {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Module {
  id: number;
  slug: string;
  day: 1 | 2 | 3;
  title: string;
  short: string;
  minutes: number;
  emoji: string;
  gradient: string; // tailwind gradient classes
  accent: string; // hex for charts/glows
  tagline: string;
  outcome: string;
  tools: string[];
  deliverables: string[];
  concepts: Concept[];
  lab: { title: string; goal: string; minutes: number; steps: LabStep[] };
  challenges: Challenge[];
  useCases: UseCase[];
  quiz: QuizQ[];
  pitfalls: string[];
  trainer: { timing: string[]; tips: string[]; discussion: string[] };
  resources: { label: string; url: string }[];
}

export const modules: Module[] = [
  // ───────────────────────────────────────────── MODULE 1
  {
    id: 1,
    slug: "problem-framing",
    day: 1,
    title: "AI DLC Foundations & Problem Framing",
    short: "Problem Framing",
    minutes: 30,
    emoji: "🎯",
    gradient: "from-fuchsia-500 via-pink-500 to-rose-500",
    accent: "#ec4899",
    tagline: "Turn a fuzzy business worry into a measurable ML problem.",
    outcome: "Frame a business problem as a measurable AI/ML problem and decide whether ML is appropriate.",
    tools: ["AI Coach (Groq + LangGraph)", "Problem Framing Canvas", "Markdown", "pandas"],
    deliverables: ["Problem statement", "ML objective & target definition", "Success metric + baseline", "Assumptions & risk notes"],
    concepts: [
      {
        title: "AI DLC vs traditional SDLC",
        body: "In classic software you write the rules. In ML you write code that learns the rules from data, so the data, the metric and the feedback loop become first-class artefacts. The lifecycle is a loop rather than a straight line: you will return to framing and data many times.",
        points: [
          "SDLC: requirements → code → test → deploy. Behaviour is fully specified.",
          "AI DLC: frame → data → prepare → model → evaluate → deploy → monitor → improve, then loop again.",
          "Uncertainty is built in. A model can be 'working' and still be wrong 15% of the time.",
          "Data drift means the system can degrade without anyone changing the code.",
        ],
      },
      {
        title: "Types of AI/ML projects",
        body: "Pick the family before you pick the algorithm. The family tells you what data you need and how you will measure success.",
        points: [
          "Supervised: labelled examples, predict a label (classification) or a number (regression). Our project is binary classification.",
          "Unsupervised: no labels; find structure (clustering, anomaly detection, segmentation).",
          "Generative AI: produce text, images or code (LLMs). Great for assistants, summarisation and drafting.",
          "Rule of thumb: if you can write the rule in 10 lines of if/else, you probably don't need ML yet.",
        ],
      },
      {
        title: "Business problem → ML problem",
        body: "A business problem is about a decision and its outcome. An ML problem is about a prediction that informs that decision. Always name who will act on the prediction and what they will do differently.",
        points: [
          "Business: 'Too many students fail; advisors find out too late.'",
          "ML: 'At week 7, predict P(final exam < 50) for each enrolled student.'",
          "Decision: advisors contact the top-risk students for support.",
          "Define the unit (one student-semester), the moment of prediction and the target precisely.",
        ],
      },
      {
        title: "Success metrics & baselines",
        body: "Decide how you will judge success before you train anything. Every model must beat a simple baseline, otherwise it adds cost without value.",
        points: [
          "ML metric: recall on at-risk students (missing a struggling student is costly).",
          "Guardrail metric: precision ≥ 0.55 so advisors aren't flooded with false alarms.",
          "Business metric: pass-rate uplift among contacted students.",
          "Baselines: 'flag nobody' (accuracy trap!) and a simple rule such as midterm < 50.",
        ],
      },
      {
        title: "Feasibility, privacy, fairness & risk",
        body: "Responsible AI starts at framing. Ask early: do we have the data, may we use it, who could be harmed by errors, and is there a human in the loop?",
        points: [
          "Data availability: do the signals exist at prediction time?",
          "Privacy and consent: minimise personal data; use synthetic or anonymised data for training labs.",
          "Fairness: could the model systematically miss one group?",
          "Use: the score supports an advisor's judgement and never decides alone.",
        ],
      },
    ],
    lab: {
      title: "Lab 1 · Frame the Student Risk problem",
      goal: "Produce a one-page problem brief your team will build against for the next 3 days.",
      minutes: 15,
      steps: [
        {
          title: "Open the Problem Framing Canvas",
          instruction:
            "In teams of 3–4, open the Playground → Framing Canvas tab. Read the scenario: a university wants to identify students likely to fail the final exam early enough to help them. Fill in every field of the canvas.",
          lang: "text",
          code: "Scenario: 'Every semester ~30% of students score below 50 in the final exam.\nAdvisors only find out after results. The Dean asks: can we warn them by week 7?'",
          tip: "Be specific. 'Predict failure' is weak; 'At week 7, predict P(final_exam < 50) per student' is strong.",
        },
        {
          title: "Load the dataset and check reality",
          instruction:
            "Open day1_frame_explore_prepare.ipynb (or Colab) and run the setup cell. Frame first, then check whether the data can support the framing.",
          code: `import pandas as pd
import numpy as np
from pathlib import Path

DATA_DIR = Path("data")
df = pd.read_csv(DATA_DIR / "student_performance.csv")
print(f"{len(df)} rows x {df.shape[1]} columns")
df.head()`,
          expected: "612 rows x 18 columns",
        },
        {
          title: "Expose the accuracy trap with a baseline",
          instruction:
            "Compute what a useless model scores. A model that predicts 'nobody is at risk' already has ~69% accuracy, so accuracy alone cannot be your success metric.",
          code: `rate = df["at_risk"].mean()
print(f"At-risk rate: {rate:.1%}")
print(f"'Predict nobody is at risk' accuracy: {1 - rate:.1%}  <- the accuracy trap")

# A simple human rule is a much better baseline to beat
rule = (df["midterm_score"] < 50).astype(int)
caught = ((rule == 1) & (df["at_risk"] == 1)).sum() / df["at_risk"].sum()
print(f"Rule 'midterm < 50' catches {caught:.0%} of at-risk students")`,
          expected: "At-risk rate ≈ 30.4%, so the 'nobody' baseline scores ≈ 69.6% accuracy. The midterm rule catches only half of the at-risk students.",
        },
        {
          title: "Write the problem brief",
          instruction:
            "Copy templates/problem_brief.md and complete it. Then paste it into the AI Coach with 'Review my problem framing' and improve it using the feedback. Remember to validate the AI's suggestions yourself.",
          lang: "markdown",
          code: `## 3. ML problem
- Type: binary classification
- Target: at_risk = 1 if final_exam_score < 50
- Prediction moment: week 7 (after midterm)
- Unit: one student in one semester

## 5. Success metrics
- Recall (at-risk) >= 0.80, Precision >= 0.55, ROC-AUC >= 0.80
- Baseline to beat: rule "midterm < 50"`,
        },
      ],
    },
    challenges: [
      {
        title: "ML or not ML?",
        minutes: 5,
        task: "For each idea decide ML / rules / neither: (a) flag students with < 50% attendance, (b) predict which students will drop out next term from 40 signals, (c) send a reminder 2 days before a deadline, (d) recommend elective courses.",
        hint: "Is the rule simple and known? Is there labelled history? Is there a pattern too complex to hand-code?",
        solution: "(a) Rule: a known threshold. (b) ML: many interacting signals with labelled history. (c) Neither: it's a scheduled job. (d) ML (recommender) if you have enrolment history; otherwise popularity rules.",
      },
      {
        title: "Who gets hurt by each error?",
        minutes: 5,
        task: "List the real-world consequence of a false negative and a false positive in the student-risk system. Which one should your metric prioritise?",
        hint: "A false negative is a struggling student we never contact. A false positive is an advisor's time spent on a student who was fine.",
        solution: "False negatives mean students fail without support, which is high harm. False positives cost advisor time and may stigmatise a student if communicated badly. So prioritise recall, guard precision, and phrase outreach as support rather than a label.",
      },
    ],
    useCases: [
      {
        industry: "Healthcare",
        title: "Hospital readmission risk",
        scenario: "A hospital is penalised when patients are readmitted within 30 days.",
        apply: "Target = readmitted within 30 days of discharge. Prediction moment = at discharge. Users = discharge nurses who schedule follow-up calls. Primary metric = recall at fixed nurse capacity.",
        activity: "Write the target definition and list 5 signals available at discharge time and 2 that would be leakage.",
      },
      {
        industry: "Telecom",
        title: "Customer churn",
        scenario: "Marketing wants to reduce customers leaving each month.",
        apply: "Framing must include the action: a retention offer. The best target is 'will churn and can be saved', so uplift modelling beats plain churn prediction.",
        activity: "Explain why predicting churn alone might waste the retention budget.",
      },
      {
        industry: "Banking",
        title: "Loan default (and when NOT to use ML)",
        scenario: "A bank wants to automate small-loan approvals.",
        apply: "Regulation demands explainability and fairness. A scorecard (logistic regression) may beat a black-box model for business fit. The human-in-the-loop design is part of the framing.",
        activity: "List 3 regulatory or fairness questions you'd answer before collecting any data.",
      },
    ],
    quiz: [
      {
        q: "A model predicts 'not at risk' for everyone and gets 69% accuracy. What does that tell you?",
        options: ["The model is decent", "Accuracy is misleading with imbalanced classes", "We need more data", "The target is wrong"],
        answer: 1,
        explain: "With ~31% positives, a do-nothing model scores ~69% accuracy, so use recall, precision and ROC-AUC instead.",
      },
      {
        q: "Which is the best ML problem statement?",
        options: ["Use AI to improve student success", "Predict student grades", "At week 7, predict P(final exam < 50) for each enrolled student", "Cluster students"],
        answer: 2,
        explain: "It names the moment, the unit, and an exact, measurable target.",
      },
      {
        q: "Which column should NEVER be a feature for a week-7 prediction?",
        options: ["midterm_score", "attendance_pct", "final_exam_score", "late_submissions"],
        answer: 2,
        explain: "final_exam_score only exists after the term, and the label is defined from it. That's target leakage.",
      },
      {
        q: "What makes the AI DLC different from a traditional SDLC?",
        options: ["It has no testing", "Behaviour is learned from data and can drift without code changes", "It never needs deployment", "It only uses Python"],
        answer: 1,
        explain: "Data and feedback loops are first-class. Models degrade when the world changes.",
      },
    ],
    pitfalls: [
      "Starting with an algorithm ('let's use deep learning') instead of a decision.",
      "Vague targets such as 'performance' instead of an exact rule.",
      "Ignoring when each signal becomes available.",
      "Picking accuracy for an imbalanced problem.",
    ],
    trainer: {
      timing: ["5 min: welcome, teams, environment check", "8 min: lifecycle loop & framing concepts", "12 min: Lab 1 in teams", "5 min: 2 teams share; AI Coach critique live"],
      tips: [
        "Run the AI Coach critique on one team's brief on the projector. It models 'validate AI output'.",
        "Ask for a show of hands: 'Who would use accuracy?', then reveal the 69% trap.",
        "Have the env check (python -c 'import sklearn') running during intros.",
      ],
      discussion: ["Who should see the risk score: the student, the advisor, or both?", "What could go wrong if the score were used for admissions?"],
    },
    resources: [
      { label: "Google: Introduction to ML Problem Framing", url: "https://developers.google.com/machine-learning/problem-framing" },
      { label: "Google: Rules of Machine Learning", url: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
      { label: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 2
  {
    id: 2,
    slug: "data-understanding",
    day: 1,
    title: "Data Acquisition & Data Understanding",
    short: "Data Understanding",
    minutes: 40,
    emoji: "🔍",
    gradient: "from-orange-500 via-amber-500 to-yellow-400",
    accent: "#f59e0b",
    tagline: "Interrogate the data before you trust it. Find the 7 planted traps.",
    outcome: "Inspect a dataset, understand its structure and identify quality issues before modelling.",
    tools: ["Python", "pandas", "NumPy", "Jupyter / Colab", "Dataset Detective"],
    deliverables: ["Loaded dataset", "Data dictionary", "Data-quality profile", "Leakage-risk notes"],
    concepts: [
      {
        title: "Data sources, access & consent",
        body: "Data comes from operational systems (LMS, SIS), surveys, sensors and third parties. Each source has an owner, a refresh cadence and usage terms. Note them down, because the deployed model will need the same sources.",
        points: [
          "Structured (tables) vs unstructured (text, images): our project is structured.",
          "Ask: who owns it, how fresh is it, may we use it for this purpose?",
          "Minimise: only collect what the prediction needs.",
          "Never use identifiable personal records in a training exercise.",
        ],
      },
      {
        title: "Schema, types & the data dictionary",
        body: "A data dictionary documents every column: meaning, type, range, source, and whether it is available at prediction time. It is the contract between data producers and model builders.",
        points: [
          "Check that dtypes match meaning (IDs as strings, dates as datetime).",
          "Check that ranges make sense (attendance must be within 0–100).",
          "Label quality: how was the target created, and is it noisy?",
          "Add an 'available at prediction time?' column. It is the best leakage detector there is.",
        ],
      },
      {
        title: "Data quality dimensions",
        body: "Completeness, uniqueness, validity, consistency, accuracy and timeliness. Profile each one before modelling.",
        points: [
          "Completeness: missing values (are they random or meaningful?)",
          "Uniqueness: duplicate rows or IDs",
          "Validity: impossible values (attendance = 150%)",
          "Consistency: 'M', 'Male', 'male ' all mean the same thing",
        ],
      },
      {
        title: "Data leakage",
        body: "Leakage is when information that won't exist at prediction time sneaks into training. The model looks brilliant offline and fails in production. It is the most expensive bug in ML.",
        points: [
          "Target leakage: features derived from the outcome (final_exam_score).",
          "Train/test contamination: fitting scalers or imputers on all data before the split.",
          "Duplicate leakage: the same student in train and test.",
          "Red flag: a single feature with suspiciously high correlation to the target.",
        ],
      },
      {
        title: "Train / validation / test split",
        body: "Hold out a test set you will touch only once, at the end. Use cross-validation on the training data for model choices.",
        points: [
          "Stratify on the target to keep class balance identical.",
          "Fix random_state for reproducibility.",
          "Time-based data needs a time-based split (train on past, test on future).",
          "Remove duplicates before splitting.",
        ],
      },
    ],
    lab: {
      title: "Lab 2 · Profile the data & hunt for traps",
      goal: "Build a data dictionary and quality profile; decide which columns are usable at prediction time.",
      minutes: 25,
      steps: [
        {
          title: "Inspect structure & types",
          instruction: "Look at the shape, dtypes and summary statistics. Write down anything that surprises you.",
          code: `df.info()
df.describe().T.round(1)`,
          expected: "attendance_pct max = 999.0. That's a planted trap!",
        },
        {
          title: "Check the target distribution",
          instruction: "Is the problem balanced? This decides your metric and your split strategy.",
          code: `df["at_risk"].value_counts(normalize=True).rename("share").round(3)`,
          expected: "0 → ~0.70, 1 → ~0.30, moderately imbalanced",
        },
        {
          title: "Generate a data dictionary automatically",
          instruction: "Build a profile table, then add a human 'meaning' and 'available at prediction time?' column in your notes.",
          code: `dictionary = pd.DataFrame({
    "dtype": df.dtypes.astype(str),
    "non_null": df.notna().sum(),
    "missing_pct": (df.isna().mean() * 100).round(1),
    "unique": df.nunique(),
    "example": df.iloc[0],
})
dictionary`,
        },
        {
          title: "Run the quality profile",
          instruction: "Count duplicates, inconsistent labels, impossible values and mixed date formats.",
          code: `print("Exact duplicate rows   :", df.duplicated().sum())
print("Duplicate student_ids  :", df["student_id"].duplicated().sum())
print("Gender labels          :", sorted(df["gender"].unique()))
bad_att = df[(df["attendance_pct"] < 0) | (df["attendance_pct"] > 100)]
print("Impossible attendance  :", len(bad_att), "rows ->", sorted(bad_att["attendance_pct"].tolist()))
print("Dates with '/' format  :", df["enrollment_date"].str.contains("/").sum())`,
          expected: "12 duplicate rows, 8 gender spellings, 6 impossible attendance values, ~120 dates in DD/MM/YYYY format",
        },
        {
          title: "Hunt for leakage",
          instruction: "Rank numeric columns by correlation with the target. Anything suspiciously strong deserves a 'when is this known?' question.",
          code: `corr = df.select_dtypes("number").corr()["at_risk"].drop("at_risk")
print(corr.sort_values(key=abs, ascending=False).round(3).head(6))

# Prove it: the label is literally defined from final_exam_score
print("Label == (final_exam_score < 50):", ((df["final_exam_score"] < 50).astype(int) == df["at_risk"]).mean())`,
          expected: "final_exam_score tops the list (≈ -0.76) and reproduces the label 100%. That's LEAKAGE.",
        },
        {
          title: "Decide the prediction-time feature list",
          instruction: "Record which columns you keep and why. This same list lives in features.py for reuse on Day 2 and Day 3.",
          code: `NUMERIC = ["age", "attendance_pct", "assignments_submitted_pct", "avg_quiz_score", "midterm_score",
           "lms_logins_per_week", "hours_studied_per_week", "late_submissions", "distance_from_campus_km"]
CATEGORICAL = ["program", "study_mode", "has_part_time_job", "scholarship"]
EXCLUDED = {
    "student_id": "identifier - privacy risk, no signal",
    "final_exam_score": "LEAKAGE - only known after the term",
    "gender": "sensitive - keep only for fairness checks",
    "enrollment_date": "low signal for v1",
}
FEATURES = NUMERIC + CATEGORICAL
print(len(FEATURES), "features kept;", len(EXCLUDED), "excluded")`,
        },
      ],
    },
    challenges: [
      {
        title: "Trap hunt race 🏁",
        minutes: 8,
        task: "The dataset hides 7 traps. First team to list all 7 with evidence (a line of code each) wins. Use the Dataset Detective in the Playground for a visual head start.",
        hint: "Think: duplicates, labels, missing, validity, formats, leakage, identifiers.",
        solution: "1) 12 duplicate rows 2) 8 gender spellings 3) missing values in age, midterm, hours, logins 4) 6 impossible attendance values 5) mixed date formats 6) final_exam_score leakage 7) student_id is an identifier and must not be a feature.",
      },
      {
        title: "Missing: random or meaningful?",
        minutes: 5,
        task: "Compare the at-risk rate for rows with and without a midterm_score. Does 'missing' carry information?",
        hint: "df.groupby(df['midterm_score'].isna())['at_risk'].mean()",
        solution: "In this synthetic data missingness is random, so the rates are similar. In real data a missing midterm often means 'didn't sit the exam', which is a strong risk signal. Then add an is_missing indicator feature.",
      },
    ],
    useCases: [
      {
        industry: "E-commerce",
        title: "Product returns prediction",
        scenario: "Orders, product catalogue and customer history live in three systems.",
        apply: "Joining sources creates duplicates and mismatched keys. Profile each table before the join and after it. Row counts should behave as expected.",
        activity: "Name 2 checks you'd run to confirm a join didn't duplicate orders.",
      },
      {
        industry: "Finance",
        title: "Card fraud with delayed labels",
        scenario: "Fraud labels arrive 30–90 days later via chargebacks.",
        apply: "A 'chargeback_flag' column is pure leakage. Labels for recent transactions are incomplete, so exclude the last 90 days from training.",
        activity: "Which recent rows would be mislabelled as 'not fraud' and why?",
      },
      {
        industry: "Manufacturing",
        title: "Sensor data quality",
        scenario: "Temperature sensors drop out and log 0 or 9999.",
        apply: "Sentinel values are invalid data disguised as numbers. Treat 0/9999 as missing, and 'sensor offline' may itself predict failure.",
        activity: "Write a pandas line that converts sentinel values to NaN.",
      },
    ],
    quiz: [
      {
        q: "attendance_pct contains 150 and -5. What's the best first action?",
        options: ["Delete the column", "Treat them as missing and impute inside the pipeline", "Leave them, the model will cope", "Clip to the mean"],
        answer: 1,
        explain: "Impossible values become NaN in cleaning; the imputer, fitted on train only, fills them.",
      },
      {
        q: "Which is the strongest sign of possible leakage?",
        options: ["A feature with 5% missing", "A feature nearly perfectly predicting the target", "Categorical text columns", "Skewed distributions"],
        answer: 1,
        explain: "Too good to be true usually means 'not available at prediction time'.",
      },
      {
        q: "Why stratify the train/test split?",
        options: ["It's faster", "To keep the same class ratio in train and test", "To remove outliers", "To shuffle columns"],
        answer: 1,
        explain: "Stratification keeps ~31% positives in both sets, so metrics are comparable.",
      },
      {
        q: "Duplicates should be removed…",
        options: ["After splitting", "Before splitting", "Only from the test set", "Never"],
        answer: 1,
        explain: "If the same row lands in train and test, test scores are inflated.",
      },
    ],
    pitfalls: [
      "Trusting df.describe() without asking whether the numbers are possible.",
      "Treating IDs as numeric features.",
      "Spotting leakage only after a suspiciously perfect model.",
      "Deduplicating after the split.",
    ],
    trainer: {
      timing: ["7 min: quality dimensions & leakage story", "25 min: Lab 2", "8 min: trap-hunt race + reveal"],
      tips: [
        "Tell the 'too-good model' story: 99% accuracy in the lab, coin-flip in production.",
        "Keep the 7-trap answer sheet hidden until the race ends.",
        "Encourage participants to use the AI Coach to explain pandas errors, then verify.",
      ],
      discussion: ["Where in your organisation's data would leakage most likely hide?", "Who signs off that data may be used for a model?"],
    },
    resources: [
      { label: "pandas: 10 minutes to pandas", url: "https://pandas.pydata.org/docs/user_guide/10min.html" },
      { label: "scikit-learn: Common pitfalls (leakage)", url: "https://scikit-learn.org/stable/common_pitfalls.html" },
      { label: "Google ML Crash Course: Datasets", url: "https://developers.google.com/machine-learning/crash-course" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 3
  {
    id: 3,
    slug: "eda-preparation",
    day: 1,
    title: "Exploratory Data Analysis & Data Preparation",
    short: "EDA & Prep",
    minutes: 50,
    emoji: "📊",
    gradient: "from-lime-400 via-emerald-500 to-teal-500",
    accent: "#10b981",
    tagline: "See the patterns, clean the mess, and build a leak-proof pipeline.",
    outcome: "Explore, clean and transform data while avoiding leakage between training and evaluation.",
    tools: ["pandas", "Matplotlib", "Seaborn", "scikit-learn Pipeline & ColumnTransformer"],
    deliverables: ["EDA notebook", "Data-preparation decisions", "Train/test datasets", "Reusable preprocessing pipeline"],
    concepts: [
      {
        title: "Univariate & bivariate analysis",
        body: "Univariate means one variable at a time (distribution, skew, outliers). Bivariate means a feature against the target, which shows which signals separate at-risk students.",
        points: [
          "Histograms and box plots for numeric features",
          "Count plots and group-wise risk rates for categoricals",
          "Correlation heatmap for linear relationships (and redundancy)",
          "Always plot the target balance first",
        ],
      },
      {
        title: "Missing data strategies",
        body: "Drop, impute, or flag. Learn imputation statistics on the training set only.",
        points: [
          "Median for skewed numeric data, most-frequent for categoricals",
          "Add a missing-indicator when missingness is informative",
          "Drop rows only if few and random",
          "Never compute fill values on the full dataset (leakage)",
        ],
      },
      {
        title: "Outliers: error or signal?",
        body: "Impossible values (attendance 999) are errors, so convert them to missing. Extreme but possible values (3 logins vs 15) may be the signal you need.",
        points: ["Validate against domain ranges", "Prefer robust scalers/medians over deletion", "Document every decision"],
      },
      {
        title: "Encoding & scaling",
        body: "Models need numbers. One-hot encode nominal categories and standardise numeric features for linear models.",
        points: [
          "OneHotEncoder(handle_unknown='ignore') survives unseen categories in production",
          "StandardScaler matters for Logistic Regression, not for trees",
          "Ordinal encoding only when order is real",
        ],
      },
      {
        title: "Pipelines = reproducibility + no leakage",
        body: "A scikit-learn Pipeline bundles cleaning, encoding and model. fit() learns only from training folds; the same object is saved and served on Day 3, so the same preprocessing runs at inference.",
        points: [
          "ColumnTransformer routes numeric vs categorical columns",
          "Row-level cleaning (no statistics) can happen before the split",
          "Anything that learns statistics belongs inside the pipeline",
          "One artefact to save, version and deploy",
        ],
      },
    ],
    lab: {
      title: "Lab 3 · EDA + leak-proof preprocessing pipeline",
      goal: "Visualise the key relationships, clean the data and build a preprocessing pipeline fitted on train only.",
      minutes: 30,
      steps: [
        {
          title: "Plot target balance and a key feature",
          instruction: "Start every EDA with the target. Then overlay a feature by class.",
          code: `import matplotlib.pyplot as plt
import seaborn as sns
sns.set_theme(style="whitegrid", palette="Set2")

fig, axes = plt.subplots(1, 2, figsize=(12, 4))
sns.countplot(data=df, x="at_risk", ax=axes[0]).set_title("Target balance")
sns.histplot(data=df[df["attendance_pct"].between(0, 100)], x="attendance_pct",
             hue="at_risk", bins=30, element="step", ax=axes[1]).set_title("Attendance by risk")
plt.tight_layout()
plt.show()`,
        },
        {
          title: "Bivariate: which signals separate the classes?",
          instruction: "Box plots for numeric features and risk rates for categoricals. Note the 3 strongest signals.",
          code: `fig, axes = plt.subplots(1, 3, figsize=(15, 4))
for ax, col in zip(axes, ["avg_quiz_score", "midterm_score", "late_submissions"]):
    sns.boxplot(data=df, x="at_risk", y=col, ax=ax)
plt.tight_layout()
plt.show()

for col in ["program", "study_mode", "has_part_time_job"]:
    print(df.groupby(col)["at_risk"].mean().round(2).to_dict())`,
          expected: "Quiz and midterm scores are clearly lower for at-risk students; a part-time job raises risk.",
        },
        {
          title: "Correlation heatmap",
          instruction: "Look for redundancy between features and for the leakage column.",
          code: `plt.figure(figsize=(10, 8))
sns.heatmap(df.select_dtypes("number").corr(), annot=True, fmt=".2f", cmap="coolwarm", center=0)
plt.title("Correlation matrix")
plt.show()`,
        },
        {
          title: "Clean: row-level fixes only",
          instruction: "Write a cleaning function that learns no statistics, so it's safe before the split. (The same function is in features.py.)",
          code: `def clean(raw: pd.DataFrame) -> pd.DataFrame:
    out = raw.drop_duplicates().copy()
    out["gender"] = out["gender"].astype("string").str.strip().str.upper().str[0].map({"M": "M", "F": "F"})
    impossible = (out["attendance_pct"] < 0) | (out["attendance_pct"] > 100)
    out.loc[impossible, "attendance_pct"] = np.nan          # imputer will fill later
    out["enrollment_date"] = pd.to_datetime(out["enrollment_date"], format="mixed", dayfirst=True)
    return out

data = clean(df)
print(data.shape, data["gender"].value_counts().to_dict())`,
          expected: "(600, 18) {'F': 323, 'M': 277}",
        },
        {
          title: "Stratified train/test split",
          instruction: "Hold out 20% as the untouchable test set. Same random_state = same split tomorrow.",
          code: `from sklearn.model_selection import train_test_split

TARGET = "at_risk"
X, y = data[FEATURES], data[TARGET]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)
print(X_train.shape, X_test.shape, f"train rate={y_train.mean():.3f} test rate={y_test.mean():.3f}")`,
          expected: "(480, 13) (120, 13), equal at-risk rates in train and test",
        },
        {
          title: "Build the preprocessing pipeline (fit on TRAIN only)",
          instruction: "Impute + scale numerics, impute + one-hot categoricals. Fit on X_train, transform both.",
          code: `from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder

preprocess = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")),
                      ("scale", StandardScaler())]), NUMERIC),
    ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                      ("onehot", OneHotEncoder(handle_unknown="ignore"))]), CATEGORICAL),
])
Xt_train = preprocess.fit_transform(X_train)   # learn medians/means on TRAIN only
Xt_test = preprocess.transform(X_test)         # apply, never re-fit
print(Xt_train.shape, Xt_test.shape)
print(preprocess.get_feature_names_out()[:6])`,
          expected: "(480, 19) (120, 19)",
        },
        {
          title: "See leakage with your own eyes",
          instruction: "Compare the imputation median learned on train vs on all data. Small difference here, but fitting on all data is how test information leaks into training.",
          code: `median_train = X_train["midterm_score"].median()
median_all = X["midterm_score"].median()
print(f"median (train only) = {median_train:.2f} | median (all data) = {median_all:.2f}")
print("Rule: anything that LEARNS a statistic goes inside the pipeline.")`,
        },
      ],
    },
    challenges: [
      {
        title: "Spot the leak in this code",
        minutes: 5,
        task: "scaler = StandardScaler().fit(X); X_train, X_test = train_test_split(scaler.transform(X)). What's wrong and how do you fix it?",
        hint: "Which rows did the scaler see when it learned the mean?",
        solution: "The scaler learned mean and std from the test rows too. Split first, then fit inside a Pipeline on X_train only.",
      },
      {
        title: "Missing-indicator upgrade",
        minutes: 7,
        task: "Change SimpleImputer to add_indicator=True for numerics. How many columns does the transformed matrix have now?",
        hint: "One extra column per numeric feature that had missing values in training.",
        solution: "SimpleImputer(strategy='median', add_indicator=True) adds indicator columns for features with NaN in train (age, attendance, midterm, logins, hours), giving 24 columns.",
      },
    ],
    useCases: [
      {
        industry: "Retail",
        title: "Demand forecasting EDA",
        scenario: "Weekly sales per store and product.",
        apply: "EDA reveals seasonality and holidays; a random split leaks the future, so use a time-based split.",
        activity: "Sketch which plot would reveal weekly seasonality.",
      },
      {
        industry: "HR",
        title: "Employee attrition",
        scenario: "Attrition is 8%, which is heavily imbalanced.",
        apply: "Stratified split, class weights, and one-hot encoding of department. Watch for leakage like 'exit_interview_date'.",
        activity: "Name one leakage column likely in HR data.",
      },
      {
        industry: "Insurance",
        title: "Claim outliers",
        scenario: "A handful of claims are 100× the median.",
        apply: "These are rare but real: keep them, use robust scaling or tree models, and consider a separate large-claim model.",
        activity: "Decide: delete, cap, or keep? Defend your choice.",
      },
    ],
    quiz: [
      {
        q: "Why put SimpleImputer inside the Pipeline rather than calling df.fillna(df.median()) first?",
        options: ["It's shorter", "So medians are learned from training folds only and reused at inference", "fillna is deprecated", "Pipelines are faster"],
        answer: 1,
        explain: "The pipeline learns statistics on train, applies them to test and to production requests.",
      },
      {
        q: "Which encoder is right for 'program' (Engineering, Arts, …)?",
        options: ["Ordinal 1-4", "One-hot", "Label encode the target", "Scale it"],
        answer: 1,
        explain: "Program categories have no order, so one-hot (with handle_unknown='ignore').",
      },
      {
        q: "Does a Random Forest need StandardScaler?",
        options: ["Yes, always", "No, tree splits are scale-invariant", "Only for categoricals", "Only on test data"],
        answer: 1,
        explain: "Trees split on thresholds; scaling matters for distance- or gradient-based models such as Logistic Regression.",
      },
      {
        q: "Which cleaning step is safe BEFORE the split?",
        options: ["Imputing with the column mean", "Standardising", "Fixing 'male' → 'M'", "Target encoding"],
        answer: 2,
        explain: "Row-level fixes learn no statistics from other rows.",
      },
    ],
    pitfalls: [
      "Plotting without removing impossible values first, which squashes the chart.",
      "fit_transform on the test set.",
      "Dropping all rows with any NaN (loses ~20% of data).",
      "Hand-crafted preprocessing that's forgotten at inference time.",
    ],
    trainer: {
      timing: ["8 min: live-coded EDA demo", "30 min: Lab 3", "7 min: spot-the-leak challenge", "5 min: Day 1 recap + exit ticket"],
      tips: [
        "Live-code the first plot. Mistakes on screen are good teaching.",
        "Exit ticket: 'one thing that would have broken your model if you hadn't checked'.",
        "Remind teams to save their notebook; Day 2 starts with a one-cell catch-up anyway.",
      ],
      discussion: ["Which preprocessing decision was hardest and why?", "What should be documented for an auditor?"],
    },
    resources: [
      { label: "scikit-learn: Pipelines & composite estimators", url: "https://scikit-learn.org/stable/modules/compose.html" },
      { label: "Seaborn tutorial", url: "https://seaborn.pydata.org/tutorial.html" },
      { label: "scikit-learn: Imputation", url: "https://scikit-learn.org/stable/modules/impute.html" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 4
  {
    id: 4,
    slug: "model-development",
    day: 2,
    title: "Feature Engineering & Model Development",
    short: "Model Development",
    minutes: 65,
    emoji: "🧠",
    gradient: "from-violet-600 via-purple-500 to-indigo-500",
    accent: "#8b5cf6",
    tagline: "Engineer features, beat the baseline and train candidate models reproducibly.",
    outcome: "Build a reproducible ML training workflow and compare candidate models against a baseline.",
    tools: ["scikit-learn", "joblib", "Jupyter / Colab", "features.py"],
    deliverables: ["Feature set", "Trained baseline + candidate models", "Experiment comparison table", "Saved model artefact"],
    concepts: [
      {
        title: "Domain-informed feature engineering",
        body: "Good features encode what an expert already knows. An advisor looks at overall academic standing and engagement, not raw columns.",
        points: [
          "academic_avg = mean(quiz, midterm)",
          "engagement_score = mean(attendance, assignments submitted)",
          "late_per_login = late submissions relative to LMS activity",
          "Put feature code in a shared module (features.py) so training and serving use the same code",
        ],
      },
      {
        title: "Baselines first",
        body: "A baseline sets the bar. If your fancy model can't beat a dummy or a simple rule, it's not worth deploying.",
        points: ["DummyClassifier(most_frequent): the floor", "Rule baseline: midterm < 50", "Logistic Regression: the strong, simple baseline"],
      },
      {
        title: "Algorithm selection",
        body: "Classification predicts a class or probability; regression predicts a number. Start simple, add complexity only if it pays.",
        points: [
          "Logistic Regression: fast, interpretable coefficients, needs scaling",
          "Decision Tree: human-readable rules, overfits easily",
          "Random Forest: many trees averaged, strong default, less interpretable",
          "class_weight='balanced' compensates for imbalance",
        ],
      },
      {
        title: "Cross-validation & hyperparameters",
        body: "K-fold CV estimates performance on unseen data using only the training set. Tune hyperparameters with GridSearchCV and leave the test set alone.",
        points: [
          "StratifiedKFold(5, shuffle=True, random_state=42)",
          "Hyperparameters (C, max_depth) are set by you; parameters are learned",
          "Compare mean and spread across folds",
          "Pipeline + CV = preprocessing refitted inside each fold (no leakage)",
        ],
      },
      {
        title: "Reproducible experiments & artefacts",
        body: "Every run should be repeatable: fixed seeds, logged parameters and metrics, versioned artefacts with metadata.",
        points: [
          "Log: model, params, features, CV metrics, timestamp",
          "Save the whole pipeline with joblib plus a JSON metadata file",
          "Record library versions (sklearn) to avoid load errors later",
          "MLflow automates this, so treat it as the next step after the workshop",
        ],
      },
    ],
    lab: {
      title: "Lab 4 · Train, compare & save candidate models",
      goal: "Beat the baseline with at least two models in reproducible pipelines, then save the best one.",
      minutes: 40,
      steps: [
        {
          title: "Catch-up cell: reproduce Day 1 in one cell",
          instruction: "Open day2_train_evaluate.ipynb. This cell rebuilds the cleaned data and the identical split from features.py, so anyone who missed Day 1 starts level.",
          code: `import warnings; warnings.filterwarnings("ignore")
import json, datetime
import numpy as np, pandas as pd, joblib, sklearn
import matplotlib.pyplot as plt, seaborn as sns
from pathlib import Path
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_validate, GridSearchCV
from features import clean, add_features, NUMERIC, CATEGORICAL, FEATURES, ENGINEERED, TARGET

sns.set_theme(style="whitegrid", palette="Set2")
data = clean(pd.read_csv("data/student_performance.csv"))
X, y = data[FEATURES], data[TARGET]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
print(X_train.shape, X_test.shape)`,
          expected: "(480, 13) (120, 13), identical to Day 1",
        },
        {
          title: "Engineer domain features",
          instruction: "Try add_features() from features.py on a few rows. These are row-wise and NaN-safe, so they behave identically for 1 API request or 10,000 rows.",
          code: `add_features(X_train.head(3))[ENGINEERED + ["avg_quiz_score", "midterm_score"]].round(2)`,
        },
        {
          title: "A pipeline factory",
          instruction: "One function builds feature engineering, preprocessing and the model, so every candidate is compared fairly.",
          code: `from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder, FunctionTransformer

def make_pipeline(model, engineered=True):
    num_cols = NUMERIC + (ENGINEERED if engineered else [])
    preprocess = ColumnTransformer([
        ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), num_cols),
        ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                          ("onehot", OneHotEncoder(handle_unknown="ignore"))]), CATEGORICAL),
    ])
    steps = [("features", FunctionTransformer(add_features))] if engineered else []
    return Pipeline(steps + [("preprocess", preprocess), ("model", model)])`,
          tip: "add_features is imported from features.py, not defined in the notebook. That's what lets the API load this pipeline on Day 3.",
        },
        {
          title: "Train the baseline + 4 candidates with 5-fold CV",
          instruction: "Run cross-validation on TRAIN only and build the experiment comparison table.",
          code: `from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
candidates = {
    "dummy (baseline)": make_pipeline(DummyClassifier(strategy="most_frequent"), engineered=False),
    "logreg (base feats)": make_pipeline(LogisticRegression(max_iter=1000, class_weight="balanced"), engineered=False),
    "logreg (+engineered)": make_pipeline(LogisticRegression(max_iter=1000, class_weight="balanced")),
    "decision tree": make_pipeline(DecisionTreeClassifier(max_depth=4, class_weight="balanced", random_state=42)),
    "random forest": make_pipeline(RandomForestClassifier(n_estimators=300, min_samples_leaf=3,
                                   class_weight="balanced", random_state=42, n_jobs=-1)),
}
METRICS = ["accuracy", "precision", "recall", "f1", "roc_auc"]
rows = []
for name, pipe in candidates.items():
    s = cross_validate(pipe, X_train, y_train, cv=cv, scoring=METRICS)
    rows.append({"model": name, **{m: round(s[f"test_{m}"].mean(), 3) for m in METRICS},
                 "auc_std": round(s["test_roc_auc"].std(), 3)})
results = pd.DataFrame(rows).set_index("model").sort_values("roc_auc", ascending=False)
results`,
          expected: "Logistic Regression ≈ 0.91 ROC-AUC crushes the dummy (0.50) and ties Random Forest. Engineered features add nothing measurable, which is an honest result worth discussing.",
        },
        {
          title: "Visualise the comparison",
          instruction: "A chart makes the experiment table easy to present.",
          code: `results[["precision", "recall", "f1", "roc_auc"]].plot.barh(figsize=(10, 5), colormap="Set2")
plt.title("Cross-validated performance (train folds)")
plt.xlim(0, 1)
plt.show()`,
        },
        {
          title: "Tune hyperparameters with GridSearchCV",
          instruction: "Tune the two best families. Pick the winner by CV ROC-AUC, still without touching the test set.",
          code: `grid_lr = GridSearchCV(candidates["logreg (+engineered)"], {"model__C": [0.01, 0.1, 1, 10]},
                       cv=cv, scoring="roc_auc").fit(X_train, y_train)
grid_rf = GridSearchCV(candidates["random forest"],
                       {"model__max_depth": [None, 6, 10], "model__min_samples_leaf": [1, 3, 5]},
                       cv=cv, scoring="roc_auc", n_jobs=-1).fit(X_train, y_train)
for name, g in [("logreg", grid_lr), ("forest", grid_rf)]:
    print(f"{name:7s} best CV ROC-AUC={g.best_score_:.3f}  params={g.best_params_}")

best_name, best = max([("logreg", grid_lr), ("forest", grid_rf)], key=lambda t: t[1].best_score_)
model = best.best_estimator_   # already refit on all of X_train
print("Winner:", best_name)`,
        },
        {
          title: "Log the experiment & save the artefact",
          instruction: "Save the full pipeline plus metadata (version, features, categories, metrics). The categories let the API reject unknown values.",
          code: `Path("models").mkdir(exist_ok=True)
joblib.dump(model, "models/student_risk_v1.joblib")
meta = {
    "version": "v1",
    "trained_at": datetime.datetime.now().isoformat(timespec="seconds"),
    "algorithm": best_name,
    "params": {k: str(v) for k, v in best.best_params_.items()},
    "cv_roc_auc": round(best.best_score_, 4),
    "features": FEATURES,
    "categories": {c: sorted(X_train[c].dropna().unique().tolist()) for c in CATEGORICAL},
    "threshold": 0.5,
    "sklearn_version": sklearn.__version__,
}
Path("models/student_risk_v1.json").write_text(json.dumps(meta, indent=2))
results.assign(run_at=meta["trained_at"]).to_csv("models/experiments.csv")
print(json.dumps(meta, indent=2)[:400])`,
          expected: "models/student_risk_v1.joblib + .json + experiments.csv created",
        },
      ],
    },
    challenges: [
      {
        title: "Beat-the-baseline leaderboard 🏆",
        minutes: 10,
        task: "Each team adds ONE new engineered feature or model (e.g. GradientBoostingClassifier) and reports CV ROC-AUC. Highest score without touching the test set wins.",
        hint: "Add the feature to features.add_features AND to ENGINEERED, or swap the model inside make_pipeline().",
        solution: "Typical results are 0.90–0.92 AUC. Discuss: was the gain bigger than auc_std? If not, it's noise. Prefer the simpler model.",
      },
      {
        title: "Overfitting detector",
        minutes: 5,
        task: "Train a DecisionTreeClassifier with max_depth=None. Compare its training-set ROC-AUC with its CV ROC-AUC.",
        hint: "cross_validate(..., return_train_score=True)",
        solution: "Train AUC = 1.00, CV AUC ≈ 0.73: a classic overfit. Limiting depth or using a forest closes the gap.",
      },
    ],
    useCases: [
      {
        industry: "Subscription business",
        title: "RFM churn features",
        scenario: "Raw event logs: logins, purchases, support tickets.",
        apply: "Recency, Frequency and Monetary aggregates over 30/60/90-day windows usually beat raw columns.",
        activity: "Design 3 RFM features for an LMS like ours.",
      },
      {
        industry: "Industry 4.0",
        title: "Predictive maintenance",
        scenario: "Vibration sensors sampled every second.",
        apply: "Rolling mean, max and trend features over windows; time-based CV to avoid peeking into the future.",
        activity: "Why is a random KFold dangerous here?",
      },
      {
        industry: "Real estate",
        title: "Classification vs regression",
        scenario: "Predict house price vs 'will sell within 30 days'.",
        apply: "Same features, different target type → different algorithms (Regressor vs Classifier) and metrics (MAE vs ROC-AUC).",
        activity: "Reframe our project as regression. What's the target and metric?",
      },
    ],
    quiz: [
      {
        q: "Why save the whole Pipeline instead of just the model?",
        options: ["Smaller file", "So inference applies the exact same preprocessing", "joblib requires it", "It trains faster"],
        answer: 1,
        explain: "Imputer medians, scaler means and encoder categories travel with the model. Without them you get training/serving skew.",
      },
      {
        q: "Engineered features didn't improve CV ROC-AUC. What should you do?",
        options: ["Keep them anyway", "Report it honestly and prefer the simpler feature set", "Tune until they help", "Evaluate on the test set to check"],
        answer: 1,
        explain: "Measured evidence beats intuition. Simpler is cheaper to maintain.",
      },
      {
        q: "What does class_weight='balanced' do?",
        options: ["Removes the majority class", "Weights errors on the rare class more heavily", "Duplicates the test set", "Balances features"],
        answer: 1,
        explain: "It increases the cost of missing at-risk students during training.",
      },
      {
        q: "Hyperparameter tuning should use…",
        options: ["The test set", "Cross-validation on the training set", "The full dataset", "The new-semester batch"],
        answer: 1,
        explain: "The test set is reserved for one final, unbiased estimate.",
      },
    ],
    pitfalls: [
      "Defining helper functions inside the notebook, which the API then can't unpickle.",
      "Peeking at the test set while tuning.",
      "Comparing models with different preprocessing.",
      "Celebrating a +0.003 AUC gain that's smaller than fold variance.",
    ],
    trainer: {
      timing: ["5 min: Day 1 lightning quiz (warm-up)", "10 min: algorithms, baseline, CV", "40 min: Lab 4", "10 min: leaderboard challenge", "5 min: share winners"],
      tips: [
        "Put the leaderboard on a whiteboard or shared sheet. Competition energises the longest lab.",
        "Highlight that Logistic Regression wins here, which is a great 'simple first' moment.",
        "Walk the room for the 'cannot import features' error: notebooks must run from the kit root.",
      ],
      discussion: ["When would you accept a less accurate but more interpretable model?", "What would you log so a colleague can reproduce your run in 6 months?"],
    },
    resources: [
      { label: "scikit-learn: Cross-validation", url: "https://scikit-learn.org/stable/modules/cross_validation.html" },
      { label: "scikit-learn: Grid search", url: "https://scikit-learn.org/stable/modules/grid_search.html" },
      { label: "scikit-learn: Model persistence", url: "https://scikit-learn.org/stable/model_persistence.html" },
      { label: "MLflow Tracking", url: "https://mlflow.org/docs/latest/index.html" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 5
  {
    id: 5,
    slug: "evaluation-responsible-ai",
    day: 2,
    title: "Model Evaluation, Interpretation & Responsible AI",
    short: "Evaluation & RAI",
    minutes: 50,
    emoji: "⚖️",
    gradient: "from-sky-500 via-blue-500 to-indigo-600",
    accent: "#3b82f6",
    tagline: "Pick the threshold, read the errors, check fairness, then decide go or no-go.",
    outcome: "Evaluate models with appropriate metrics, interpret errors and document risks before release.",
    tools: ["scikit-learn metrics", "Matplotlib", "pandas", "Permutation importance", "Threshold Lab"],
    deliverables: ["Evaluation report", "Confusion matrix", "Error analysis", "Model-selection rationale", "Model card"],
    concepts: [
      {
        title: "Confusion matrix & core metrics",
        body: "Every prediction is TP, FP, TN or FN. All the metrics are different ways of summarising those four counts.",
        points: [
          "Precision = TP / (TP + FP): of those flagged, how many were truly at risk?",
          "Recall = TP / (TP + FN): of the truly at-risk, how many did we catch?",
          "F1 = harmonic mean of precision and recall",
          "ROC-AUC = ranking quality across all thresholds (0.5 = random)",
        ],
      },
      {
        title: "Threshold selection",
        body: "predict() silently uses 0.5. The right threshold depends on the cost of errors and on advisor capacity. Choose it on validation data (out-of-fold predictions), then confirm on test.",
        points: [
          "Lower threshold: more recall, less precision",
          "Pick it with a rule, e.g. 'highest threshold with recall ≥ 0.80'",
          "Choosing a threshold on the test set is leakage too",
          "Store the threshold with the model metadata",
        ],
      },
      {
        title: "Over- and underfitting",
        body: "Overfitting means great on training, poor on new data. Underfitting means poor everywhere. Compare train vs CV scores.",
        points: ["Big train/CV gap: regularise, simplify, get more data", "Both low: richer features or a more flexible model"],
      },
      {
        title: "Error analysis & explainability",
        body: "Look at real mistakes. Which students did we miss and why? Permutation importance shows which inputs the model actually relies on.",
        points: [
          "Compare feature means for FN vs TP",
          "Permutation importance works on the whole pipeline with raw columns",
          "SHAP gives per-student explanations (optional)",
          "Explanations must make sense to an advisor",
        ],
      },
      {
        title: "Fairness, robustness & model cards",
        body: "Check that performance holds across groups (gender, study mode). Document intended use, limits and results in a model card before release.",
        points: [
          "Compare recall and flag-rate by group; set a maximum acceptable gap",
          "Sensitive attributes can be excluded from features yet still used for auditing",
          "Proxies (e.g. part-time job ↔ study mode) can reintroduce bias",
          "Model card = transparency contract for users and auditors",
        ],
      },
    ],
    lab: {
      title: "Lab 5 · Evaluate, explain, audit & decide",
      goal: "Choose a threshold on validation data, evaluate once on test, analyse errors and fairness, write the model card.",
      minutes: 32,
      steps: [
        {
          title: "Choose the threshold on out-of-fold predictions",
          instruction: "Use cross_val_predict on the TRAIN set to see the precision/recall trade-off, and pick the highest threshold that keeps recall ≥ 0.80.",
          code: `from sklearn.model_selection import cross_val_predict
from sklearn.metrics import precision_score, recall_score, f1_score

oof = cross_val_predict(model, X_train, y_train, cv=cv, method="predict_proba")[:, 1]
table = pd.DataFrame([{
    "threshold": round(t, 2),
    "precision": round(precision_score(y_train, (oof >= t).astype(int), zero_division=0), 3),
    "recall": round(recall_score(y_train, (oof >= t).astype(int)), 3),
    "flagged_pct": round((oof >= t).mean() * 100, 1),
} for t in np.arange(0.2, 0.81, 0.05)])
ok = table[table["recall"] >= 0.80]
THRESHOLD = float(ok["threshold"].max()) if len(ok) else 0.5
print("Chosen threshold:", THRESHOLD)
table`,
          expected: "Chosen threshold: 0.5 (recall ≈ 0.82, precision ≈ 0.65 on out-of-fold data)",
          tip: "Try it interactively in Playground → Threshold Lab with a cost-per-error slider.",
        },
        {
          title: "Final test-set evaluation (once!)",
          instruction: "Now, and only now, score the held-out test set.",
          code: `from sklearn.metrics import classification_report, ConfusionMatrixDisplay, RocCurveDisplay, roc_auc_score

proba = model.predict_proba(X_test)[:, 1]
pred = (proba >= THRESHOLD).astype(int)
print(classification_report(y_test, pred, target_names=["not at risk", "at risk"]))
print("ROC-AUC:", round(roc_auc_score(y_test, proba), 3))

fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
ConfusionMatrixDisplay.from_predictions(y_test, pred, display_labels=["not at risk", "at risk"],
                                        cmap="Purples", ax=axes[0])
RocCurveDisplay.from_predictions(y_test, proba, ax=axes[1])
plt.tight_layout()
plt.show()`,
          expected: "At-risk recall ≈ 0.81, precision ≈ 0.69, ROC-AUC ≈ 0.93",
        },
        {
          title: "Error analysis: who did we miss?",
          instruction: "Inspect false negatives and false positives. What do the missed students have in common?",
          code: `view = X_test.copy()
view["actual"], view["proba"], view["pred"] = y_test.values, proba.round(2), pred
fn = view[(view["actual"] == 1) & (view["pred"] == 0)]
fp = view[(view["actual"] == 0) & (view["pred"] == 1)]
print(f"False negatives: {len(fn)} | False positives: {len(fp)}")

# Mean profile of each outcome cell
view["cell"] = np.select([(view.actual == 1) & (view.pred == 1), (view.actual == 1) & (view.pred == 0),
                          (view.actual == 0) & (view.pred == 1)], ["TP", "FN", "FP"], "TN")
view.groupby("cell")[["avg_quiz_score", "midterm_score", "attendance_pct", "late_submissions"]].mean().round(1)`,
          expected: "FNs look 'average' on paper: decent quiz scores but still failed. This is a limitation to document.",
        },
        {
          title: "What does the model rely on?",
          instruction: "Permutation importance shuffles one raw column at a time and measures the AUC drop.",
          code: `from sklearn.inspection import permutation_importance

r = permutation_importance(model, X_test, y_test, scoring="roc_auc", n_repeats=10, random_state=42)
importance = pd.Series(r.importances_mean, index=X_test.columns).sort_values()
importance.plot.barh(figsize=(8, 5), color=sns.color_palette("viridis", len(importance)))
plt.title("Permutation importance (drop in ROC-AUC)")
plt.show()`,
          expected: "avg_quiz_score and midterm_score dominate, which makes sense to an advisor.",
        },
        {
          title: "Fairness: subgroup performance",
          instruction: "gender is NOT a model feature but we keep it for auditing. Compare recall, precision and flag rate across groups.",
          code: `def subgroup_report(groups):
    out = {}
    for g in groups.dropna().unique():
        m = (groups == g).values
        out[g] = {"n": int(m.sum()),
                  "recall": round(recall_score(y_test[m], pred[m]), 3),
                  "precision": round(precision_score(y_test[m], pred[m], zero_division=0), 3),
                  "flag_rate": round(pred[m].mean(), 3)}
    return pd.DataFrame(out).T

by_gender = subgroup_report(data.loc[X_test.index, "gender"])
by_mode = subgroup_report(X_test["study_mode"])
recall_gap = by_gender["recall"].max() - by_gender["recall"].min()
print(by_gender, "\\n")
print(by_mode)
print(f"\\nRecall gap (gender): {recall_gap:.3f}")`,
          expected: "Recall gap ≈ 0.01, inside a 0.10 tolerance. But n is small (≈60 per group): note it as a limitation.",
        },
        {
          title: "Acceptance criteria → go / no-go",
          instruction: "Compare against the criteria from your problem brief. Update the metadata with the chosen threshold.",
          code: `criteria = {
    "recall >= 0.80": recall_score(y_test, pred) >= 0.80,
    "precision >= 0.55": precision_score(y_test, pred) >= 0.55,
    "roc_auc >= 0.80": roc_auc_score(y_test, proba) >= 0.80,
    "gender recall gap <= 0.10": recall_gap <= 0.10,
}
for name, passed in criteria.items():
    print(("✅ PASS " if passed else "❌ FAIL ") + name)
print("DECISION:", "GO to deployment" if all(criteria.values()) else "NO-GO - iterate")

meta = json.loads(Path("models/student_risk_v1.json").read_text())
meta.update({"threshold": THRESHOLD,
             "test_metrics": {"recall": round(recall_score(y_test, pred), 3),
                              "precision": round(precision_score(y_test, pred), 3),
                              "roc_auc": round(roc_auc_score(y_test, proba), 3)}})
Path("models/student_risk_v1.json").write_text(json.dumps(meta, indent=2))`,
          expected: "4 × PASS → DECISION: GO. Recall only just clears 0.80, so write that in the model card!",
        },
        {
          title: "Generate the model card",
          instruction: "Auto-fill the numbers, then hand-write intended use, limitations and ethics using templates/model_card.md.",
          code: `card = f"""# Model card - student_risk_v1
- Algorithm: {meta['algorithm']} | threshold {THRESHOLD} | trained {meta['trained_at']}
- Intended use: early-warning signal for advisors (human in the loop). NOT for grading or admissions.
- Test metrics: recall {meta['test_metrics']['recall']}, precision {meta['test_metrics']['precision']}, ROC-AUC {meta['test_metrics']['roc_auc']}
- Gender recall gap: {recall_gap:.3f} (n={len(y_test)} test students - small sample)
- Excluded features: student_id, final_exam_score (leakage), gender (audit only)
- Known limitations: misses students with average quiz scores who still fail; synthetic training data.
"""
Path("models/MODEL_CARD.md").write_text(card)
print(card)`,
        },
      ],
    },
    challenges: [
      {
        title: "Go / No-go debate 🎤",
        minutes: 10,
        task: "Half the room argues GO, half argues NO-GO for deploying v1 to 5,000 real students. Use your evaluation evidence only.",
        hint: "Think: small test sample, synthetic data, fairness confidence intervals, advisor capacity, how students are told.",
        solution: "A strong answer is 'GO for a supervised pilot': advisors review every flag, track outcomes, and gate full rollout on live recall plus a subgroup audit after one term.",
      },
      {
        title: "Capacity-constrained threshold",
        minutes: 6,
        task: "Advisors can only contact 25% of students. Which threshold do you pick, and what recall do you get?",
        hint: "Use the flagged_pct column in the threshold table.",
        solution: "Choose the lowest threshold with flagged_pct ≤ 25, which is 0.75 (≈ 22% flagged). Recall drops to ≈ 0.60. That's a business trade-off to escalate, not to hide.",
      },
    ],
    useCases: [
      {
        industry: "Healthcare",
        title: "Cancer screening",
        scenario: "A missed tumour is catastrophic; a false alarm means a follow-up scan.",
        apply: "Optimise recall (sensitivity) at a very low threshold and accept low precision; humans review every positive.",
        activity: "Which metric would you put in the contract with the hospital?",
      },
      {
        industry: "Email",
        title: "Spam filtering",
        scenario: "Losing a real email to the spam folder is worse than seeing some spam.",
        apply: "Optimise precision for the spam class with a high threshold.",
        activity: "Explain why the same model gets the opposite threshold to screening.",
      },
      {
        industry: "Recruiting",
        title: "Resume screening bias",
        scenario: "A widely reported resume-screening model learned to penalise words correlated with one gender.",
        apply: "Removing the sensitive column isn't enough because proxies leak it. Audit by subgroup, test counterfactuals, and keep humans in charge.",
        activity: "Name 2 possible proxies for a sensitive attribute in our student data.",
      },
    ],
    quiz: [
      {
        q: "Recall for at-risk students answers…",
        options: ["Of flagged students, how many were at risk?", "Of truly at-risk students, how many did we flag?", "How many predictions were correct?", "How well probabilities are ranked"],
        answer: 1,
        explain: "Recall = TP/(TP+FN), the share of at-risk students we caught.",
      },
      {
        q: "Where should you choose the decision threshold?",
        options: ["On the test set", "On validation / out-of-fold predictions", "Always 0.5", "On production data"],
        answer: 1,
        explain: "Tuning on test makes the final estimate optimistic.",
      },
      {
        q: "ROC-AUC = 0.5 means…",
        options: ["Perfect model", "Random ranking", "50% accuracy", "Half the features matter"],
        answer: 1,
        explain: "AUC is the probability that a random positive ranks above a random negative.",
      },
      {
        q: "gender is excluded from features. Can the model still be unfair by gender?",
        options: ["No, impossible", "Yes, through proxy features", "Only with Random Forest", "Only if accuracy is low"],
        answer: 1,
        explain: "Correlated features can encode group membership, which is why we audit with the sensitive column.",
      },
      {
        q: "A model card is mainly for…",
        options: ["Speeding up inference", "Documenting intended use, performance, limits and risks", "Storing weights", "Hyperparameter search"],
        answer: 1,
        explain: "It's a transparency document for users, auditors and future maintainers.",
      },
    ],
    pitfalls: [
      "Reporting accuracy only.",
      "Evaluating on the test set many times.",
      "Treating small-sample subgroup metrics as precise.",
      "Shipping without written limitations.",
    ],
    trainer: {
      timing: ["8 min: metrics with the Threshold Lab on screen", "32 min: Lab 5", "10 min: go/no-go debate"],
      tips: [
        "Use Playground → Threshold Lab live: drag the slider and let the room shout precision vs recall.",
        "Ask each team for one sentence of model-selection rationale.",
        "The debate is the Day 2 highlight. Keep it evidence-based and time-boxed.",
      ],
      discussion: ["Who should decide the threshold: data scientists, advisors, or the dean?", "How would you explain a flag to a student?"],
    },
    resources: [
      { label: "scikit-learn: Model evaluation", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
      { label: "scikit-learn: Permutation importance", url: "https://scikit-learn.org/stable/modules/permutation_importance.html" },
      { label: "Model Cards for Model Reporting (Mitchell et al.)", url: "https://arxiv.org/abs/1810.03993" },
      { label: "SHAP documentation", url: "https://shap.readthedocs.io/" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 6
  {
    id: 6,
    slug: "deployment",
    day: 3,
    title: "Model Deployment & Integration",
    short: "Deployment",
    minutes: 45,
    emoji: "🚀",
    gradient: "from-cyan-400 via-sky-500 to-blue-600",
    accent: "#06b6d4",
    tagline: "Put the pipeline behind a validated, logged, tested API.",
    outcome: "Package a trained model behind a basic API and validate inference behaviour.",
    tools: ["FastAPI", "Uvicorn", "Pydantic", "joblib", "curl / Postman", "pytest", "Request Builder"],
    deliverables: ["Serialized pipeline", "Working prediction API", "Sample request/response", "API test notes"],
    concepts: [
      {
        title: "Deployment patterns",
        body: "Choose the pattern from when the prediction is needed, not from what's fashionable.",
        points: [
          "Batch: score everyone nightly and write to a table. Simple and cheap (a great fit for student risk!)",
          "Online API: real-time request/response for interactive apps",
          "Embedded / edge: model ships inside the app or device",
          "Streaming: score events as they flow (fraud)",
        ],
      },
      {
        title: "Serialization & inference consistency",
        body: "The joblib file contains preprocessing plus model. Any custom function it references (add_features) must be importable at load time, which is why it lives in features.py.",
        points: [
          "Same column names and order as training",
          "Pin library versions (sklearn) between training and serving",
          "Never re-implement preprocessing by hand in the API",
          "Test: API output == offline pipeline output",
        ],
      },
      {
        title: "Request/response schemas & validation",
        body: "Pydantic turns your data dictionary into an enforced contract. Bad input gets a clear 422 before it reaches the model.",
        points: [
          "Types and ranges: attendance 0–100",
          "Literal enums for categories; validator against trained categories",
          "extra='forbid' rejects leakage fields like final_exam_score",
          "Optional fields for values unknown early in term",
        ],
      },
      {
        title: "Errors, versioning & environment",
        body: "Return safe error messages, log details server-side, expose model version, and make rollback a config change.",
        points: [
          "/health shows version and threshold",
          "MODEL_VERSION env var for rollback without redeploying code",
          "requirements.txt / virtualenv / Docker for reproducible environments",
          "Structured JSON logs feed monitoring",
        ],
      },
      {
        title: "Security & privacy",
        body: "A prediction API processes personal data. Treat it like any production service.",
        points: [
          "Authenticate callers (API keys / OAuth) before production",
          "Don't log more personal data than needed; no names or IDs in inputs",
          "Rate-limit and size-limit batch endpoints",
          "HTTPS only; secrets in env vars, never in git",
        ],
      },
    ],
    lab: {
      title: "Lab 6 · Serve the model with FastAPI",
      goal: "Run the API, send valid and invalid requests, and prove training/serving consistency with tests.",
      minutes: 30,
      steps: [
        {
          title: "Read the API code",
          instruction: "Open api/main.py. Find: (1) model loading, (2) the Pydantic schema, (3) the category validator, (4) logging, (5) the /predict endpoint.",
          file: "api/main.py",
          lang: "python",
        },
        {
          title: "Start the server",
          instruction: "From the starter-kit ROOT (so 'features' is importable), start Uvicorn, then open the auto-generated docs.",
          lang: "bash",
          code: `uvicorn api.main:app --reload --port 8000
# then open http://localhost:8000/docs`,
          expected: "Uvicorn running on http://127.0.0.1:8000",
        },
        {
          title: "Health check",
          instruction: "Confirm the model version and threshold being served.",
          lang: "bash",
          code: `curl http://localhost:8000/health`,
          expected: '{"status":"ok","model_version":"v1","threshold":0.5, ...}',
        },
        {
          title: "Send a valid prediction request",
          instruction: "Use the sample payload. Read the probability and risk band.",
          lang: "bash",
          code: `curl -s -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d @api/sample_valid.json`,
          expected: '{"request_id":"…","at_risk":true,"risk_probability":0.9…,"risk_band":"high","threshold":0.5,"model_version":"v1"}',
        },
        {
          title: "Send an INVALID request",
          instruction: "Wrong type, out-of-range values and unknown categories should all be rejected with a 422 and readable messages.",
          lang: "bash",
          code: `curl -s -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d @api/sample_invalid.json`,
          expected: "HTTP 422 with one error per bad field (age, attendance_pct, lms_logins_per_week, study_mode, …)",
        },
        {
          title: "Try the leakage field",
          instruction: "Attempt to sneak final_exam_score into a request. extra='forbid' blocks it.",
          lang: "bash",
          code: `curl -s -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d '{"age":20,"attendance_pct":62.5,"assignments_submitted_pct":58,"avg_quiz_score":48.5,"lms_logins_per_week":2,"late_submissions":4,"distance_from_campus_km":18.2,"program":"Engineering","study_mode":"Full-time","has_part_time_job":"Yes","scholarship":"No","final_exam_score":35}'`,
          expected: '422 → "Extra inputs are not permitted"',
        },
        {
          title: "Run the deployment tests",
          instruction: "Seven tests: health, valid, invalid, leakage, optional field, unknown category, and offline == online consistency.",
          lang: "bash",
          code: `python -m pytest -q api/test_api.py`,
          expected: "7 passed",
        },
        {
          title: "Read the test file",
          instruction: "Note test_api_matches_offline_model, the training/serving skew test every deployment should have.",
          file: "api/test_api.py",
          lang: "python",
        },
      ],
    },
    challenges: [
      {
        title: "Break my API 🔨",
        minutes: 10,
        task: "Pair up. Each person has 5 minutes to craft requests that crash or fool the other's API (500 error or nonsense prediction). Then patch one weakness.",
        hint: "Try empty batch lists, huge numbers, strings in numeric fields, unknown programs, 10,000-item batches.",
        solution: "Pydantic blocks most of it with 422s. Batch size is capped at 500. Remaining ideas: auth, rate limiting, request-size limits, and a 'midterm missing' warning flag in the response.",
      },
      {
        title: "Batch scoring script",
        minutes: 8,
        task: "Write batch_score.py that loads the model, scores data/new_semester_batch.csv and writes predictions.csv with probability and flag, which is the batch deployment pattern.",
        hint: "joblib.load + clean() + predict_proba(df[FEATURES]); think about the unseen 'Data Science' program.",
        solution: "OneHotEncoder(handle_unknown='ignore') lets the pipeline score unknown programs, but the API validator rejects them. Decide consciously which behaviour you want in each channel and log the unknowns.",
      },
    ],
    useCases: [
      {
        industry: "Banking",
        title: "Nightly batch credit-limit review",
        scenario: "Millions of accounts, decisions needed by 8 a.m.",
        apply: "Batch job reads the warehouse, scores, writes results; no API latency concerns. Versioned outputs aid audit.",
        activity: "Would student risk work better as batch or API? Justify it.",
      },
      {
        industry: "Payments",
        title: "Real-time fraud API",
        scenario: "Each card swipe needs a decision in < 100 ms.",
        apply: "Online API with strict schemas, timeouts, a rules fallback if the model fails, and shadow deployments for new versions.",
        activity: "Design a fallback for when the model endpoint is down.",
      },
      {
        industry: "Mobile",
        title: "On-device next-word prediction",
        scenario: "Keyboard suggestions must work offline and keep text private.",
        apply: "Embedded model (quantised), updated with app releases; privacy by design.",
        activity: "List one benefit and one drawback of embedding vs API.",
      },
    ],
    quiz: [
      {
        q: "Why must add_features live in features.py and not in the notebook?",
        options: ["Style preference", "joblib stores a reference to the function; the API must be able to import it", "Notebooks are slow", "FastAPI requires it"],
        answer: 1,
        explain: "Pickle stores 'module.function'. __main__.add_features doesn't exist inside the API process.",
      },
      {
        q: "A request with attendance_pct = 150 should return…",
        options: ["200 with a prediction", "422 validation error", "500 server error", "A silently clipped value"],
        answer: 1,
        explain: "Validation errors are the client's fault, so 422 with an explicit message.",
      },
      {
        q: "Best deployment pattern for weekly student-risk lists for advisors?",
        options: ["Online API", "Batch scoring", "Edge device", "Streaming"],
        answer: 1,
        explain: "Advisors need a list each week, not millisecond responses. The API is still useful for the advisor app.",
      },
      {
        q: "How do you roll back to the previous model in this design?",
        options: ["Retrain", "Restart with MODEL_VERSION=v1", "Delete logs", "Edit main.py"],
        answer: 1,
        explain: "Versioned artefacts + config switch = minutes, not days.",
      },
    ],
    pitfalls: [
      "Running uvicorn from inside the api/ folder (features import fails).",
      "Re-implementing scaling in the API by hand.",
      "Returning stack traces to clients.",
      "Logging full personal records.",
    ],
    trainer: {
      timing: ["5 min: deployment patterns", "30 min: Lab 6", "10 min: Break-my-API pairs"],
      tips: [
        "Pre-train a fallback model in the kit for anyone whose Day 2 notebook failed. They just run the Day 2 notebook top to bottom (≈1 min).",
        "Colab users: run the API with TestClient inside the notebook (shown in Day 3 notebook) instead of uvicorn.",
        "Show /docs (Swagger). Non-coders love it.",
      ],
      discussion: ["What would change to serve 1 million predictions per day?", "Who is on call when the API fails?"],
    },
    resources: [
      { label: "FastAPI tutorial", url: "https://fastapi.tiangolo.com/tutorial/" },
      { label: "Pydantic validators", url: "https://docs.pydantic.dev/latest/concepts/validators/" },
      { label: "FastAPI testing", url: "https://fastapi.tiangolo.com/tutorial/testing/" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 7
  {
    id: 7,
    slug: "monitoring",
    day: 3,
    title: "Monitoring, Maintenance & Continuous Improvement",
    short: "Monitoring",
    minutes: 30,
    emoji: "📡",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
    accent: "#14b8a6",
    tagline: "Catch drift, decide when to retrain and roll back safely.",
    outcome: "Explain how to monitor a deployed model and define evidence-based improvement triggers.",
    tools: ["pandas", "Python logging", "SciPy (KS test)", "Drift Radar", "Evidently AI (optional)", "MLflow concepts"],
    deliverables: ["Monitoring checklist", "Drift observation", "Retraining & rollback plan"],
    concepts: [
      {
        title: "What to monitor",
        body: "Four layers: service health, data quality, prediction behaviour, and real-world performance once labels arrive.",
        points: [
          "Service: uptime, latency p95, error rate",
          "Data: missing rate, 422 rejections, out-of-range values, unseen categories",
          "Predictions: mean probability, flag rate",
          "Performance: recall and precision after final grades arrive (delayed labels)",
        ],
      },
      {
        title: "Data drift vs concept drift",
        body: "Data (input) drift: the input distribution changes, for example a move to online classes cuts attendance. Concept drift: the relationship between inputs and the target changes, for example harder exams make the same quiz scores riskier.",
        points: [
          "Data drift is detectable immediately from inputs",
          "Concept drift needs labels, so it is detectable only later",
          "Not every drift hurts performance, so investigate before retraining",
        ],
      },
      {
        title: "Measuring drift: PSI & KS",
        body: "Population Stability Index (PSI) compares binned distributions; Kolmogorov–Smirnov tests whether two samples differ.",
        points: ["PSI < 0.10 stable · 0.10–0.25 moderate · > 0.25 significant", "KS p-value < 0.05 → distributions differ (sensitive at large n)", "Track per feature, over time"],
      },
      {
        title: "Retraining triggers & rollback",
        body: "Retrain on evidence, not on a feeling. Keep the previous version ready to come back in minutes.",
        points: [
          "Trigger examples: live recall < 0.75; PSI > 0.25 on a top feature for 2 weeks; unseen category > 5% of traffic",
          "Validate the new version on recent labelled data vs the old one",
          "Shadow / canary release, then promote",
          "Rollback = switch MODEL_VERSION; log the decision",
        ],
      },
      {
        title: "Governance & auditability",
        body: "Who changed what, when, and why? A model registry tracks versions, metrics and approvals.",
        points: ["MLflow Model Registry: stages (staging → production)", "Keep training data snapshots + metadata", "Feedback loop: advisors record outcomes of contacts"],
      },
    ],
    lab: {
      title: "Lab 7 · Detect drift in the new semester",
      goal: "Compare a new semester's data with training data, simulate live traffic, and decide: retrain, investigate, or OK.",
      minutes: 20,
      steps: [
        {
          title: "Catch-up & load the new batch",
          instruction: "Open day3_deploy_monitor.ipynb. Load the training reference and the new-semester batch with the same clean().",
          code: `import warnings; warnings.filterwarnings("ignore")
import json
import numpy as np, pandas as pd, joblib
import matplotlib.pyplot as plt, seaborn as sns
from pathlib import Path
from sklearn.metrics import recall_score, precision_score, roc_auc_score
from features import clean, NUMERIC, CATEGORICAL, FEATURES, TARGET

sns.set_theme(style="whitegrid", palette="Set2")
assert Path("models/student_risk_v1.joblib").exists(), "Run the Day 2 notebook first!"
model = joblib.load("models/student_risk_v1.joblib")
META = json.loads(Path("models/student_risk_v1.json").read_text())
ref = clean(pd.read_csv("data/student_performance.csv"))
new = clean(pd.read_csv("data/new_semester_batch.csv"))
print("reference:", ref.shape, "| new batch:", new.shape)`,
        },
        {
          title: "Quick summary comparison",
          instruction: "Which features moved the most?",
          code: `summary = pd.DataFrame({"train_mean": ref[NUMERIC].mean(), "new_mean": new[NUMERIC].mean()}).round(2)
summary["shift_%"] = ((summary["new_mean"] - summary["train_mean"]) / summary["train_mean"] * 100).round(1)
summary.sort_values("shift_%", key=abs, ascending=False)`,
          expected: "lms_logins_per_week ≈ +51%, hours_studied ≈ -28%, attendance_pct ≈ -18%",
        },
        {
          title: "PSI + KS test per feature",
          instruction: "Compute drift scores and colour them by severity.",
          code: `from scipy.stats import ks_2samp

def psi(expected, actual, bins=10):
    expected, actual = expected.dropna(), actual.dropna()
    edges = np.unique(np.quantile(expected, np.linspace(0, 1, bins + 1)))
    edges[0], edges[-1] = -np.inf, np.inf
    e = np.clip(np.histogram(expected, edges)[0] / len(expected), 1e-4, None)
    a = np.clip(np.histogram(actual, edges)[0] / len(actual), 1e-4, None)
    return float(np.sum((a - e) * np.log(a / e)))

drift = pd.DataFrame({
    "psi": [psi(ref[c], new[c]) for c in NUMERIC],
    "ks_pvalue": [ks_2samp(ref[c].dropna(), new[c].dropna()).pvalue for c in NUMERIC],
}, index=NUMERIC).round(4).sort_values("psi", ascending=False)
drift["status"] = pd.cut(drift["psi"], [-1, 0.10, 0.25, np.inf], labels=["🟢 stable", "🟡 moderate", "🔴 significant"])
drift`,
          expected: "attendance_pct and lms_logins_per_week 🔴 significant; hours_studied 🔴; most others 🟢",
        },
        {
          title: "Visualise the biggest shift",
          instruction: "Overlay training vs new distributions for the top-2 drifted features.",
          code: `fig, axes = plt.subplots(1, 2, figsize=(12, 4))
for ax, col in zip(axes, drift.index[:2]):
    sns.kdeplot(ref[col].dropna(), fill=True, label="training", ax=ax)
    sns.kdeplot(new[col].dropna(), fill=True, label="new semester", ax=ax)
    ax.set_title(f"{col}  (PSI={drift.loc[col, 'psi']:.2f})")
    ax.legend()
plt.tight_layout()
plt.show()

print("Unseen categories:", {c: sorted(set(new[c].dropna()) - set(META["categories"][c])) for c in CATEGORICAL})`,
          expected: "Unseen categories: {'program': ['Data Science'], …}",
        },
        {
          title: "Simulate live traffic through the API & read the logs",
          instruction: "Send 100 new-semester students through the real API (in-process with TestClient) and compute monitoring metrics from logs/predictions.log.",
          code: `from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)
sample = new.sample(100, random_state=1)[FEATURES]
statuses = [client.post("/predict", json=json.loads(row.to_json())).status_code
            for _, row in sample.iterrows()]
print("Rejected (422) rate:", round(statuses.count(422) / len(statuses), 3))

events = [json.loads(l) for l in Path("logs/predictions.log").read_text().splitlines() if l.strip()]
preds = pd.DataFrame([e for e in events if e["event"] == "prediction"])
print("Predictions logged:", len(preds), "| p95 latency (ms):", round(preds["latency_ms"].quantile(0.95), 2))
print("Live flag rate:", round(preds["at_risk"].mean(), 3), "vs training-time flag rate ≈ 0.41")`,
          expected: "≈ 30% rejected (the new 'Data Science' program!); p95 latency of a few ms",
          tip: "row.to_json() turns NaN into null, which Pydantic accepts for the Optional fields.",
        },
        {
          title: "Labels arrive: check for concept drift",
          instruction: "At the end of the semester final grades arrive. Evaluate v1 on new students from known programs.",
          code: `TH = META["threshold"]
known = new[new["program"].isin(META["categories"]["program"])]
p_new = model.predict_proba(known[FEATURES])[:, 1]
live = {"recall": recall_score(known[TARGET], (p_new >= TH).astype(int)),
        "precision": precision_score(known[TARGET], (p_new >= TH).astype(int)),
        "roc_auc": roc_auc_score(known[TARGET], p_new)}
print({k: round(v, 3) for k, v in live.items()}, "vs test:", META["test_metrics"])`,
          expected: "Recall falls from ≈ 0.81 (test) to ≈ 0.72. Performance has degraded below the 0.75 trigger.",
        },
        {
          title: "Codify the retraining decision",
          instruction: "Turn the monitoring checklist into code. This is what a scheduled monitoring job would run weekly.",
          code: `def monitoring_decision(drift, live_recall, reject_rate):
    alerts = []
    if live_recall is not None and live_recall < 0.75:
        alerts.append(f"live recall {live_recall:.2f} < 0.75")
    if (drift["psi"] > 0.25).any():
        alerts.append("significant drift: " + ", ".join(drift.index[drift["psi"] > 0.25]))
    if reject_rate > 0.05:
        alerts.append(f"rejection rate {reject_rate:.0%} > 5% (unseen categories)")
    action = "RETRAIN" if any("recall" in a for a in alerts) else ("INVESTIGATE" if alerts else "OK")
    return action, alerts

action, alerts = monitoring_decision(drift, live["recall"], statuses.count(422) / len(statuses))
print("ACTION:", action)
for a in alerts:
    print(" -", a)`,
          expected: "ACTION: RETRAIN plus 3 alerts",
        },
        {
          title: "Retrain v2, compare, keep v1 for rollback",
          instruction: "Retrain on training data + half the labelled new semester, compare on the other half, save as v2. Rollback is just MODEL_VERSION=v1.",
          code: `from sklearn.base import clone
from sklearn.model_selection import train_test_split

new_fit, new_hold = train_test_split(new, test_size=0.5, stratify=new[TARGET], random_state=42)
combined = pd.concat([ref, new_fit])
v2 = clone(model).fit(combined[FEATURES], combined[TARGET])

def score(m, df):
    p = m.predict_proba(df[FEATURES])[:, 1]
    return {"recall": round(recall_score(df[TARGET], (p >= TH).astype(int)), 3), "roc_auc": round(roc_auc_score(df[TARGET], p), 3)}

print("v1 on new holdout:", score(model, new_hold))
print("v2 on new holdout:", score(v2, new_hold))

joblib.dump(v2, "models/student_risk_v2.joblib")
meta2 = {**META, "version": "v2", "categories": {c: sorted(combined[c].dropna().unique().tolist()) for c in CATEGORICAL},
         "parent": "v1", "trained_on": "train + new_semester (50%)"}
Path("models/student_risk_v2.json").write_text(json.dumps(meta2, indent=2))
print("Saved v2. Serve it with: MODEL_VERSION=v2 uvicorn api.main:app  |  rollback: MODEL_VERSION=v1")`,
          expected: "v2 recall on the new holdout is clearly higher than v1, and v2 now accepts 'Data Science'.",
        },
      ],
    },
    challenges: [
      {
        title: "Write the alert rules",
        minutes: 5,
        task: "Using templates/monitoring_checklist.md, define 3 alerts with thresholds and owners for your team's model.",
        hint: "Cover the service, data and performance layers.",
        solution: "Example: p95 latency > 300 ms (platform); PSI > 0.25 on any top-5 feature (data science); live recall < 0.75 at term end (data science → retrain).",
      },
      {
        title: "Drift ≠ degradation",
        minutes: 5,
        task: "lms_logins_per_week drifted strongly. Did it hurt the model? Use permutation importance from Day 2 to argue.",
        hint: "A feature the model barely uses can drift harmlessly.",
        solution: "Logins have low importance, so their drift alone isn't a retrain trigger. The recall drop comes mostly from concept drift (harder exams) and the attendance shift.",
      },
    ],
    useCases: [
      {
        industry: "Retail",
        title: "Pandemic demand shock",
        scenario: "Overnight, buying patterns changed completely.",
        apply: "Sudden concept drift: models trained on 'normal' years failed. Fast retraining cycles and human overrides were essential.",
        activity: "Which monitoring signal would have fired first?",
      },
      {
        industry: "Security",
        title: "Adversarial fraud drift",
        scenario: "Fraudsters adapt to whatever the model catches.",
        apply: "Continuous concept drift: frequent retraining, champion/challenger models, analyst feedback loops.",
        activity: "Design a feedback loop from analysts to training data.",
      },
      {
        industry: "IoT",
        title: "Sensor firmware update",
        scenario: "A firmware update changed temperature units from °F to °C.",
        apply: "Pure data drift caused by the pipeline, not the world. Schema and range checks catch it on day one.",
        activity: "Which check from the API lab would catch this?",
      },
    ],
    quiz: [
      {
        q: "Attendance drops because classes moved online, but its relationship to failure is unchanged. That's…",
        options: ["Concept drift", "Data (input) drift", "Label noise", "Overfitting"],
        answer: 1,
        explain: "The input distribution moved; P(y|x) didn't.",
      },
      {
        q: "PSI = 0.4 on a feature means…",
        options: ["Stable", "Moderate shift", "Significant shift", "Model accuracy is 40%"],
        answer: 2,
        explain: "PSI > 0.25 is conventionally a significant shift.",
      },
      {
        q: "Why is concept drift harder to detect than data drift?",
        options: ["It's rarer", "It needs ground-truth labels, which often arrive late", "PSI can't be computed", "It only affects trees"],
        answer: 1,
        explain: "You only know the relationship changed once outcomes arrive.",
      },
      {
        q: "What is the safest rollback mechanism?",
        options: ["Retrain quickly", "Keep the previous versioned artefact and switch config", "Patch the code in production", "Disable logging"],
        answer: 1,
        explain: "Versioned artefacts + configuration switch = fast, auditable rollback.",
      },
    ],
    pitfalls: [
      "Retraining on every drift alert without checking performance.",
      "No baseline statistics saved at training time.",
      "Logs without model version, which makes it impossible to attribute errors.",
      "No owner for alerts.",
    ],
    trainer: {
      timing: ["5 min: drift concepts with Drift Radar on screen", "20 min: Lab 7", "5 min: define triggers"],
      tips: [
        "Open Playground → Drift Radar first; the visual makes PSI intuitive.",
        "Emphasise: 'Data Science' program rejections are a business conversation, not just a bug.",
        "Mention Evidently AI as the off-the-shelf version of what they just built.",
      ],
      discussion: ["Who decides to retrain: automation or a human?", "How long can you wait for labels in your domain?"],
    },
    resources: [
      { label: "Evidently AI docs", url: "https://docs.evidentlyai.com/" },
      { label: "MLflow Model Registry", url: "https://mlflow.org/docs/latest/index.html" },
      { label: "SciPy ks_2samp", url: "https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html" },
    ],
  },

  // ───────────────────────────────────────────── MODULE 8
  {
    id: 8,
    slug: "capstone",
    day: 3,
    title: "End-to-End AI DLC Capstone & Review",
    short: "Capstone",
    minutes: 50,
    emoji: "🏆",
    gradient: "from-yellow-400 via-orange-500 to-pink-600",
    accent: "#f97316",
    tagline: "Run the whole loop, present the evidence and own the decisions.",
    outcome: "Demonstrate the complete AI Development Life Cycle and explain the decisions and artefacts at each stage.",
    tools: ["Everything from Days 1–3", "Git (optional)", "AI Coach"],
    deliverables: ["End-to-end notebook / repo", "Trained model", "Evaluation summary", "Prediction API", "Model card", "Monitoring plan"],
    concepts: [
      {
        title: "Lifecycle traceability",
        body: "Every artefact should trace back to the business objective: metric → threshold → acceptance criteria → deployment decision → monitoring trigger.",
        points: ["Problem brief → success metric", "Data profile → feature exclusions", "Evaluation → threshold and go/no-go", "Monitoring → retraining trigger"],
      },
      {
        title: "Reproducibility test",
        body: "If 'Restart kernel & run all' fails, the work isn't done. Seeds, shared modules, pinned requirements and saved metadata make reruns identical.",
        points: ["Fixed random_state everywhere", "requirements.txt", "No hidden notebook state", "Artefacts + metadata versioned"],
      },
      {
        title: "Acceptance & handover",
        body: "Handover means someone else can run, monitor and roll back your model without calling you.",
        points: ["README with run commands", "Model card + monitoring checklist", "Owner and on-call named", "Known limitations stated"],
      },
      {
        title: "Production hardening: next steps",
        body: "What this workshop deliberately left out, and what to learn next.",
        points: ["Containerise (Docker) and CI/CD", "Auth, rate limits, secrets management", "Experiment tracking & registry (MLflow)", "Automated drift reports (Evidently) & scheduled retraining"],
      },
    ],
    lab: {
      title: "Capstone · Ship it, prove it, present it",
      goal: "In teams, complete the full Student Risk workflow with a twist, then demo it in 3 minutes.",
      minutes: 20,
      steps: [
        {
          title: "Draw a twist card",
          instruction: "Each team draws one twist (see Challenges tab). It forces a real lifecycle decision you must make and defend.",
          lang: "text",
          code: `Twist cards: Capacity cap · Early-warning at week 3 · New feature request · Fairness alarm · Batch mode · Privacy officer`,
        },
        {
          title: "Reproducibility run",
          instruction: "Restart kernels and run Day 2 → Day 3 notebooks top to bottom from a clean state.",
          lang: "bash",
          code: `jupyter nbconvert --to notebook --execute day2_train_evaluate.ipynb --output day2_run.ipynb
jupyter nbconvert --to notebook --execute day3_deploy_monitor.ipynb --output day3_run.ipynb`,
          expected: "Both notebooks execute without errors",
        },
        {
          title: "Prove the API",
          instruction: "Tests green + one live curl call shown in the demo.",
          lang: "bash",
          code: `python -m pytest -q api/test_api.py
uvicorn api.main:app --port 8000 &
curl -s -X POST localhost:8000/predict -H "Content-Type: application/json" -d @api/sample_valid.json`,
        },
        {
          title: "Build the traceability matrix",
          instruction: "One row per lifecycle stage: decision made, evidence, artefact file. This is the backbone of your presentation.",
          lang: "markdown",
          code: `| Stage | Key decision | Evidence | Artefact |
|---|---|---|---|
| Framing | Target = final < 50 at week 7; recall first | 69% accuracy trap | problem_brief.md |
| Data | Drop final_exam_score (leakage) | label reproduced 100% | data profile |
| Prep | Impute/scale in pipeline | train-only fit | pipeline |
| Model | Logistic Regression (C=0.1) | CV AUC 0.91 > forest | experiments.csv |
| Evaluate | Threshold 0.5, GO | 4/4 criteria pass | MODEL_CARD.md |
| Deploy | FastAPI + validation | 7 tests pass | api/ |
| Monitor | Retrain trigger fired → v2 | recall 0.72 < 0.75 | monitoring_checklist.md |`,
        },
        {
          title: "3-minute demo script",
          instruction: "Problem (20s) → data traps found (30s) → model and metrics (40s) → live API call (30s) → drift and plan (30s) → your twist decision (30s).",
          lang: "text",
          code: `1. "We help advisors reach struggling students by week 7."
2. "We found 7 data traps, including a leakage column that faked 100% accuracy."
3. "Logistic Regression: recall 0.81, precision 0.69, recall gap between groups 0.01."
4. <live curl to /predict>
5. "Next semester drifted: recall fell to 0.72, so we retrained v2 and can roll back in one command."
6. "Our twist was ___; we decided ___ because ___."`,
        },
      ],
    },
    challenges: [
      { title: "Twist: Capacity cap", minutes: 15, task: "Advisors can contact only 20% of students. Re-pick the threshold and report the recall you lose.", hint: "Use the threshold table's flagged_pct.", solution: "Pick the lowest threshold with flagged ≤ 20%. Present the recall trade-off to stakeholders and propose triage by risk band." },
      { title: "Twist: Week-3 warning", minutes: 15, task: "The dean wants predictions at week 3, before the midterm exists. Retrain without midterm_score and compare.", hint: "Remove midterm_score from NUMERIC (and academic_avg uses it).", solution: "Surprisingly, CV AUC barely drops (≈ 0.90 vs 0.91) because quiz scores carry most of the signal. An earlier signal is worth a lot here; consider two models (week 3 and week 7) and verify on real data." },
      { title: "Twist: Fairness alarm", minutes: 15, task: "A stakeholder claims part-time students are flagged unfairly. Investigate with subgroup metrics.", hint: "subgroup_report(X_test['study_mode']); compare flag rate AND recall.", solution: "Higher flag rate can be justified if their actual risk rate is higher. Compare recall and precision, not flag rate alone, and document the result." },
      { title: "Twist: Privacy officer", minutes: 15, task: "The privacy officer asks you to drop distance_from_campus_km and age. Quantify the cost.", hint: "Retrain without them and compare CV AUC.", solution: "Usually negligible loss, so data minimisation wins. Update the data dictionary and model card." },
    ],
    useCases: [
      { industry: "Any", title: "Your own use case", scenario: "Bring a problem from your workplace.", apply: "Map it onto the 8 stages with the traceability matrix.", activity: "Fill the matrix for your own project in 10 minutes after the workshop." },
      { industry: "Public sector", title: "Benefit fraud screening", scenario: "High stakes, vulnerable people, public scrutiny.", apply: "Every stage carries extra weight: framing ethics, fairness audits, transparency, appeal processes.", activity: "Which stage would you spend most time on, and why?" },
    ],
    quiz: [
      { q: "The best evidence your work is reproducible is…", options: ["It worked yesterday", "Restart & run-all from a clean environment passes", "High accuracy", "Lots of comments"], answer: 1, explain: "Clean reruns remove hidden state." },
      { q: "A traceability matrix links…", options: ["Code lines to tests", "Each lifecycle decision to its evidence and artefact", "Users to passwords", "Features to colours"], answer: 1, explain: "It lets an auditor follow the chain from objective to monitoring." },
      { q: "Which item is essential for handover?", options: ["Your Slack handle only", "README + model card + monitoring/rollback plan", "The training laptop", "A slide deck"], answer: 1, explain: "Someone else must be able to run, monitor and roll back without you." },
    ],
    pitfalls: ["Demoing slides instead of a live call.", "Hiding limitations.", "Over-running: 3 minutes means 3 minutes.", "Forgetting the business outcome."],
    trainer: {
      timing: ["20 min: capstone sprint with twist cards", "20 min: 3-min team demos", "5 min: retrospective (start / stop / continue)"],
      tips: [
        "Day 3 capstone is 45 min (5 min moved to the Day 2 warm-up). Timebox demos strictly.",
        "Score demos with the rubric in the Trainer Hub; announce a 'best decision' award, not a 'best accuracy' award.",
        "Close the loop: show the lifecycle ring and ask each team which stage surprised them most.",
      ],
      discussion: ["What will you do differently in your next ML project?", "Which stage is most neglected in your organisation?"],
    },
    resources: [
      { label: "Google: Rules of ML", url: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
      { label: "Docker for Python apps", url: "https://docs.docker.com/language/python/" },
      { label: "MLflow", url: "https://mlflow.org/docs/latest/index.html" },
    ],
  },
];

export const getModule = (id: number) => modules.find((m) => m.id === id);
export const modulesForDay = (day: number) => modules.filter((m) => m.day === day);
