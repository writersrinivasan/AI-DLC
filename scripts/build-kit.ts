// Generates the day-wise Jupyter notebooks from src/data/curriculum.ts and zips the starter kit.
// Run with:  npm run build:kit   (Node >= 22.18 strips TypeScript types natively)
import { execSync } from "node:child_process";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { modules, type Module } from "../src/data/curriculum.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KIT = join(ROOT, "public", "starter-kit", "aidlc-starter-kit");

type Cell = { id: string; cell_type: "markdown" | "code"; source: string[]; metadata: object; outputs?: []; execution_count?: null };

let counter = 0;
const nextId = () => `cell-${String(++counter).padStart(3, "0")}`;

const lines = (s: string) => s.split("\n").map((l, i, a) => (i < a.length - 1 ? l + "\n" : l));
const md = (s: string): Cell => ({ id: nextId(), cell_type: "markdown", metadata: {}, source: lines(s) });
const code = (s: string): Cell => ({ id: nextId(), cell_type: "code", metadata: {}, source: lines(s), outputs: [], execution_count: null });

const DAYS: Record<number, { file: string; title: string; theme: string }> = {
  1: { file: "day1_frame_explore_prepare.ipynb", title: "Day 1: Frame, Understand & Prepare", theme: "Modules 1-3 · problem framing → data understanding → EDA & preprocessing" },
  2: { file: "day2_train_evaluate.ipynb", title: "Day 2: Build & Evaluate", theme: "Modules 4-5 · feature engineering → model training → evaluation & responsible AI" },
  3: { file: "day3_deploy_monitor.ipynb", title: "Day 3: Ship & Sustain", theme: "Modules 6-8 · deployment → monitoring → capstone" },
};

function moduleCells(m: Module): Cell[] {
  const cells: Cell[] = [
    md(`---\n## ${m.emoji} Module ${m.id} · ${m.title} (${m.minutes} min)\n**Outcome:** ${m.outcome}\n\n### ${m.lab.title}\n${m.lab.goal}`),
  ];
  m.lab.steps.forEach((s, i) => {
    const lang = s.lang ?? "python";
    let text = `#### Step ${i + 1} · ${s.title}\n${s.instruction}`;
    if (s.file) text += `\n\n📄 Open \`${s.file}\` in the starter kit.`;
    if (s.code && lang !== "python") text += `\n\n\`\`\`${lang}\n${s.code}\n\`\`\``;
    if (s.expected) text += `\n\n> ✅ **Expected:** ${s.expected}`;
    if (s.tip) text += `\n\n> 💡 **Tip:** ${s.tip}`;
    cells.push(md(text));
    if (s.code && lang === "python") cells.push(code(s.code));
  });
  cells.push(md(`#### ⚡ Challenges\n` + m.challenges.map((c) => `- **${c.title}** (${c.minutes} min): ${c.task}`).join("\n")));
  return cells;
}

function notebook(day: number) {
  counter = 0;
  const d = DAYS[day];
  const cells: Cell[] = [
    md(`# 🎓 AI Development Life Cycle · ${d.title}\n*${d.theme}*\n\nProject: **Student Performance Risk Prediction** (synthetic data).\n\nRun this notebook from the **starter-kit root folder** so \`data/\`, \`features.py\` and \`models/\` are found.\n\n> Google Colab? Upload the kit zip and run: \`!unzip -q aidlc-starter-kit.zip -d /content && %cd /content/aidlc-starter-kit\``),
  ];
  modules.filter((m) => m.day === day).forEach((m) => cells.push(...moduleCells(m)));
  cells.push(md(`---\n### ✅ End of ${d.title}\nSave your notebook. Use the AI Coach in the workshop app to explain any cell you didn't fully understand, and always verify its answers.`));
  return {
    cells,
    metadata: {
      kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
      language_info: { name: "python" },
    },
    nbformat: 4,
    nbformat_minor: 5,
  };
}

for (const day of [1, 2, 3]) {
  writeFileSync(join(KIT, DAYS[day].file), JSON.stringify(notebook(day), null, 1));
  console.log("wrote", DAYS[day].file);
}

const zip = join(ROOT, "public", "starter-kit", "aidlc-starter-kit.zip");
if (existsSync(zip)) rmSync(zip);
execSync(
  `zip -qr ${JSON.stringify(zip)} aidlc-starter-kit -x "*/models/*" "*/logs/*" "*/__pycache__/*" "*/.ipynb_checkpoints/*" "*/.pytest_cache/*" "*.DS_Store"`,
  { cwd: join(ROOT, "public", "starter-kit") },
);
console.log("zipped", zip);
