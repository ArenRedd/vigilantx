/**
 * VIGILANTX — Pipeline Alerts (server-side source of truth).
 *
 * The six-layer detection pipeline's live alert set, geolocated onto the map.
 * State lives ONLY here (server memory) and is streamed to every consumer:
 *   - /api/pipeline-alerts/state  → JSON snapshot
 *   - /api/pipeline-alerts/sse    → live SSE snapshots (incl. the Command
 *                                   Dashboard's compact map and the /intel map)
 *
 * Both placements read the identical snapshot, so the two views can never
 * diverge — this module is the single authoritative store.
 *
 * Node placement mirrors the demo build-out: India-primary detection nodes
 * spanning BFSI / HEALTHCARE / ENERGY, shadowed by a global honeypot net that
 * re-observes the same assets via internet-facing exposure.
 */

export type PipelineStage =
  | 'open'      // Detected — awaiting scoring
  | 'scored'    // Zyron score assigned — jumping into Cyber Range
  | 'validating'// Exploit scan running — life-critical stage
  | 'validated' // Confirmed exploitable — response queued
  | 'held'      // Validated NOT exploitable — response held
  | 'resolved'; // Closed

export type PipelineAlert = {
  id: string;
  asset: string;
  sector: 'BFSI' | 'HEALTHCARE' | 'ENERGY' | 'TECH' | 'HONEYPOT-NET';
  city: string;
  country: string;
  lat: number;
  lng: number;
  /** Zyron AI risk score 0–100. */
  risk: number;
  technique: string;
  source: string;
  eventsPerMin: number;
  assetCriticality: 'critical' | 'high' | 'medium';
  stage: PipelineStage;
  /** Human label for the current stage, e.g. "Cyber Range — 62%". */
  stageLabel: string;
  validation?: string;
  detectedAt: number;
  stageAt: number;
  /** Fresh detections render a one-shot expansion ring for ~40s. */
  isNew: boolean;
};

export type PipelineSnapshot = {
  alerts: PipelineAlert[];
  updatedAt: number;
};

type GeoEntry = {
  asset: string;
  sector: PipelineAlert['sector'];
  city: string;
  country: string;
  lat: number;
  lng: number;
  criticality: PipelineAlert['assetCriticality'];
};

/** Geolocation registry — every detection asset the pipeline can place. */
export const PIPELINE_NODES: GeoEntry[] = [
  // ── INDIA-PRIMARY · BFSI ──
  { asset: 'prod-db', sector: 'BFSI', city: 'Mumbai', country: 'IN', lat: 19.076, lng: 72.8777, criticality: 'critical' },
  { asset: 'core-banking-hub', sector: 'BFSI', city: 'Mumbai', country: 'IN', lat: 19.021, lng: 72.85, criticality: 'critical' },
  { asset: 'api-gateway', sector: 'BFSI', city: 'Bengaluru', country: 'IN', lat: 12.9716, lng: 77.5946, criticality: 'high' },
  { asset: 'finance-app', sector: 'BFSI', city: 'Chennai', country: 'IN', lat: 13.0827, lng: 80.2707, criticality: 'high' },
  { asset: 'atms-network-north', sector: 'BFSI', city: 'Lucknow', country: 'IN', lat: 26.8467, lng: 80.9462, criticality: 'high' },
  { asset: 'upi-payment-gateway', sector: 'BFSI', city: 'Noida', country: 'IN', lat: 28.5355, lng: 77.391, criticality: 'critical' },
  // ── INDIA-PRIMARY · HEALTHCARE ──
  { asset: 'uhi-mri-archive', sector: 'HEALTHCARE', city: 'Chennai', country: 'IN', lat: 12.923, lng: 80.1384, criticality: 'high' },
  { asset: 'web-app-03', sector: 'HEALTHCARE', city: 'Gurugram', country: 'IN', lat: 28.4595, lng: 77.0266, criticality: 'medium' },
  { asset: 'radiology-diagnostics', sector: 'HEALTHCARE', city: 'Kochi', country: 'IN', lat: 9.9312, lng: 76.2673, criticality: 'high' },
  // ── INDIA-PRIMARY · ENERGY ──
  { asset: 'scada-grid-north', sector: 'ENERGY', city: 'Meerut', country: 'IN', lat: 28.9844, lng: 77.7054, criticality: 'critical' },
  { asset: 'energy-mqtt-gateway', sector: 'ENERGY', city: 'Ahmedabad', country: 'IN', lat: 23.0225, lng: 72.5714, criticality: 'high' },
  { asset: 'transformer-telemetry', sector: 'ENERGY', city: 'Nagpur', country: 'IN', lat: 21.1458, lng: 79.0882, criticality: 'high' },
  // ── INDIA-PRIMARY · TECH (internal tools / cloud) ──
  { asset: 'cloud-storage-1', sector: 'TECH', city: 'Hyderabad', country: 'IN', lat: 17.385, lng: 78.4867, criticality: 'high' },
  { asset: 'internal-portal', sector: 'TECH', city: 'New Delhi', country: 'IN', lat: 28.6139, lng: 77.209, criticality: 'medium' },
  { asset: 'email-server', sector: 'TECH', city: 'Pune', country: 'IN', lat: 18.5204, lng: 73.8567, criticality: 'medium' },
  // ── HONEYPOT-NET (re-observes the same assets from the open internet) ──
  { asset: 'honeypot-fra', sector: 'HONEYPOT-NET', city: 'Frankfurt', country: 'DE', lat: 50.1109, lng: 8.6821, criticality: 'medium' },
  { asset: 'honeypot-sgp', sector: 'HONEYPOT-NET', city: 'Singapore', country: 'SG', lat: 1.3521, lng: 103.8198, criticality: 'medium' },
  { asset: 'honeypot-gru', sector: 'HONEYPOT-NET', city: 'São Paulo', country: 'BR', lat: -23.5505, lng: -46.6333, criticality: 'medium' },
];

const node = (asset: string): GeoEntry => {
  const n = PIPELINE_NODES.find(x => x.asset === asset);
  if (!n) throw new Error(`pipeline node not registered: ${asset}`);
  return n;
};

const TECHNIQUES = [
  'T1190 — Exploit Public-Facing Application',
  'T1078 — Valid Accounts',
  'T1110 — Brute Force',
  'T1071 — Application Layer Protocol',
  'T1566 — Phishing',
  'T1569 — Service Execution',
  'T1059 — Command & Scripting Interpreter',
] as const;

const now = Date.now();

function seeded(base: Omit<PipelineAlert, 'isNew' | 'detectedAt' | 'stageAt'>): PipelineAlert {
  return { ...base, isNew: false, detectedAt: now - 3_600_000, stageAt: now };
}

const STAGE_LABELS: Record<PipelineStage, string> = {
  open: 'Detected — waiting on Zyron scoring',
  scored: 'Zyron score assigned',
  validating: 'Cyber Range — exploit scan running',
  validated: 'Exploitable — response queued',
  held: 'Not exploitable — response held',
  resolved: 'Closed',
};

/** Deterministic-ish lifecycle: how many 10s ticks each stage sits in. */
const STAGE_HOLDS: Record<PipelineStage, number> = {
  open: 1, scored: 2, validating: 3, validated: 3, held: 4, resolved: 1,
};

const NEXT_STAGE: Partial<Record<PipelineStage, PipelineStage>> = {
  open: 'scored',
  scored: 'validating',
  validating: 'validated',
  validated: 'resolved',
  held: 'resolved',
};

/** Fresh-detection pool — rotated in as new alerts when the pipeline ticks. */
const DETECTION_POOL: Array<Pick<PipelineAlert, 'asset' | 'technique' | 'source' | 'eventsPerMin' | 'risk'>> = [
  { asset: 'upi-payment-gateway', technique: 'T1110 — Brute Force', source: 'idP sign-in anomaly', eventsPerMin: 34, risk: 88 },
  { asset: 'uhi-mri-archive', technique: 'T1190 — Exploit Public-Facing Application', source: 'internet-facing honeypot', eventsPerMin: 9, risk: 76 },
  { asset: 'scada-grid-north', technique: 'T1569 — Service Execution', source: 'OT protocol anomaly', eventsPerMin: 4, risk: 92 },
  { asset: 'radiology-diagnostics', technique: 'T1078 — Valid Accounts', source: 'VPN lateral movement', eventsPerMin: 2, risk: 71 },
  { asset: 'transformer-telemetry', technique: 'T1059 — Command & Scripting Interpreter', source: 'energy sector IoC feed', eventsPerMin: 18, risk: 83 },
  { asset: 'atms-network-north', technique: 'T1110 — Brute Force', source: 'card-network honeypot', eventsPerMin: 26, risk: 79 },
  { asset: 'core-banking-hub', technique: 'T1190 — Exploit Public-Facing Application', source: 'internet-facing honeypot', eventsPerMin: 61, risk: 94 },
  { asset: 'honeypot-sgp', technique: 'T1071 — Application Layer Protocol', source: 'global honeypot mesh', eventsPerMin: 5, risk: 62 },
];

function buildAlert(id: string, asset: string, stage: PipelineStage, risk: number, technique: string, source: string, eventsPerMin: number): PipelineAlert {
  const n = node(asset);
  return seeded({
    id,
    asset: n.asset,
    sector: n.sector,
    city: n.city,
    country: n.country,
    lat: n.lat,
    lng: n.lng,
    assetCriticality: n.criticality,
    risk,
    technique,
    source,
    eventsPerMin,
    stage,
    stageLabel: STAGE_LABELS[stage],
    validation: stage === 'held' ? 'Validated — NOT exploitable · response held' : stage === 'validated' ? 'Validated — exploitable · response queued' : stage === 'resolved' ? 'Closed by orchestrator' : undefined,
  });
}

/** Mirrors the Command Dashboard's alert board so map + board tell one story. */
function seedAlerts(): PipelineAlert[] {
  return [
    buildAlert('A-1156', 'prod-db', 'scored', 91, 'T1190 — Exploit Public-Facing Application', 'internet-facing honeypot', 48),
    buildAlert('A-0943', 'cloud-storage-1', 'scored', 84, 'T1078 — Valid Accounts', 'idP sign-in anomaly', 12),
    buildAlert('A-0846', 'api-gateway', 'validating', 84, 'T1190 — Exploit Public-Facing Application', 'rate-limited scan burst', 210),
    buildAlert('A-0990', 'finance-app', 'validating', 78, 'T1110 — Brute Force', 'exposed login endpoint', 6),
    buildAlert('A-1045', 'web-app-03', 'validating', 56, 'T1071 — Application Layer Protocol', 'unusual egress beaconing', 0.8),
    buildAlert('A-0874', 'internal-portal', 'held', 34, 'T1190 — Exploit Public-Facing Application', 'internet-facing honeypot', 0.4),
    buildAlert('A-1012', 'email-server', 'resolved', 58, 'T1566 — Phishing', 'email gateway quarantine', 3),
  ];
}

let alerts: PipelineAlert[] = seedAlerts();
let seq = 3000;
let tickCount = 0;
let updatedAt = now;

/* ── Subscriber bus ────────────────────────────────────────────────────── */

type Subscriber = (snap: PipelineSnapshot) => void;
const subscribers = new Set<Subscriber>();

function snapshot(): PipelineSnapshot {
  return { alerts: alerts.map(a => ({ ...a })), updatedAt };
}

function broadcast() {
  updatedAt = Date.now();
  const snap = snapshot();
  for (const cb of subscribers) {
    try { cb(snap); } catch { /* a dead subscriber must not stall the loop */ }
  }
}

export function getPipelineAlerts(): PipelineSnapshot {
  return snapshot();
}

export function subscribePipelineAlerts(cb: Subscriber): () => void {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}

/* ── Lifecycle simulator ─────────────────────────────────────────────── */

function rollStage(a: PipelineAlert) {
  const next = NEXT_STAGE[a.stage];
  a.stageAt = Date.now();
  a.isNew = false;
  if (next) {
    a.stage = next;
    a.stageLabel = STAGE_LABELS[next];
    if (next === 'validated') a.validation = 'Validated — exploitable · response queued';
    if (next === 'held') {
      // A validation run ends exploitable OR not — randomise per alert id.
      if (a.id.charCodeAt(2) % 3 === 0) { a.stage = 'held'; a.validation = 'Validated — NOT exploitable · response held'; a.stageLabel = STAGE_LABELS.held; }
      else { a.stage = 'validated'; a.validation = 'Validated — exploitable · response queued'; a.stageLabel = STAGE_LABELS.validated; }
    }
    if (next === 'resolved') {
      a.stageLabel = a.stage === 'resolved' ? 'Closed' : a.stageLabel;
      a.validation = a.id.charCodeAt(2) % 3 === 0 ? 'Closed — held, not exploitable' : 'Closed — mitigated';
    }
  }
}

function tick() {
  tickCount++;
  const nowMs = Date.now();

  // 1. Advance every alert whose hold has elapsed (staged, all in one pass).
  for (const a of alerts) {
    if (a.stage === 'resolved') continue;
    const heldFor = STAGE_HOLDS[a.stage] * 10_000;
    if (nowMs - a.stageAt >= heldFor) rollStage(a);
  }

  // 2. ~every other tick, a fresh detection surfaces.
  if (tickCount % 2 === 0 && Math.random() < 0.85 && alerts.length < 18) {
    const pool = DETECTION_POOL.filter(p => !alerts.some(a => a.asset === p.asset));
    const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : DETECTION_POOL[Math.floor(Math.random() * DETECTION_POOL.length)];
    const keepFresh = alerts.filter(a => a.stage !== 'resolved' || a.isNew).length;
    if (keepFresh < 14) {
      seq += 1;
      const fresh = buildAlert(`A-${seq}`, pick.asset, 'open', pick.risk, pick.technique, pick.source, pick.eventsPerMin);
      fresh.detectedAt = nowMs;
      fresh.isNew = true;
      fresh.stageLabel = STAGE_LABELS.open;
      alerts = [...alerts, fresh];
    }
  }

  // 3. Sweep old resolved alerts off the board (dimms out, then disappears).
  const cutoff = nowMs - 9 * 60_000;
  alerts = alerts.filter(a => a.stage !== 'resolved' || a.stageAt >= cutoff || a.isNew);
  const longestRemaining = alerts.length > 4 ? 14 : 18;
  if (alerts.length > longestRemaining) alerts = alerts.slice(0, longestRemaining);

  broadcast();
}

// The one interval that makes the whole board feel alive.
const TICK_MS = 10_000;
setInterval(tick, TICK_MS);