import "server-only";
import OpenAI from "openai";

// OpenAI client. The key (OPENAI_API_KEY) lives only in Vercel's environment variables.
export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ apiKey });
}

// A small, fast, low-cost model is enough for picking 3 gifts from a short list
export const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-5.4-mini";
