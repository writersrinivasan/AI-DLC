import { Download, FileCode2, FileSpreadsheet, FileText, NotebookPen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Checklist } from "@/components/Checklist";
import { CodeBlock } from "@/components/CodeBlock";
import { modules } from "@/data/curriculum";
import { days, handsOnPct } from "@/data/schedule";

export const metadata: Metadata = { title: "Trainer Hub · AI DLC Studio" };

const KIT = "/starter-kit/aidlc-starter-kit";
const files = [
  { path: "day1_frame_explore_prepare.ipynb", what: "Day 1 notebook · Modules 1–3", icon: NotebookPen, color: "text-pink-600" },
  { path: "day2_train_evaluate.ipynb", what: "Day 2 notebook · Modules 4–5", icon: NotebookPen, color: "text-violet-600" },
  { path: "day3_deploy_monitor.ipynb", what: "Day 3 notebook · Modules 6–8", icon: NotebookPen, color: "text-emerald-600" },
  { path: "data/student_performance.csv", what: "612 rows · 7 planted traps", icon: FileSpreadsheet, color: "text-orange-600" },
  { path: "data/new_semester_batch.csv", what: "300 rows · drifted semester", icon: FileSpreadsheet, color: "text-teal-600" },
  { path: "data/data_dictionary.md", what: "Data dictionary + trap answer key", icon: FileText, color: "text-amber-600" },
  { path: "features.py", what: "Shared clean() + add_features()", icon: FileCode2, color: "text-sky-600" },
  { path: "api/main.py", what: "FastAPI service with validation and logging", icon: FileCode2, color: "text-cyan-600" },
  { path: "api/test_api.py", what: "7 deployment tests", icon: FileCode2, color: "text-blue-600" },
  { path: "api/sample_valid.json", what: "Valid request example", icon: FileText, color: "text-emerald-600" },
  { path: "api/sample_invalid.json", what: "Invalid request example", icon: FileText, color: "text-rose-600" },
  { path: "templates/problem_brief.md", what: "Module 1 template", icon: FileText, color: "text-fuchsia-600" },
  { path: "templates/experiment_log.md", what: "Module 4 template", icon: FileText, color: "text-violet-600" },
  { path: "templates/model_card.md", what: "Module 5 template", icon: FileText, color: "text-indigo-600" },
  { path: "templates/monitoring_checklist.md", what: "Module 7 template", icon: FileText, color: "text-teal-600" },
  { path: "requirements.txt", what: "Pinned-range dependencies", icon: FileText, color: "text-slate-600" },
];

const preSession = [
  "Participants bring laptops with permission to install packages (or a Google account for Colab)",
  "Python 3.10–3.12, pip and venv available, or Colab access verified",
  "pandas, NumPy, scikit-learn, Matplotlib, Seaborn, FastAPI, Uvicorn, joblib installable",
  "Starter-kit zip shared 2 days before; dataset + data dictionary + target definition included",
  "Notebook skeletons, API starter code, sample JSON and troubleshooting notes ready (all in the kit)",
  "Stable internet for Colab, package installs and the AI Coach",
  "Each participant creates a free Groq key at console.groq.com/keys (BYOK) and saves it via the 🔑 button",
  "Teams of 3–4 formed (mix of coders and non-coders)",
  "Scope guard: MLflow and Evidently shown as demos only (optional)",
  "Twist cards printed for the Day 3 capstone",
];

const rubric = [
  ["Problem framing", "Target, metric and baseline precise; risks named", "Clear but generic", "Vague or missing"],
  ["Data & leakage", "All 7 traps found; leakage excluded with evidence", "Most traps found", "Leakage not addressed"],
  ["Modelling", "Baseline beaten; CV comparison; reproducible pipeline", "Model trained; weak comparison", "No baseline / test-set peeking"],
  ["Evaluation & RAI", "Threshold justified; error analysis; subgroup check; model card", "Metrics beyond accuracy", "Accuracy only"],
  ["Deployment", "API validated; tests green; live call shown", "API runs", "No working inference"],
  ["Monitoring", "Drift measured; trigger + rollback defined", "Drift mentioned", "None"],
  ["Communication", "3-min story ties decisions to evidence; twist handled", "Complete but long", "Slides without evidence"],
];

const faq = [
  ["ModuleNotFoundError: No module named 'features'", "Start Jupyter / uvicorn from the starter-kit ROOT folder. In Colab, %cd into the unzipped kit."],
  ["AttributeError: Can't get attribute 'add_features' on <module '__main__'>", "The pipeline was trained with a function defined in the notebook. Import add_features from features.py and retrain."],
  ["RuntimeError: models/student_risk_v1.joblib not found", "Run the Day 2 notebook top to bottom (≈1 minute) to train and save v1."],
  ["InconsistentVersionWarning when loading the model", "Training and serving use different scikit-learn versions. Pin the same version in both environments."],
  ["[Errno 48] address already in use (port 8000)", "Another uvicorn is running: stop it or use --port 8001."],
  ["Every request returns 422", "Read the 'detail' list: field name + reason. Compare with api/sample_valid.json or use the Request Builder."],
  ["ValueError: could not convert string to float: 'Male'", "A categorical column reached a numeric transformer. Check NUMERIC/CATEGORICAL lists in the ColumnTransformer."],
  ["AI Coach asks for a key / says the key was rejected", "Click 🔑 in the top bar, paste a fresh key from console.groq.com/keys and press Save & test. Keys live only in that browser."],
  ["Groq rate limit reached", "Free keys have per-minute limits. With BYOK each learner has their own quota; wait a few seconds and retry."],
];

export default function TrainerPage() {
  const totalHands = days.reduce((a, d) => a + handsOnPct(d).hands, 0);
  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      <h1 className="font-display text-5xl font-extrabold">
        Trainer <span className="rainbow-text">Hub</span> 🎓
      </h1>
      <p className="mt-2 text-lg text-indigo-950/70 max-w-3xl">Everything you need to run the 6-hour workshop as three 2-hour sessions: timing, prep, kit, rubric and fixes for the errors learners will hit.</p>

      {/* TIMING MATRIX */}
      <section className="mt-8 card p-6 overflow-x-auto">
        <h2 className="font-display text-2xl font-extrabold">🗓️ 360 minutes → 3 × 120</h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-indigo-900/60">
              <th className="py-2">Day</th>
              <th>Module</th>
              <th>Plan (PDF)</th>
              <th>Delivered</th>
              <th>Delivery emphasis</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => {
              const d = days.find((x) => x.day === m.day)!;
              const delivered = d.blocks.filter((b) => b.module === m.id).reduce((a, b) => a + b.minutes, 0);
              return (
                <tr key={m.id} className="border-t border-violet-50">
                  <td className="py-2.5">
                    <span className={`rounded-lg px-2 py-1 text-xs font-bold text-white bg-gradient-to-r ${d.gradient}`}>Day {d.day}</span>
                  </td>
                  <td className="font-semibold">
                    <Link href={`/module/${m.id}`} className="hover:underline">
                      {m.emoji} {m.id}. {m.title}
                    </Link>
                  </td>
                  <td className="tabular-nums">{m.minutes}′</td>
                  <td className="tabular-nums font-bold">
                    {delivered}′ {delivered !== m.minutes && <span className="text-xs font-semibold text-amber-600">({delivered > m.minutes ? "+" : ""}{delivered - m.minutes} recap shift)</span>}
                  </td>
                  <td className="text-indigo-950/70">{m.tagline}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-indigo-950/70">
          Total stays at 360 min. A 5-minute Day 1 recap quiz opens Day 2 (counted under Module 4), so the Day 3 capstone runs 45 min. Hands-on time across the 3 days: <b>{totalHands} min ({Math.round((totalHands / 360) * 100)}%)</b>.
        </p>
      </section>

      <section className="mt-6 grid lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <h2 className="font-display text-2xl font-extrabold">✅ Pre-session checklist</h2>
          <div className="mt-3">
            <Checklist id="trainer-pre" items={preSession} color="from-pink-500 to-orange-400" />
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">📦 Starter kit</h2>
            <a href="/starter-kit/aidlc-starter-kit.zip" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white px-4 py-2 font-bold shadow-lg">
              <Download size={16} /> Download all (.zip)
            </a>
          </div>
          <ul className="mt-3 grid sm:grid-cols-2 gap-1.5">
            {files.map((f) => (
              <li key={f.path}>
                <a href={`${KIT}/${f.path}`} download className="flex items-start gap-2 rounded-xl px-2 py-1.5 hover:bg-violet-50">
                  <f.icon size={18} className={`${f.color} shrink-0 mt-0.5`} />
                  <span>
                    <span className="block font-mono text-xs font-bold">{f.path}</span>
                    <span className="block text-xs text-indigo-950/60">{f.what}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-indigo-950/60">All notebooks were executed end-to-end and the API test suite passes (7/7) against this exact kit.</p>
        </div>
      </section>

      <section className="mt-6 grid lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <h2 className="font-display text-2xl font-extrabold">💻 Local setup (participants)</h2>
          <div className="mt-3">
            <CodeBlock
              lang="bash"
              code={`unzip aidlc-starter-kit.zip && cd aidlc-starter-kit
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
python -c "import pandas, sklearn, fastapi; print('ready ✅')"
jupyter notebook`}
            />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-2xl font-extrabold">☁️ Google Colab fallback</h2>
          <div className="mt-3">
            <CodeBlock
              lang="python"
              code={`# 1. Upload aidlc-starter-kit.zip via the Files panel, then:
!unzip -q aidlc-starter-kit.zip -d /content
%cd /content/aidlc-starter-kit
!pip -q install fastapi httpx   # only needed for Day 3
# 2. File → Open notebook → Upload the day notebook`}
            />
          </div>
          <p className="mt-2 text-sm text-indigo-950/70">Day 3 in Colab: the notebook calls the API in-process with FastAPI&apos;s TestClient, so no server or port is needed.</p>
        </div>
      </section>

      {/* RUBRIC */}
      <section className="mt-6 card p-6 overflow-x-auto">
        <h2 className="font-display text-2xl font-extrabold">🏆 Capstone rubric (3-minute demos)</h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2 pr-3">Criterion</th>
              <th className="pr-3"><span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-xs font-bold">3 · Excellent</span></th>
              <th className="pr-3"><span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-xs font-bold">2 · Solid</span></th>
              <th><span className="rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-xs font-bold">1 · Needs work</span></th>
            </tr>
          </thead>
          <tbody>
            {rubric.map(([c, a, b, d]) => (
              <tr key={c} className="border-t border-violet-50 align-top">
                <td className="py-2.5 pr-3 font-bold">{c}</td>
                <td className="pr-3 py-2.5">{a}</td>
                <td className="pr-3 py-2.5">{b}</td>
                <td className="py-2.5">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-indigo-950/70">Max 21 points. Award a &ldquo;Best decision&rdquo; prize rather than &ldquo;best accuracy&rdquo;, because the evidence matters more than the score.</p>
      </section>

      {/* FAQ */}
      <section className="mt-6 card p-6">
        <h2 className="font-display text-2xl font-extrabold">🧯 Troubleshooting: errors you will see</h2>
        <div className="mt-4 grid md:grid-cols-2 gap-3">
          {faq.map(([q, a]) => (
            <details key={q} className="rounded-2xl bg-gradient-to-br from-violet-50 to-pink-50 p-4 group">
              <summary className="cursor-pointer font-mono text-sm font-bold text-rose-700">{q}</summary>
              <p className="mt-2 text-sm">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
