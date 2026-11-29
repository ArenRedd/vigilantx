import { subscribePipelineAlerts, getPipelineAlerts, type PipelineSnapshot } from '@/lib/pipelineAlerts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const encoder = new TextEncoder();

function frame(data: string): Uint8Array {
  return encoder.encode(`data: ${data}\n\n`);
}

export async function GET() {
  // First paint is the current snapshot; every lifecycle change pushes a fresh
  // full snapshot. Full (not delta) keeps both map consumers trivially in sync.
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const unsub: (() => void)[] = [];
      let closed = false;

      const send = (snap: PipelineSnapshot) => {
        if (closed) return;
        try {
          controller.enqueue(frame(JSON.stringify(snap)));
        } catch {
          cleanup();
        }
      };

      const cleanup = () => {
        if (closed) return;
        closed = true;
        unsub.forEach(u => u());
        clearInterval(heartbeat);
        try { controller.close(); } catch { /* already closed */ }
      };

      // Heartbeat keeps idle SSE connections alive through proxies.
      const heartbeat = setInterval(() => {
        if (!closed) try { controller.enqueue(frame(': ping')); } catch { cleanup(); }
      }, 25_000);

      unsub.push(subscribePipelineAlerts(send));
      send(getPipelineAlerts());
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': '*',
    },
  });
}