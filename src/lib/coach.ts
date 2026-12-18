export type Mode = "tutor" | "code_mentor" | "lab_coach" | "quiz_master" | "framing_reviewer" | "off_topic";

export interface CoachReply {
  answer: string;
  intent: Mode;
  persona: string;
  reason: string;
  module: number | null;
  sources: { moduleId: number; kind: string; title: string; score: number }[];
  trace: { node: string; ms: number; detail: string }[];
  totalMs: number;
}

export async function askCoach(body: {
  messages: { role: "user" | "assistant"; content: string }[];
  mode?: Mode | null;
  module?: number | null;
}): Promise<CoachReply> {
  const res = await fetch("/api/assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as CoachReply;
}
