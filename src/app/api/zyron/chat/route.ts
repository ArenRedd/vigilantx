import { buildPipelineGroundingBlock, getAlertRecordById } from "@/lib/pipeline";
import { chatComplete, streamChat, zyronChatSystemPrompt, type ChatMessage } from "@/lib/omniroute";

/**
 * POST /api/zyron/chat
 *
 * Server-side Zyron AI chat bridge (SSE streaming). System prompt = the agent
 * skill (docs/zyron-agent-skill.md) + a live pipeline-state grounding block so
 * answers cite actual alert data instead of hallucinating. OmniRoute is called
 * server-side only — the API key never reaches the client.
 *
 * Body: { messages: [{ role, content }], contextAlertId?: string }
 * 200:  text/event-stream of `data: {"content": "..."}` frames + `data: [DONE]`
 * 502:  { error: "chat_unavailable", message } (typed, shown inline as
 *       "Zyron unavailable — try again")
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const encoder = new TextEncoder();

const SSE_DONE = encoder.encode("data: [DONE]\n\n");

function sse(payload: unknown): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "invalid_request", message: "Request body is not valid JSON" },
      { status: 400 },
    );
  }

  const rawMessages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return Response.json(
      { error: "invalid_request", message: "messages is required" },
      { status: 400 },
    );
  }

  const messages: ChatMessage[] = rawMessages.slice(-16).map((m) => {
    const role = m?.role === "user" || m?.role === "assistant" || m?.role === "system"
      ? m.role
      : "user";
    const content = typeof m?.content === "string" ? m.content.slice(0, 4000) : "";
    return { role, content };
  });
  if (messages.some((m) => m.content.length === 0)) {
    return Response.json(
      { error: "invalid_request", message: "Empty message content" },
      { status: 400 },
    );
  }

  // Context-aware opening (Phase 8 nice-to-have): when the analyst opened chat
  // while scoped to an alert, attach its record so "explain this one" resolves
  // to real data without the analyst re-specifying the alert.
  const contextAlertId =
    typeof (body as { contextAlertId?: unknown }).contextAlertId === "string"
      ? (body as { contextAlertId: string }).contextAlertId
      : undefined;
  const scoped = contextAlertId ? getAlertRecordById(contextAlertId) : undefined;

  const systemText = [
    zyronChatSystemPrompt(),
    "",
    "LIVE GROUNDING CONTEXT — answer using these facts only; never invent alerts, " +
      "scores, techniques, or assets not listed here:",
    buildPipelineGroundingBlock(),
    scoped
      ? `\nThe analyst is currently looking at ${scoped.id}. Full record:\n${JSON.stringify(
          {
            id: scoped.id,
            asset: scoped.asset,
            risk: scoped.risk,
            stage: scoped.stage,
            validation: scoped.validation,
            technique: scoped.technique,
            source: scoped.source,
            eventFrequency: scoped.eventFrequency,
            assetCriticality: scoped.assetCriticality,
            assignee: scoped.assignee,
            fixDate: scoped.fixDate,
          },
        )}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const fullMessages: ChatMessage[] = [
    { role: "system", content: systemText },
    ...messages,
  ];

  const stream = await streamChat(fullMessages, { timeoutMs: 60_000 });

  if (!stream.ok) {
    return Response.json(
      {
        error: "chat_unavailable",
        message: stream.error?.message ?? "Zyron is unavailable",
      },
      { status: 502 },
    );
  }

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      let hadContent = false;
      try {
        for await (const chunk of stream.deltas) {
          if (typeof chunk === "string" && chunk.length > 0) {
            hadContent = true;
            controller.enqueue(sse({ content: chunk }));
          }
        }
        if (!hadContent) {
          // The gateway sometimes closes a stream with nothing (cooldown /
          // throttling). Fall back to a one-shot completion so the analyst
          // still gets an answer instead of a silent empty bubble.
          const fallback = await chatComplete(fullMessages, {
            overrides: { max_tokens: 400 },
            timeoutMs: 45_000,
          });
          if (fallback.ok && fallback.content && fallback.content.trim().length > 0) {
            controller.enqueue(sse({ content: fallback.content.trim() }));
          } else {
            controller.enqueue(sse({ error: "Zyron unavailable — try again." }));
            controller.enqueue(SSE_DONE);
            return;
          }
        }
        controller.enqueue(SSE_DONE);
      } catch {
        controller.enqueue(sse({ error: "Zyron unavailable — try again." }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}