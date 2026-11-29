"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, Send, Sparkles, X } from "lucide-react";
import { prefersReducedMotion } from "@/components/ui-custom/motion";
import { Skeleton } from "@/components/ui-custom/Skeleton";
import { getFocusedAlertId, subscribeAlertFocus } from "@/lib/alert-focus-store";
import { cn } from "@/lib/utils";

/**
 * Zyron AI chat — floating toggle (persistent across all routes, rendered in
 * AppShell) + glass chat panel. Conversations stream from /api/zyron/chat
 * (server-side OmniRoute bridge, grounded in the live pipeline snapshot). The
 * AI speaks in the terse analyst voice defined by docs/zyron-agent-skill.md.
 */

const SPRING = { type: "spring", stiffness: 350, damping: 30 } as const;

export type ChatBubble = {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
};

const SUGGESTIONS = [
  "Summarize today's critical alerts",
  "Why is A-1156 at risk 91?",
  "What's still unvalidated?",
];

function Bubble({ message }: { message: ChatBubble }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      {message.error ? (
        <div className="flex items-center gap-1.5 rounded-lg bg-accent-warning/10 px-2.5 py-1.5 text-[12px] text-accent-warning ring-1 ring-accent-warning/20">
          <span className="size-1.5 rounded-full bg-accent-warning" />
          {message.content}
        </div>
      ) : (
        <div
          className={cn(
            "max-w-[82%] px-3 py-2 text-[12.5px] leading-relaxed whitespace-pre-wrap",
            isUser
              ? "rounded-xl rounded-br-sm bg-accent-primary/15 text-text-primary ring-1 ring-accent-primary/25"
              : "rounded-xl rounded-bl-sm bg-white/[0.04] text-text-primary ring-1 ring-white/[0.06]",
          )}
        >
          {message.content}
        </div>
      )}
    </motion.div>
  );
}

export function ZyronChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [unread, setUnread] = useState(0);
  const [scopeAlert, setScopeAlert] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  // Context-aware opening: detect which alert's panel is open at toggle time.
  useSyncExternalStore(
    subscribeAlertFocus,
    getFocusedAlertId,
    getFocusedAlertId,
  );

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const toggle = useCallback(() => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnread(0);
        const focused = getFocusedAlertId();
        setScopeAlert(focused ? (focused.startsWith("A-") ? focused : null) : null);
      }
      return next;
    });
  }, []);

  const send = useCallback(
    async (prompt: string) => {
      const text = prompt.trim();
      if (!text || streaming) return;

      const userMsg: ChatBubble = { id: `u-${seqRef.current++}`, role: "user", content: text };
      const aiId = `a-${seqRef.current++}`;
      const assistantMsg: ChatBubble = { id: aiId, role: "assistant", content: "" };
      const historyPayload = [...messages, userMsg]
        .filter((m) => !m.error)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages([...messages, userMsg, assistantMsg]);
      setInput("");
      setStreaming(true);

      try {
        const res = await fetch("/api/zyron/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: historyPayload,
            contextAlertId: scopeAlert ?? undefined,
          }),
        });

        if (!res.ok || !res.body) {
          throw new Error("non-ok");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let err = "";

        for (;;) {
          const { value, done } = await reader.read();
          buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
          // SSE events are separated by a blank line.
          let idx: number;
          while ((idx = buffer.indexOf("\n\n")) >= 0) {
            const event = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 2);
            for (const line of event.split("\n")) {
              if (!line.startsWith("data:")) continue;
              const data = line.slice(5).trim();
              if (data === "[DONE]") continue;
              try {
                const j = JSON.parse(data) as { content?: string; error?: string };
                if (j.error) {
                  err = j.error;
                  break;
                }
                if (typeof j.content === "string") {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === aiId ? { ...m, content: m.content + j.content } : m,
                    ),
                  );
                }
              } catch {
                // ignore malformed frame
              }
            }
          }
          if (done) break;
        }

        if (err) throw new Error(err);
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiId ? { ...m, content: "Zyron unavailable — try again.", error: true } : m,
          ),
        );
      } finally {
        setStreaming(false);
        // A freshly completed answer is "new" until the panel is re-opened.
        setUnread((u) => u + 1);
      }
    },
    [messages, scopeAlert, streaming],
  );

  const lastAssistPending: boolean =
    streaming &&
    messages.length > 0 &&
    messages[messages.length - 1].role === "assistant" &&
    messages[messages.length - 1].content.length === 0 &&
    !messages[messages.length - 1].error;

  return (
    <div className="fixed right-gut bottom-gut z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.98 }
            }
            transition={SPRING}
            role="dialog"
            aria-label="Zyron AI chat"
            className={cn(
              "flex h-[560px] w-[min(400px,calc(100vw-1.5rem))] max-h-[calc(100dvh-6.5rem)] flex-col",
              "overflow-hidden rounded-2xl border border-white/[0.08] bg-bg-card/85 shadow-2xl shadow-black/50 backdrop-blur-2xl",
            )}
          >
            {/* top glass highlight */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-primary/12 ring-1 ring-accent-primary/20">
                  <Brain className="size-4 text-accent-primary" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold tracking-wide text-text-primary">
                    Zyron AI
                  </p>
                  <p className="truncate text-[11px] text-text-faint">
                    grounded in live pipeline data
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {scopeAlert && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[11px] font-semibold text-accent-primary ring-1 ring-accent-primary/20">
                    @{scopeAlert}
                    <button
                      type="button"
                      aria-label="Clear alert context"
                      onClick={() => setScopeAlert(null)}
                      className="text-text-faint transition hover:text-text-primary"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Close Zyron AI chat"
                  onClick={() => setOpen(false)}
                  className="flex size-7 items-center justify-center rounded-md text-text-muted transition hover:bg-white/[0.06] hover:text-text-primary active:scale-[0.97]"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-accent-primary/10 ring-1 ring-accent-primary/20">
                    <Sparkles className="size-5 text-accent-primary" />
                  </span>
                  <p className="text-[13px] font-medium text-text-muted">
                    Ask Zyron about the pipeline.
                  </p>
                  <p className="text-[12px] leading-relaxed text-text-faint">
                    Alert details, stage counts, validation state — all answered
                    from live data.
                  </p>
                  <div className="mt-1 flex w-full flex-col gap-1.5">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void send(s)}
                        disabled={streaming}
                        className="rounded-lg bg-white/[0.04] px-3 py-2 text-left text-[12px] text-text-muted ring-1 ring-white/[0.06] transition hover:bg-white/[0.07] hover:text-text-primary active:scale-[0.99] disabled:opacity-60"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col">
                  <AnimatePresence initial={false}>
                    <div className="space-y-2.5">
                      {messages.map((m) => (
                        <Bubble key={m.id} message={m} />
                      ))}
                    </div>
                  </AnimatePresence>
                  {lastAssistPending && (
                    <div className="mt-2.5 flex w-full justify-start">
                      <div className="flex items-center gap-2 rounded-xl rounded-bl-sm bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/[0.06]">
                        <Skeleton className="h-3.5 w-24" />
                        <span className="text-[11px] text-text-faint italic">thinking…</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex items-center gap-2 border-t border-white/[0.06] px-3.5 py-3"
            >
              <input
                aria-label="Message Zyron AI"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={streaming}
                placeholder={streaming ? "Zyron is thinking…" : "Ask about an alert or the pipeline…"}
                className="min-w-0 flex-1 bg-white/[0.05] px-3 py-2 text-[12.5px] text-text-primary rounded-lg ring-1 ring-white/[0.06] outline-none transition placeholder:text-text-faint focus:ring-accent-primary/30 disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={streaming || input.trim().length === 0}
                className="flex size-9 shrink-0 select-none items-center justify-center rounded-lg bg-accent-primary text-white shadow-[0_0_14px_rgba(232,68,44,0.3)] transition outline-none hover:brightness-110 active:scale-[0.95] disabled:pointer-events-none disabled:opacity-40"
              >
                <Send className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <button
        type="button"
        onClick={toggle}
        aria-label={open ? "Close Zyron AI chat" : "Open Zyron AI chat"}
        aria-expanded={open}
        className="relative flex size-12 shrink-0 select-none items-center justify-center rounded-full border border-white/[0.1] bg-bg-card/80 text-accent-primary shadow-[0_0_18px_rgba(232,68,44,0.28)] ring-1 ring-accent-primary/30 transition outline-none backdrop-blur-xl hover:bg-bg-card hover:ring-accent-primary/50 active:scale-[0.95]"
      >
        <Sparkles className="size-5" />
        <AnimatePresence>
          {!open && unread > 0 && (
            <motion.span
              key="unread-dot"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.4 }}
              className="absolute top-0 right-0 flex size-2.5 items-center justify-center rounded-full bg-accent-primary ring-2 ring-bg-base"
            />
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}