import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { connection } from "next/server";
import { z } from "zod";
import { INTENTS, MODELS, PERSONA_LABELS, getCoachGraph } from "@/lib/agent/graph";

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) }))
    .min(1)
    .max(30),
  mode: z.enum(INTENTS).nullish(),
  module: z.number().int().min(1).max(8).nullish(),
});

export async function GET() {
  await connection(); // evaluate env at request time, not at build time
  return Response.json({ configured: Boolean(process.env.GROQ_API_KEY), models: MODELS, personas: PERSONA_LABELS });
}

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return Response.json(
      { error: "GROQ_API_KEY is not set. Add it to .env.local (see README) and restart the dev server." },
      { status: 503 },
    );
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request", issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  }
  const { messages, mode, module } = parsed.data;
  if (messages.at(-1)?.role !== "user") {
    return Response.json({ error: "The last message must come from the user" }, { status: 400 });
  }

  const started = Date.now();
  try {
    const result = await getCoachGraph().invoke({
      messages: messages.slice(-12).map((m) => (m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content))),
      forcedIntent: mode ?? null,
      moduleHint: module ?? null,
    });
    const last = result.messages.at(-1);
    return Response.json({
      answer: typeof last?.content === "string" ? last.content : JSON.stringify(last?.content),
      intent: result.intent,
      persona: PERSONA_LABELS[result.intent],
      reason: result.routerReason,
      module: result.moduleHint ?? null,
      sources: result.sources ?? [],
      trace: result.trace,
      totalMs: Date.now() - started,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[assistant]", message);
    const status = /401|invalid api key/i.test(message) ? 401 : /429|rate limit/i.test(message) ? 429 : 502;
    return Response.json(
      {
        error:
          status === 401
            ? "Groq rejected the API key. Check GROQ_API_KEY."
            : status === 429
              ? "Groq rate limit reached. Wait a few seconds and retry."
              : "The AI Coach could not answer right now. Check the model name (GROQ_MODEL) and server logs.",
      },
      { status },
    );
  }
}
