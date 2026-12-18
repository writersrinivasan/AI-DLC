// Shared BYOK (bring-your-own-key) constants, safe to import on client and server.
export const KEY_HEADER = "x-groq-api-key";
export const KEY_STORAGE = "groq-api-key";

export const looksLikeGroqKey = (k: string) => /^gsk_[A-Za-z0-9]{20,200}$/.test(k.trim());

export const maskKey = (k: string) => (k.length > 12 ? `${k.slice(0, 7)}…${k.slice(-4)}` : "••••");
