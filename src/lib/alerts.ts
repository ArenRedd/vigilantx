import type { SeverityLevel } from "@/components/ui-custom/SeverityDot";

export const ALERT_COLUMNS = [
  { id: "open", label: "Open" },
  { id: "triaged", label: "Triaged" },
  { id: "in-progress", label: "In Progress" },
  { id: "validated", label: "Validated" },
  { id: "resolved", label: "Resolved" },
] as const;

export type ColumnId = (typeof ALERT_COLUMNS)[number]["id"];

export type Alert = {
  id: string;
  asset: string;
  risk: number;
  date: string;
  assignee: string;
  fixDate: string;
  /** Cyber Range validation outcome — VigilantX's signature pipeline result. */
  validation: string;
  note?: string;
  /** Zyron AI scoring input contract (Phase 7). */
  technique?: string;
  source?: string;
  eventFrequency?: string;
  assetCriticality?: string;
};

/** Map a Zyron risk score (0-100) to a severity dot. */
export function severityForRisk(risk: number): SeverityLevel {
  if (risk >= 80) return "critical";
  if (risk >= 60) return "medium";
  return "low";
}

/** Map a board column to the dot color level (Open is hot, Resolved is green). */
export function statusLevel(status: ColumnId): SeverityLevel {
  if (status === "open") return "critical";
  if (status === "resolved") return "low";
  return "medium";
}

export type AlertsMap = Record<ColumnId, Alert[]>;

/** Live Zyron AI scoring lifecycle for a single alert (Phase 7). */
export type ScoreState = {
  status: "idle" | "scoring" | "done" | "error";
  riskScore?: number;
  rationale?: string;
};

export const SEED_ALERTS: AlertsMap = {
  open: [
    {
      id: "A-1156",
      asset: "prod-db",
      risk: 91,
      date: "Sep 02 2026",
      assignee: "Unassigned",
      fixDate: "2026-09-05",
      validation: "Pending — queued for Cyber Range run",
      technique: "T1190 — Exploit Public-Facing Application",
      source: "internet-facing honeypot",
      eventFrequency: "48 events/min",
      assetCriticality: "critical",
    },
    {
      id: "A-0943",
      asset: "cloud-storage-1",
      risk: 84,
      date: "Sep 01 2026",
      assignee: "Diego Ortiz",
      fixDate: "2026-09-04",
      validation: "Pending — awaiting Zyron compound scoring",
      technique: "T1078 — Valid Accounts",
      source: "idP sign-in anomaly",
      eventFrequency: "12 events/min",
      assetCriticality: "high",
    },
  ],
  triaged: [
    {
      id: "A-0846",
      asset: "api-gateway",
      risk: 84,
      date: "Aug 31 2026",
      assignee: "Priya Sharma",
      fixDate: "2026-09-03",
      validation: "Pending — triaged, exploit path partially mapped",
      technique: "T1190 — Exploit Public-Facing Application",
      source: "rate-limited scan burst",
      eventFrequency: "210 events/min",
      assetCriticality: "high",
    },
    {
      id: "A-0990",
      asset: "finance-app",
      risk: 78,
      date: "Aug 30 2026",
      assignee: "Maya Chen",
      fixDate: "2026-09-02",
      validation: "Pending — analysis in progress",
      technique: "T1110 — Brute Force",
      source: "exposed login endpoint",
      eventFrequency: "6 events/min",
      assetCriticality: "high",
    },
  ],
  "in-progress": [
    {
      id: "A-1045",
      asset: "web-app-03",
      risk: 56,
      date: "Aug 29 2026",
      assignee: "Jon Bell",
      fixDate: "2026-09-01",
      validation: "Running — exploitability scan 62% complete",
      technique: "T1071 — Application Layer Protocol",
      source: "unusual egress beaconing",
      eventFrequency: "0.8 events/min",
      assetCriticality: "medium",
    },
  ],
  validated: [
    {
      id: "A-0874",
      asset: "internal-portal",
      risk: 34,
      date: "Aug 28 2026",
      assignee: "Aiko Tanaka",
      fixDate: "2025-05-11",
      validation: "Not Exploitable — Response Held",
      note: "Confirmed NOT exploitable — response held",
      technique: "T1190 — Exploit Public-Facing Application",
      source: "internet-facing honeypot",
      eventFrequency: "0.4 events/min",
      assetCriticality: "medium",
    },
  ],
  resolved: [
    {
      id: "A-1012",
      asset: "email-server",
      risk: 58,
      date: "Aug 27 2026",
      assignee: "Maya Chen",
      fixDate: "2026-08-27",
      validation: "Not Exploitable — Auto-closed",
      technique: "T1566 — Phishing",
      source: "email gateway quarantine",
      eventFrequency: "3 events/min",
      assetCriticality: "medium",
    },
  ],
};

export type HistoryEntry = {
  actor: string;
  action: string;
  time: string;
  /** Pipeline-generated rather than authored by a human analyst. */
  automated?: boolean;
};

/** Lifecycle trace following the six-layer pipeline for a validated alert. */
export const SEED_HISTORY: HistoryEntry[] = [
  { actor: "SIEM", action: "Ingested source event", time: "12:04:12", automated: true },
  { actor: "IDS", action: "Flagged pattern match — technique T1190", time: "12:04:15", automated: true },
  { actor: "Zyron AI", action: "Scored risk: 34/100", time: "12:04:19", automated: true },
  { actor: "Cyber Range", action: "Validation completed — not exploitable", time: "12:06:42", automated: true },
  { actor: "Orchestrator", action: "Response held — no action taken", time: "12:06:43", automated: true },
  { actor: "Ilaya Sanders", action: "Reviewed and closed alert", time: "13:20:01" },
];

export type EvidenceKind = "json" | "pcap" | "text";

export type EvidenceFile = {
  name: string;
  size: string;
  kind: EvidenceKind;
};

export const SEED_EVIDENCE: EvidenceFile[] = [
  { name: "cyber-range-log.json", size: "1.2 MB", kind: "json" },
  { name: "exploit-attempt.pcap", size: "3.4 MB", kind: "pcap" },
  { name: "risk-rationale.txt", size: "0.4 MB", kind: "text" },
];