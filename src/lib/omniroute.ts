import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Thin server-side OmniRoute client. SERVER-ONLY — never import from a client
 * component; all calls happen inside Next.js route handlers so the API key stays
 * in the server environment and never reaches the browser bundle.
 *
 * OmniRoute exposes an OpenAI-compatible `/v1/chat/completions` endpoint. The
 * gateway holds the upstream provider credentials; this client only needs the
 * gateway key (`OMNIROUTE_API_KEY`).
 */

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatRequestOptions = {
  /** OpenAI-style response format hint, e.g. `{ type: "json_object" }`. */
  responseFormat?: Record<string, unknown>;
  /** Optional extra top-level body fields (temperature, max_tokens, ...). */
  overrides?: Record<string, unknown>;
  timeoutMs?: number;
};

export type OmniRouteErrorKind =
  | "config" // env not configured
  | "http" // upstream returned a non-2xx
  | "timeout"
  | "parse"; // completion shape/missing content

export type OmniRouteError = {
  kind: OmniRouteErrorKind;
  message: string;
  /** Upstream HTTP status when kind === "http". */
  status?: number;
};

export type OmniRouteResponse = {
  ok: boolean;
  content?: string;
  error?: OmniRouteError;
};

/** Model / routing strategy is read from env so the model can be swapped
 *  without code changes. */
export function omniRouteModel(): string {
  return process.env.OMNIROUTE_MODEL || "openrouter/google/gemma-4-26b-a4b-it:free";
}

function omniRouteBaseUrl(): string {
  return (process.env.OMNIROUTE_BASE_URL || "http://127.0.0.1:20128/v1").replace(/\/+$/, "");
}

/**
 * Call OmniRoute's OpenAI-compatible chat completions endpoint and return the
 * assistant's parsed message content. Never throws — failures are returned as a
 * typed `{ ok: false, error }` so callers can render a degraded-but-usable
 * fallback instead of crashing.
 */
export async function chatComplete(
  messages: ChatMessage[],
  options: ChatRequestOptions = {},
): Promise<OmniRouteResponse> {
  const apiKey = process.env.OMNIROUTE_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error: { kind: "config", message: "OMNIROUTE_API_KEY is not configured" },
    };
  }

  const timeoutMs = options.timeoutMs ?? 30_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${omniRouteBaseUrl()}/chat/completions`;
    const body: Record<string, unknown> = {
      model: omniRouteModel(),
      messages,
      temperature: 0,
      ...(options.responseFormat ? { response_format: options.responseFormat } : {}),
      ...options.overrides,
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return {
        ok: false,
        error: {
          kind: "http",
          status: res.status,
          message: detail.slice(0, 300) || `OmniRoute responded ${res.status}`,
        },
      };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string" || content.length === 0) {
      return {
        ok: false,
        error: {
          kind: "parse",
          message: "OmniRoute returned an empty or streamed-only completion",
        },
      };
    }
    return { ok: true, content };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: { kind: "timeout", message: `Timed out after ${timeoutMs}ms` } };
    }
    return {
      ok: false,
      error: { kind: "http", message: err instanceof Error ? err.message : "Unknown fetch error" },
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Parse a strict JSON payload out of a completion (handles stray fenced JSON). */
export function parseJsonObject(content: string): Record<string, unknown> {
  const cleaned = content.trim().replace(/^```(?:json)?\s*/, "").replace(/```$/, "").trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

export type StreamResult =
  | { ok: true; deltas: AsyncIterable<string> }
  | { ok: false; error: OmniRouteError };

/**
 * Streaming variant of `chatComplete`: opens an SSE stream to OmniRoute and
 * returns an async iterator of content deltas. Keepalive and empty-delta chunks
 * are filtered out. Never throws — failures come back as a typed error.
 */
export async function streamChat(
  messages: ChatMessage[],
  options: ChatRequestOptions = {},
): Promise<StreamResult> {
  const apiKey = process.env.OMNIROUTE_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error: { kind: "config", message: "OMNIROUTE_API_KEY is not configured" },
    };
  }

  const timeoutMs = options.timeoutMs ?? 60_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const url = `${omniRouteBaseUrl()}/chat/completions`;
  const body: Record<string, unknown> = {
    model: omniRouteModel(),
    messages,
    temperature: 0,
    stream: true,
    ...(options.responseFormat ? { response_format: options.responseFormat } : {}),
    ...options.overrides,
  };

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: { kind: "timeout", message: `Timed out after ${timeoutMs}ms` } };
    }
    return {
      ok: false,
      error: { kind: "http", message: err instanceof Error ? err.message : "Unknown fetch error" },
    };
  }

  if (!res.ok || !res.body) {
    clearTimeout(timer);
    const detail = await res.text().catch(() => "");
    return {
      ok: false,
      error: {
        kind: "http",
        status: res.status,
        message: detail.slice(0, 300) || `OmniRoute responded ${res.status}`,
      },
    };
  }

  const streamBody: ReadableStream<Uint8Array> = res.body;
  const decoder = new TextDecoder();

  async function* deltas(): AsyncIterable<string> {
    const reader = streamBody.getReader();
    let buffer = "";
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let sep: number;
        while ((sep = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, sep).trim();
          buffer = buffer.slice(sep + 1);
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") return;
          if (!data) continue;
          try {
            const j = JSON.parse(data) as {
              choices?: Array<{ delta?: { content?: string | null } }>;
            };
            const delta = j.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta.length > 0) yield delta;
          } catch {
            // Skip malformed/keepalive frames from the gateway.
          }
        }
      }
    } finally {
      clearTimeout(timer);
      reader.releaseLock();
    }
  }

  return { ok: true, deltas: deltas() };
}

let cachedSkillPrompt: string | null = null;

/** Sections of docs/zyron-agent-skill.md that define the chat-mode persona. */
const CHAT_SKILL_SECTIONS = ["Chat mode", "Tone", "Hard constraints"];

/** Read the Zyron skill doc once (cached), returning the full body. */
function readSkillDoc(): string {
  if (cachedSkillPrompt) return cachedSkillPrompt;
  const file = readFileSync(path.join(process.cwd(), "docs", "zyron-agent-skill.md"), "utf8");
  cachedSkillPrompt = file.replace(/^# .*\n\n/, "").trim();
  return cachedSkillPrompt;
}

/**
 * The Zyron AI system prompt — loads docs/zyron-agent-skill.md at runtime so
 * every score request is grounded in the same voice, tone, and constraints that
 * this repo's AI-facing features share. (Cached in-process.)
 */
export function zyronSystemPrompt(): string {
  const body = readSkillDoc();
  return [
    body,
    "Return STRICT JSON only in this exact shape: {\"risk_score\": number, \"rationale\": string}.",
  ].join("\n\n");
}

/**
 * The Zyron AI chat-mode system prompt — same skill doc, but scoped to the
 * conversational sections so the model summarizes/explains instead of refusing
 * general questions (the scoring JSON contract only applies to /api/zyron/score).
 */
export function zyronChatSystemPrompt(): string {
  const sections = readSkillDoc().split(/\n## /);
  const picked = sections
    .filter((s) => CHAT_SKILL_SECTIONS.includes(s.split("\n")[0].trim()))
    .join("\n\n");
  return [
    "You are the Zyron AI reasoning layer inside VigilantX, in analyst-chat mode. " +
      "Answer the analyst's questions about the current live pipeline state. You may summarize, " +
      "explain, compare, and recommend.",
    picked,
  ].join("\n\n").trim();
}