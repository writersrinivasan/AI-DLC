# AI DLC Studio

A colourful, hands-on web app for delivering the **6-hour AI Development Life Cycle workshop** as **3 sessions × 2 hours**.
It is built around one project, *Student Performance Risk Prediction*, taken from problem framing to a deployed, monitored and retrained model.

- **Next.js 16** (App Router, Cache Components) + Tailwind CSS 4
- **LangGraph.js** agentic AI Coach (router → retriever → 6 specialist agents)
- **Groq** for fast LLM inference (`llama-3.1-8b-instant` router, `llama-3.3-70b-versatile` answers)
- A **verified Python starter kit**: notebooks, dataset, FastAPI service, tests and templates

## Quick start

```bash
cd aidlc-workshop
npm install
npm run dev                     # http://localhost:3000
```

No server configuration is needed.

### Groq API key: bring your own key (BYOK)

Each participant clicks **🔑 Add key** in the top bar and pastes a free key from [console.groq.com/keys](https://console.groq.com/keys).

- **Testing:** the key is tested first (`/api/assistant/verify` lists models, which costs no tokens).
- **Storage:** the key is kept only in that browser's localStorage.
- **Use:** it is sent with each AI Coach request in the `x-groq-api-key` header, then passed to Groq through LangGraph's per-run `configurable` (never through a global).
- **Privacy:** it is never stored or logged on the server.
- **Quota:** each learner uses their own Groq quota.
- **Server fallback (optional):** set `GROQ_API_KEY` in `.env.local`, and it is used for anyone who hasn't added a key. A key in the browser always takes precedence.

## What's inside

| Route | Purpose |
|---|---|
| `/` | Lifecycle ring, the 3 days, project overview, playground and coach entry points |
| `/day/1` … `/day/3` | 120-minute run-sheets (timed blocks, % hands-on), prep checklists, deliverables, exit tickets |
| `/module/1` … `/module/8` | **Hands-on Lab** (step-by-step code, expected output, progress tracking), **Challenges** (timers, hints, solutions), **Learn**, **Use Cases**, **Quiz**, **Trainer Notes** |
| `/playground` | Framing Canvas (AI-reviewed) · Dataset Detective · Threshold Lab · API Request Builder · Drift Radar |
| `/assistant` | LangGraph + Groq AI Coach with a live graph-path view and agent trace |
| `/library` | Cheat sheets, glossary and curated resources |
| `/trainer` | Timing matrix, pre-session checklist, kit downloads, setup, capstone rubric and troubleshooting |

## The 3-day split (360 min)

| Day | Modules | Hands-on |
|---|---|---|
| 1 · Frame & Explore | M1 Problem framing (30) · M2 Data understanding (40) · M3 EDA & prep (50) | ~73% |
| 2 · Build & Evaluate | Day 1 recap (5) · M4 Model development (65) · M5 Evaluation & RAI (50) | ~81% |
| 3 · Ship & Sustain | M6 Deployment (45) · M7 Monitoring (30) · M8 Capstone (45) | ~83% |

## AI Coach architecture (`src/lib/agent/graph.ts`)

```
START → router ─→ retrieve ─┬─► tutor
                            ├─► code_mentor
                            ├─► lab_coach
                            ├─► quiz_master
                            ├─► framing_reviewer
                            └─► off_topic ──► END
```

- **router**: a small Groq model classifies intent and module (the UI can force a mode).
- **retrieve**: BM25 search over this workshop's own curriculum (`src/lib/agent/retrieve.ts`).
- **specialists**: persona prompts on a larger Groq model, grounded in the retrieved chunks.
- The API (`/api/assistant`) returns the answer and the node trace, which the UI shows as a live graph.

## Starter kit (`public/starter-kit/`)

The content lives in `src/data/curriculum.ts`, and the notebooks are generated from that same file, so the website and notebooks never drift apart.

```bash
npm run build:kit   # regenerates the datasets + day1/day2/day3 notebooks + aidlc-starter-kit.zip
```

The kit contains the three notebooks, `features.py` (shared training and serving code), `api/` (FastAPI, Pydantic validation, JSON logging, 7 pytest tests), the synthetic datasets (with 7 planted data traps and a drifted new semester) and the templates (problem brief, experiment log, model card, monitoring checklist).

All three notebooks were executed end-to-end and `pytest api/test_api.py` passes (7/7).

## Deploy

Works on any Node host (e.g. Vercel), with no environment variables required thanks to BYOK. Optionally set `GROQ_API_KEY` (fallback), `GROQ_MODEL` or `GROQ_ROUTER_MODEL`.
