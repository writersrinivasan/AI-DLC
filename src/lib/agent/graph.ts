import { AIMessage, type BaseMessage, SystemMessage } from "@langchain/core/messages";
import { ChatGroq } from "@langchain/groq";
import { Annotation, END, type LangGraphRunnableConfig, START, StateGraph, messagesStateReducer } from "@langchain/langgraph";
import { modules } from "@/data/curriculum";
import { retrieve, type Source } from "./retrieve";

/*
 * AI DLC Coach: a LangGraph state machine
 *
 *   START → router → retrieve ─┬─► tutor ────────────┐
 *                              ├─► code_mentor ──────┤
 *                              ├─► lab_coach ────────┤
 *                              ├─► quiz_master ──────┼─► END
 *                              ├─► framing_reviewer ─┤
 *                              └─► off_topic ────────┘
 *
 * router   : a fast Groq model classifies the request (or the UI forces a mode)
 * retrieve : grounds the answer in this workshop's curriculum (local BM25 retriever)
 * specialist nodes : one persona + rules each, powered by a larger Groq model
 */

export const INTENTS = ["tutor", "code_mentor", "lab_coach", "quiz_master", "framing_reviewer", "off_topic"] as const;
export type Intent = (typeof INTENTS)[number];

export interface TraceStep {
  node: string;
  ms: number;
  detail: string;
}

const State = Annotation.Root({
  messages: Annotation<BaseMessage[]>({ reducer: messagesStateReducer, default: () => [] }),
  forcedIntent: Annotation<Intent | null>(),
  moduleHint: Annotation<number | null>(),
  intent: Annotation<Intent>(),
  routerReason: Annotation<string>(),
  context: Annotation<string>(),
  sources: Annotation<Source[]>(),
  trace: Annotation<TraceStep[]>({ reducer: (a, b) => a.concat(b), default: () => [] }),
});
type S = typeof State.State;

export const MODELS = {
  router: process.env.GROQ_ROUTER_MODEL || "llama-3.1-8b-instant",
  answer: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
};

// BYOK: the caller's key arrives per run via config.configurable.groqApiKey (never stored or logged).
// Falls back to an optional server key so a trainer can still provide one for the whole room.
const keyFrom = (config?: LangGraphRunnableConfig) =>
  (config?.configurable?.groqApiKey as string | undefined) || process.env.GROQ_API_KEY;

const llm = (config: LangGraphRunnableConfig | undefined, model: string, temperature: number, maxTokens = 1400) =>
  new ChatGroq({ model, temperature, maxTokens, apiKey: keyFrom(config) });

const lastUserText = (s: S) => {
  const m = [...s.messages].reverse().find((x) => x.getType() === "human");
  return typeof m?.content === "string" ? m.content : JSON.stringify(m?.content ?? "");
};

const WORKSHOP = `You are the AI Coach of a 3-day, hands-on "AI Development Life Cycle (AI DLC)" workshop (2 hours per day).
Common project: Student Performance Risk Prediction. Binary target at_risk = 1 if final_exam_score < 50; synthetic data; 600 students.
Stack: Python, pandas, scikit-learn Pipelines, joblib, FastAPI + Pydantic, PSI drift monitoring.
Day 1 = Modules 1-3 (framing, data understanding, EDA & prep). Day 2 = Modules 4-5 (model development, evaluation & responsible AI).
Day 3 = Modules 6-8 (deployment, monitoring, capstone).
Modules: ${modules.map((m) => `${m.id}. ${m.title}`).join("; ")}.
Known facts: final_exam_score is target leakage; student_id is an identifier; gender is kept only for fairness audits;
add_features lives in features.py so the API can unpickle the pipeline; models saved as models/student_risk_v1.joblib + .json.
Style: vivid, encouraging and concrete. Use Markdown, short sections and emojis sparingly. Prefer hands-on next steps over theory.
Always tie examples back to the Student Risk project. If unsure, say so. Remind learners to verify AI output when it matters.`;

// ───────────────────────── router node
const ROUTER_PROMPT = `Classify the learner's latest message for an ML-lifecycle workshop assistant.
Intents:
- tutor: explain a concept or theory (what/why, metrics, drift, leakage, fairness...)
- code_mentor: write, fix or explain Python/pandas/sklearn/FastAPI code, error messages, tracebacks
- lab_coach: guidance on doing a specific lab step or challenge, "I'm stuck", "what next", hints
- quiz_master: wants questions, a quiz, a test, practice or flashcards
- framing_reviewer: wants feedback on a problem statement / problem brief / framing canvas
- off_topic: unrelated to AI/ML, data, Python or the workshop
Also detect the most relevant module number 1-8 (1 framing, 2 data understanding, 3 EDA/prep, 4 features/training, 5 evaluation/fairness, 6 deployment/API, 7 monitoring/drift, 8 capstone) or null.
Reply with ONLY compact JSON: {"intent":"...","module":n|null,"reason":"<8 words"}`;

function heuristicIntent(text: string): Intent {
  const t = text.toLowerCase();
  if (/(traceback|error|exception|code|python|pandas|sklearn|fastapi|def |import |\.py)/.test(t)) return "code_mentor";
  if (/(quiz|test me|questions|flashcard|practice)/.test(t)) return "quiz_master";
  if (/(stuck|step|lab|challenge|hint|next)/.test(t)) return "lab_coach";
  if (/(problem brief|framing|problem statement|canvas)/.test(t)) return "framing_reviewer";
  return "tutor";
}

async function routerNode(s: S, config?: LangGraphRunnableConfig): Promise<Partial<S>> {
  const t0 = Date.now();
  if (s.forcedIntent) {
    return {
      intent: s.forcedIntent,
      routerReason: "mode selected in UI",
      trace: [{ node: "router", ms: Date.now() - t0, detail: `forced → ${s.forcedIntent}` }],
    };
  }
  const text = lastUserText(s);
  let intent: Intent = heuristicIntent(text);
  let reason = "keyword fallback";
  let moduleHint = s.moduleHint ?? null;
  try {
    const res = await llm(config, MODELS.router, 0, 80).invoke([new SystemMessage(ROUTER_PROMPT), { role: "user", content: text.slice(0, 2000) }]);
    const json = JSON.parse(String(res.content).match(/\{[\s\S]*\}/)?.[0] ?? "{}");
    if (INTENTS.includes(json.intent)) {
      intent = json.intent;
      reason = String(json.reason ?? "").slice(0, 80) || "llm";
    }
    if (!moduleHint && Number.isInteger(json.module) && json.module >= 1 && json.module <= 8) moduleHint = json.module;
  } catch {
    /* keep heuristic */
  }
  return {
    intent,
    routerReason: reason,
    moduleHint,
    trace: [{ node: "router", ms: Date.now() - t0, detail: `${intent}${moduleHint ? ` · module ${moduleHint}` : ""} (${reason})` }],
  };
}

// ───────────────────────── retrieve node
async function retrieveNode(s: S): Promise<Partial<S>> {
  const t0 = Date.now();
  if (s.intent === "off_topic") {
    return { context: "", sources: [], trace: [{ node: "retrieve", ms: 0, detail: "skipped (off-topic)" }] };
  }
  // Use the last two user turns so follow-ups ("and where is it in our data?") keep their topic.
  const query = s.messages
    .filter((m) => m.getType() === "human")
    .slice(-2)
    .map((m) => (typeof m.content === "string" ? m.content : ""))
    .join(" ");
  const { chunks, sources } = retrieve(query, s.moduleHint ?? null, 5);
  const context = chunks.map((c, i) => `[${i + 1}] (Module ${c.moduleId} · ${c.kind}) ${c.title}\n${c.text}`).join("\n\n");
  return {
    context,
    sources,
    trace: [{ node: "retrieve", ms: Date.now() - t0, detail: `${chunks.length} curriculum chunks · modules ${[...new Set(chunks.map((c) => c.moduleId))].join(", ") || "-"}` }],
  };
}

// ───────────────────────── specialist nodes
const PERSONAS: Record<Intent, { label: string; temperature: number; rules: string }> = {
  tutor: {
    label: "Concept Tutor",
    temperature: 0.5,
    rules: `Explain the concept in 3 layers: (1) one-sentence intuition with an everyday analogy, (2) how it shows up in the Student Risk project with a concrete number or column, (3) a 2-4 line code snippet if useful.
Finish with "🛠️ Try it now:" (one hands-on action, under 5 minutes) and "✅ Check yourself:" (one question).`,
  },
  code_mentor: {
    label: "Code Mentor",
    temperature: 0.2,
    rules: `You are a senior Python/ML engineer. For errors: name the root cause first, then give the minimal fix, then explain why.
For code requests: give complete, runnable code that matches the workshop conventions (features.py, Pipeline, random_state=42, models/ folder).
Use fenced code blocks with language tags. Point out leakage or training/serving skew whenever you see it.`,
  },
  lab_coach: {
    label: "Lab Coach",
    temperature: 0.4,
    rules: `Coach, don't spoil. Identify which lab step the learner is on. Give: a nudge hint first, then a numbered mini-plan (max 4 steps), and the expected output so they can self-check.
Only reveal full solution code if the learner explicitly asks for the solution. Keep a motivating tone and keep time-boxes in mind (labs are 12-40 minutes).`,
  },
  quiz_master: {
    label: "Quiz Master",
    temperature: 0.7,
    rules: `Create exactly 4 multiple-choice questions (A-D) about the requested topic, mixing recall, application to the Student Risk project, and one "spot the bug" or scenario question.
After all questions, add a section "<details><summary>🔑 Answers</summary>" listing the correct letter + a one-line explanation per question, then "</details>".`,
  },
  framing_reviewer: {
    label: "Framing Reviewer",
    temperature: 0.3,
    rules: `Review the learner's problem framing against this rubric, scoring each 0-2 in a Markdown table (Criterion | Score | Feedback):
business problem & decision, users & action, ML task type, precise target & prediction moment, signals available at prediction time (leakage!),
success metric + baseline, risks (privacy, fairness, harm of errors), human-in-the-loop.
Then give a total /16, the top 3 concrete improvements, and a rewritten one-sentence ML problem statement.`,
  },
  off_topic: {
    label: "Scope Guard",
    temperature: 0.3,
    rules: `The message is outside the workshop scope. Reply in 2-3 friendly sentences: say what you can help with (the 8 AI DLC modules, the labs, Python/ML code, quizzes, problem-framing reviews) and suggest one relevant question to ask instead.`,
  },
};

function specialist(intent: Intent) {
  return async (s: S, config?: LangGraphRunnableConfig): Promise<Partial<S>> => {
    const t0 = Date.now();
    const p = PERSONAS[intent];
    const system = `${WORKSHOP}

ROLE: ${p.label}
${p.rules}
${s.context ? `\nRelevant workshop material (cite as [n] when you use it):\n${s.context}` : ""}`;
    const history = s.messages.slice(-10);
    const res = await llm(config, MODELS.answer, p.temperature).invoke([new SystemMessage(system), ...history]);
    return {
      messages: [new AIMessage(String(res.content))],
      trace: [{ node: intent, ms: Date.now() - t0, detail: `${p.label} · ${MODELS.answer}` }],
    };
  };
}

// ───────────────────────── graph
function build() {
  const g = new StateGraph(State)
    .addNode("router", routerNode)
    .addNode("retrieve", retrieveNode)
    .addNode("tutor", specialist("tutor"))
    .addNode("code_mentor", specialist("code_mentor"))
    .addNode("lab_coach", specialist("lab_coach"))
    .addNode("quiz_master", specialist("quiz_master"))
    .addNode("framing_reviewer", specialist("framing_reviewer"))
    .addNode("off_topic", specialist("off_topic"))
    .addEdge(START, "router")
    .addEdge("router", "retrieve")
    .addConditionalEdges("retrieve", (s: S) => s.intent, {
      tutor: "tutor",
      code_mentor: "code_mentor",
      lab_coach: "lab_coach",
      quiz_master: "quiz_master",
      framing_reviewer: "framing_reviewer",
      off_topic: "off_topic",
    });
  for (const i of INTENTS) g.addEdge(i, END);
  return g.compile();
}

let compiled: ReturnType<typeof build> | null = null;
export const getCoachGraph = () => (compiled ??= build());

export const PERSONA_LABELS = Object.fromEntries(INTENTS.map((i) => [i, PERSONAS[i].label])) as Record<Intent, string>;
