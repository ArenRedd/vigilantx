import { ALERT_COLUMNS, SEED_ALERTS, type Alert } from "./alerts";

/**
 * Read-only snapshot of the current pipeline state, assembled from the app's
 * real data layer (alert seeds + board columns). Used server-side to ground
 * Zyron AI chat answers in facts, so the model can answer "why is A-1156
 * score 91?" from actual state instead of hallucinating. Never import into a
 * client component.
 */

export type PipelineAlertRow = {
  id: string;
  asset: string;
  risk: number;
  stage: string;
  validation: string;
  technique?: string;
  source?: string;
  eventFrequency?: string;
  assetCriticality?: string;
  assignee?: string;
  fixDate?: string;
};

export type PipelineSnapshot = {
  generatedAt: string;
  /** Stage counts keyed by column label, e.g. `{ Open: 2, Resolved: 1 }`. */
  totals: Record<string, number>;
  alerts: PipelineAlertRow[];
};

export function getLivePipelineSnapshot(): PipelineSnapshot {
  const totals: Record<string, number> = {};
  const alerts: PipelineAlertRow[] = [];
  for (const col of ALERT_COLUMNS) {
    const rows = SEED_ALERTS[col.id] as Alert[];
    totals[col.label] = rows.length;
    for (const a of rows) {
      alerts.push({
        id: a.id,
        asset: a.asset,
        risk: a.risk,
        stage: col.label,
        validation: a.validation,
        technique: a.technique,
        source: a.source,
        eventFrequency: a.eventFrequency,
        assetCriticality: a.assetCriticality,
        assignee: a.assignee,
        fixDate: a.fixDate,
      });
    }
  }
  return { generatedAt: new Date().toISOString(), totals, alerts };
}

/** Compact text block injected into the chat system prompt as grounding data. */
export function buildPipelineGroundingBlock(): string {
  const snap = getLivePipelineSnapshot();
  const countLine = Object.entries(snap.totals)
    .map(([stage, n]) => `${stage} ${n}`)
    .join(", ");
  const lines: string[] = [
    `Pipeline state at ${snap.generatedAt}. Stage counts: ${countLine}.`,
    "Current alerts:",
  ];
  for (const a of snap.alerts) {
    lines.push(
      `- ${a.id}: asset=${a.asset}, risk=${a.risk}/100, stage=${a.stage}, ` +
        `validation="${a.validation}", technique=${a.technique ?? "n/a"}, ` +
        `source=${a.source ?? "n/a"}, eventFrequency=${a.eventFrequency ?? "n/a"}, ` +
        `assetCriticality=${a.assetCriticality ?? "n/a"}, assignee=${a.assignee ?? "unassigned"}, ` +
        `fixDate=${a.fixDate ?? "n/a"}`,
    );
  }
  return lines.join("\n");
}

/** Rich detail for a single alert (used when the chat is scoped to one alert). */
export function getAlertRecordById(id: string): PipelineAlertRow | undefined {
  return getLivePipelineSnapshot().alerts.find((a) => a.id === id);
}