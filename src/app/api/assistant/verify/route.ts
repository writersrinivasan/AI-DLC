import { KEY_HEADER, looksLikeGroqKey } from "@/lib/byok";

// Checks a learner's Groq key by listing models (costs no tokens). The key is used once and never stored.
export async function POST(req: Request) {
  const key = req.headers.get(KEY_HEADER)?.trim() || "";
  if (!looksLikeGroqKey(key)) {
    return Response.json({ ok: false, error: "Keys start with gsk_ followed by letters and numbers." }, { status: 400 });
  }
  const base = (process.env.GROQ_BASE_URL || "https://api.groq.com").replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/openai/v1/models`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" });
    if (res.status === 401) return Response.json({ ok: false, error: "Groq rejected this key." }, { status: 401 });
    if (!res.ok) return Response.json({ ok: false, error: `Groq returned ${res.status}. Try again shortly.` }, { status: 502 });
    const data = await res.json();
    return Response.json({ ok: true, models: Array.isArray(data?.data) ? data.data.length : 0 });
  } catch {
    return Response.json({ ok: false, error: "Could not reach Groq. Check your internet connection." }, { status: 502 });
  }
}
