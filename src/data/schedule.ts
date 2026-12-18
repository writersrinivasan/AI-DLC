export type BlockType = "setup" | "talk" | "demo" | "lab" | "challenge" | "quiz" | "discussion" | "showcase";

export interface Block {
  start: number; // minutes from session start
  minutes: number;
  type: BlockType;
  title: string;
  detail: string;
  module?: number;
}

export interface Day {
  day: 1 | 2 | 3;
  title: string;
  theme: string;
  gradient: string;
  emoji: string;
  modules: number[];
  mission: string;
  outcomes: string[];
  prep: string[];
  exitTicket: string;
  stretch: string;
  blocks: Block[];
}

export const HANDS_ON: BlockType[] = ["lab", "challenge", "showcase", "quiz"];

export const blockStyle: Record<BlockType, { label: string; emoji: string; color: string; bg: string }> = {
  setup: { label: "Setup", emoji: "🧰", color: "#64748b", bg: "bg-slate-100 text-slate-700" },
  talk: { label: "Mini-talk", emoji: "🎤", color: "#a855f7", bg: "bg-purple-100 text-purple-700" },
  demo: { label: "Live demo", emoji: "🖥️", color: "#3b82f6", bg: "bg-blue-100 text-blue-700" },
  lab: { label: "Hands-on lab", emoji: "🛠️", color: "#10b981", bg: "bg-emerald-100 text-emerald-700" },
  challenge: { label: "Challenge", emoji: "⚡", color: "#f59e0b", bg: "bg-amber-100 text-amber-800" },
  quiz: { label: "Quiz", emoji: "🧠", color: "#ec4899", bg: "bg-pink-100 text-pink-700" },
  discussion: { label: "Discussion", emoji: "💬", color: "#06b6d4", bg: "bg-cyan-100 text-cyan-700" },
  showcase: { label: "Team showcase", emoji: "🏆", color: "#f97316", bg: "bg-orange-100 text-orange-700" },
};

function timeline(blocks: Omit<Block, "start">[]): Block[] {
  let t = 0;
  return blocks.map((b) => {
    const out = { ...b, start: t };
    t += b.minutes;
    return out;
  });
}

export const days: Day[] = [
  {
    day: 1,
    title: "Frame & Explore",
    theme: "From a fuzzy business worry to a clean, leak-proof dataset",
    gradient: "from-fuchsia-500 via-pink-500 to-orange-400",
    emoji: "🌅",
    modules: [1, 2, 3],
    mission: "By the end of today every team has a problem brief, a data-quality profile with all 7 traps found, and a preprocessing pipeline fitted on training data only.",
    outcomes: ["Problem brief with target, metric and baseline", "Data dictionary + quality profile", "EDA plots and preparation decisions", "Stratified split + reusable preprocessing pipeline"],
    prep: [
      "Share the starter-kit zip link 2 days before",
      "Ask everyone to run: python -c \"import pandas, sklearn, seaborn\"",
      "Colab fallback link ready on the first slide",
      "Form teams of 3–4 (mix coders and non-coders)",
      "Ask participants to create a free Groq key (console.groq.com/keys) and add it via 🔑",
    ],
    exitTicket: "Name one thing that would have silently broken your model if you hadn't checked the data.",
    stretch: "Add missing-value indicator columns and a 'days since enrollment' feature, then compare pipeline output shapes.",
    blocks: timeline([
      { minutes: 5, type: "setup", title: "Welcome, teams & environment check", detail: "Open the app, download the kit, run the first notebook cell.", module: 1 },
      { minutes: 8, type: "talk", title: "The AI DLC loop & problem framing", detail: "SDLC vs AI DLC, ML project types, business vs ML problem, the accuracy trap.", module: 1 },
      { minutes: 12, type: "lab", title: "Lab 1: Problem Framing Canvas", detail: "Teams fill the canvas, compute the baseline in Python, and draft the brief.", module: 1 },
      { minutes: 5, type: "discussion", title: "AI Coach critique, live", detail: "One team's brief is reviewed by the LangGraph coach on screen; the room validates the feedback.", module: 1 },
      { minutes: 7, type: "talk", title: "Data quality & leakage in 7 minutes", detail: "Quality dimensions, prediction-time availability, the 'too-good model' story.", module: 2 },
      { minutes: 25, type: "lab", title: "Lab 2: Profile the data", detail: "Types, target balance, auto data dictionary, quality profile, leakage hunt, feature list.", module: 2 },
      { minutes: 8, type: "challenge", title: "🏁 Trap-hunt race", detail: "First team to find all 7 planted traps with evidence wins.", module: 2 },
      { minutes: 8, type: "demo", title: "Live-coded EDA", detail: "Trainer codes target balance + one bivariate plot; mistakes welcome.", module: 3 },
      { minutes: 30, type: "lab", title: "Lab 3: EDA + preprocessing pipeline", detail: "Plots, cleaning function, stratified split, ColumnTransformer fitted on train only.", module: 3 },
      { minutes: 7, type: "challenge", title: "Spot-the-leak", detail: "Find the leakage bug in a 3-line snippet, then fix it with a Pipeline.", module: 3 },
      { minutes: 5, type: "quiz", title: "Recap & exit ticket", detail: "3 quick questions + one-line exit ticket.", module: 3 },
    ]),
  },
  {
    day: 2,
    title: "Build & Evaluate",
    theme: "Beat the baseline, choose the threshold, check fairness and decide go or no-go",
    gradient: "from-violet-600 via-indigo-500 to-sky-500",
    emoji: "⚙️",
    modules: [4, 5],
    mission: "By the end of today every team has a saved, versioned model that beats the baseline, a chosen threshold, a fairness check and a model card with a go/no-go decision.",
    outcomes: ["Experiment comparison table", "Tuned model saved with metadata", "Threshold chosen on validation data", "Error analysis + subgroup audit", "Model card + go/no-go decision"],
    prep: [
      "Leaderboard on a whiteboard or shared sheet",
      "Threshold Lab open in a browser tab",
      "Debate roles printed: GO team / NO-GO team",
      "Reminder: notebooks must run from the kit root (features.py import)",
    ],
    exitTicket: "In one sentence: why did you pick your model and threshold?",
    stretch: "Add GradientBoostingClassifier to the comparison and try SHAP for per-student explanations.",
    blocks: timeline([
      { minutes: 5, type: "quiz", title: "Day 1 lightning quiz", detail: "Warm-up: leakage, stratification, pipelines (AI Coach can generate it).", module: 4 },
      { minutes: 10, type: "talk", title: "Baselines, algorithms & cross-validation", detail: "Dummy → LogReg → Tree → Forest; hyperparameters; reproducible experiments.", module: 4 },
      { minutes: 40, type: "lab", title: "Lab 4: Train, compare, tune, save", detail: "Catch-up cell, feature engineering, pipeline factory, 5-fold CV table, GridSearch, joblib + metadata.", module: 4 },
      { minutes: 10, type: "challenge", title: "🏆 Beat-the-baseline leaderboard", detail: "One new feature or model per team; highest CV ROC-AUC wins (no test-set peeking!).", module: 4 },
      { minutes: 5, type: "discussion", title: "Leaderboard reveal", detail: "Was the gain bigger than the fold variance? Simple vs complex.", module: 4 },
      { minutes: 8, type: "demo", title: "Threshold Lab on screen", detail: "Drag the threshold, watch precision vs recall and the cost of errors.", module: 5 },
      { minutes: 32, type: "lab", title: "Lab 5: Evaluate, explain, audit", detail: "OOF threshold, test-set report, confusion matrix, error analysis, permutation importance, fairness, model card.", module: 5 },
      { minutes: 10, type: "challenge", title: "🎤 Go / no-go debate", detail: "Half the room argues GO, half NO-GO, using evidence only.", module: 5 },
    ]),
  },
  {
    day: 3,
    title: "Ship & Sustain",
    theme: "Serve the model, watch it drift, retrain, and present the whole loop",
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    emoji: "🚀",
    modules: [6, 7, 8],
    mission: "By the end of today every team serves a validated, tested API, has detected drift in a new semester, retrained a v2 with a rollback plan, and demos the full lifecycle in 3 minutes.",
    outcomes: ["FastAPI service + 7 passing tests", "Drift report (PSI/KS) + live-traffic metrics", "Retraining decision + v2 with rollback", "Traceability matrix + 3-minute demo"],
    prep: [
      "Verify that port 8000 is free on lab machines",
      "Colab users: Day 3 notebook uses TestClient (no server needed)",
      "Print twist cards for the capstone",
      "Demo order and a visible 3-minute timer",
    ],
    exitTicket: "Which lifecycle stage will you spend more time on in your next real project, and why?",
    stretch: "Containerise the API with Docker and log experiments to MLflow.",
    blocks: timeline([
      { minutes: 5, type: "talk", title: "Deployment patterns", detail: "Batch vs online vs embedded; inference consistency; schemas.", module: 6 },
      { minutes: 30, type: "lab", title: "Lab 6: Serve with FastAPI", detail: "Read main.py, run uvicorn, curl valid/invalid/leakage requests, run 7 pytest checks.", module: 6 },
      { minutes: 10, type: "challenge", title: "🔨 Break my API", detail: "Pairs attack each other's API, then patch one weakness.", module: 6 },
      { minutes: 5, type: "demo", title: "Drift Radar on screen", detail: "PSI made visual: training vs new semester.", module: 7 },
      { minutes: 20, type: "lab", title: "Lab 7: Detect drift & decide", detail: "PSI/KS, unseen categories, live traffic via API logs, concept drift, retrain v2, rollback.", module: 7 },
      { minutes: 5, type: "discussion", title: "Define your alert rules", detail: "3 alerts with thresholds and owners from the monitoring checklist.", module: 7 },
      { minutes: 20, type: "lab", title: "Capstone sprint + twist card", detail: "Reproducibility run, API proof, traceability matrix, prepare the demo.", module: 8 },
      { minutes: 20, type: "showcase", title: "🏆 3-minute team demos", detail: "Problem → traps → model → live call → drift plan → twist decision.", module: 8 },
      { minutes: 5, type: "discussion", title: "Retrospective", detail: "Start / stop / continue + certificates.", module: 8 },
    ]),
  },
];

export const getDay = (d: number) => days.find((x) => x.day === d);

export function handsOnPct(day: Day) {
  const total = day.blocks.reduce((a, b) => a + b.minutes, 0);
  const hands = day.blocks.filter((b) => HANDS_ON.includes(b.type)).reduce((a, b) => a + b.minutes, 0);
  return { total, hands, pct: Math.round((hands / total) * 100) };
}

export const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
