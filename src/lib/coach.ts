import { KEY_HEADER, KEY_STORAGE } from "./byok";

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
  keySource: "yours" | "server";
}

export class CoachError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.code = code;
  }
}

export const openKeySettings = () => window.dispatchEvent(new Event("open-key-settings"));

/** The learner's own Groq key, kept only in this browser (BYOK). */
export function getStoredKey(): string {
  try {
    const raw = localStorage.getItem(KEY_STORAGE);
    return raw ? (JSON.parse(raw) as string) : "";
  } catch {
    return "";
  }
}

export async function askCoach(body: {
  messages: { role: "user" | "assistant"; content: string }[];
  mode?: Mode | null;
  module?: number | null;
}): Promise<CoachReply> {
  const res = await fetch("/api/assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(getStoredKey() ? { [KEY_HEADER]: getStoredKey() } : {}) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new CoachError(data.error ?? `Request failed (${res.status})`, data.code);
  return data as CoachReply;
}
