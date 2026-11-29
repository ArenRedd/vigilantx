import { NextResponse } from "next/server";
import {
  chatComplete,
  parseJsonObject,
  zyronSystemPrompt,
} from "@/lib/omniroute";

/**
 * POST /api/zyron/score
 *
 * Server-side Zyron AI scoring bridge. The client sends structured alert details;
 * this route builds the skill-grounded prompt, calls OmniRoute, validates the
 * strict-JSON response, and returns a normalized result. The OmniRoute API key
 * stays server-side exclusively.
 *
 * Body: { id, asset, technique, source, eventFrequency, assetCriticality }
 * 200:  { alertId, riskScore, rationale }
 * 400:  { error: "invalid_alert", message }
 * 502:  { error: "scoring_unavailable", message }
 */

export const dynamic = "force-dynamic";

type ScoreRequest = {
  id: string;
  asset: string;
  technique?: string;
  source?: string;
  eventFrequency?: string;
  assetCriticality?: string;
};

function isValidScoreRequest(body: unknown): body is ScoreRequest {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.id === "string" &&
    b.id.length > 0 &&
    typeof b.asset === "string" &&
    b.asset.length > 0
  );
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_alert", message: "Request body is not valid JSON" },
      { status: 400 },
    );
  }

  if (!isValidScoreRequest(body)) {
    return NextResponse.json(
      { error: "invalid_alert", message: "id and asset are required" },
      { status: 400 },
    );
  }

  const { id, asset, technique, source, eventFrequency, assetCriticality } = body;
  const prompt = [
    "Score this alert.",
    `Alert id: ${id}`,
    `Asset: ${asset}`,
    technique ? `Matched MITRE technique: ${technique}` : null,
    source ? `Source: ${source}` : null,
    eventFrequency ? `Event frequency: ${eventFrequency}` : null,
    assetCriticality ? `Asset criticality: ${assetCriticality}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const result = await chatComplete(
    [
      { role: "system", content: zyronSystemPrompt() },
      { role: "user", content: prompt },
    ],
    { responseFormat: { type: "json_object" }, overrides: { max_tokens: 300 } },
  );

  if (!result.ok) {
    return NextResponse.json(
      {
        error: "scoring_unavailable",
        message: result.error?.message ?? "Scoring unavailable",
      },
      { status: 502 },
    );
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = parseJsonObject(result.content as string);
  } catch {
    return NextResponse.json(
      { error: "scoring_unavailable", message: "OmniRoute returned malformed JSON" },
      { status: 502 },
    );
  }

  const { risk_score: riskScore, rationale } = parsed;
  if (
    typeof riskScore !== "number" ||
    Number.isNaN(riskScore) ||
    riskScore < 0 ||
    riskScore > 100 ||
    typeof rationale !== "string" ||
    rationale.trim().length === 0
  ) {
    return NextResponse.json(
      { error: "scoring_unavailable", message: "OmniRoute returned invalid score payload" },
      { status: 502 },
    );
  }

  return NextResponse.json({
    alertId: id,
    riskScore: Math.round(riskScore),
    rationale: rationale.trim().slice(0, 400),
  });
}