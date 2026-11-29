# VigilantX — Threat Defense & OSINT Platform · Architecture

> Companion document to the interactive diagram in [architecture.html](architecture.html). Open `architecture.html` in a browser (`xdg-open architecture.html` on Linux, `open architecture.html` on macOS) to step through every flow interactively.

## Overview

VigilantX combines a **six-layer autonomous SOC pipeline** (`SIEM` → `IDS` → `Zyron AI` → `Cyber Range` → `Orchestrator`) with **`vigilantx-intel`**, a MapLibre GL OSINT situational awareness engine backed by an Express 5 sanctions/entity scanner (`vigilantx-intel-scanner`).

## Deployment Modes

| Mode | Toggle Key | Behavior |
| --- | --- | --- |
| **Local Dev** | `local` | Runs the Command Dashboard (`next dev` on `:3000`) and `vigilantx-intel` (`:3002/intel` via `NEXT_PUBLIC_INTEL_BASE`) directly on `127.0.0.1`, calling OmniRoute on `127.0.0.1:20128/v1`. |
| **Docker Compose** | `compose` | Runs `nginx:alpine` on `:3000` as the single entrypoint routing `/` → `dashboard:3000` and `/intel/` → `vigilantx-intel:3000`, with `vigilantx-intel-scanner` on `:4000` and OmniRoute via `host.docker.internal:20128/v1`. |

## Components

| ID | Component | Role | Tech / Module |
| --- | --- | --- | --- |
| `analyst` | SOC Analyst | SOC Analyst | Browser · React 19 UI (`http://localhost:3000`) |
| `gateway` | Dashboard App / Nginx Proxy | Gateway / Services | Next.js 16 App Router (`local`) or `nginx/nginx.conf` (`compose`) |
| `intel_ui` | vigilantx-intel | Gateway / Services | Next.js 16 + MapLibre GL (`vigilantx-intel/`, `basePath: /intel`) |
| `siem_ids` | SIEM & IDS Layer | SIEM / IDS | `/siem`, `/detection`, MITRE ATT&CK rules (`src/lib/alerts.ts`) |
| `pipeline` | Pipeline & Range | Gateway / Services | Alert Kanban, Cyber Range validation, Response Log (`src/lib/pipeline.ts`) |
| `zyron_api` | Zyron AI Route | Gateway / Services | Server-only route handlers `/api/zyron/score` and `/api/zyron/chat` (`src/lib/omniroute.ts`) |
| `scanner` | RECON Scanner | AI / RECON | `vigilantx-intel/intel/server.js` (Express 5 on `:4000`) |
| `feeds` | OSINT & SDN Feeds | OSINT Feeds | OpenSanctions OFAC SDN CSV, Wikidata SPARQL, aviation/satellite/IOC feeds |
| `omniroute` | OmniRoute Gateway | AI / RECON | OpenAI-compatible `/v1/chat/completions` endpoint configured via `OMNIROUTE_MODEL` & `OMNIROUTE_API_KEY` |

## Flows

### 1. Zyron AI Risk Score (`POST /api/zyron/score`)
1. **SOC Analyst → Dashboard App:** Triggers scoring on an open alert (`A-1156` on `prod-db`).
2. **Dashboard App → Zyron AI Route:** Routes to the server-only Next.js handler (`docs/zyron-agent-skill.md` system prompt).
3. **Zyron AI Route → OmniRoute Gateway:** Sends alert contract (`id`, `asset`, `technique`, `source`, `eventFrequency`, `assetCriticality`) with `OMNIROUTE_API_KEY`.
4. **OmniRoute Gateway → Zyron AI Route:** Returns strict JSON `{ "risk_score": 0–100, "rationale": "..." }`.
5. **Zyron AI Route → Pipeline & Range:** Updates the alert card and severity dot on `/alerts`.
6. **Pipeline & Range → SOC Analyst:** Renders the updated score and rationale in the Alert Detail Drawer.

### 2. Grounded AI Chat (`POST /api/zyron/chat`)
1. **SOC Analyst → Dashboard App:** Submits a natural-language question in `ZyronChat`.
2. **Dashboard App → Zyron AI Route:** Dispatches the chat turn server-side.
3. **Zyron AI Route → Pipeline & Range:** Calls `buildPipelineGroundingBlock()` in `src/lib/pipeline.ts`.
4. **Pipeline & Range → Zyron AI Route:** Injects factual stage totals and alert details so the model never hallucinates state.
5. **Zyron AI Route → OmniRoute Gateway:** Streams `/v1/chat/completions` (`stream: true`).
6. **OmniRoute Gateway → SOC Analyst:** Streams `text/event-stream` deltas back to the browser UI.

### 3. 6-Layer Detection & Cyber Range
1. **SIEM & IDS Layer → Pipeline & Range:** Telemetry normalization and MITRE rule matches generate triage alerts.
2. **Pipeline & Range → Zyron AI Route:** Prioritizes alerts on a `0–100` risk scale.
3. **Zyron AI Route → Pipeline & Range:** Cyber Range validates exploitability before containment runs.
4. **Pipeline & Range → Pipeline & Range:** Orchestrator applies the validation gate (`Exploitable` vs `Hold`) and logs containment actions.
5. **Pipeline & Range → SOC Analyst:** Updates `/dashboard`, `/alerts`, `/cyber-range`, and `/response-log`.

### 4. OSINT Map & Sanctions Recon (`/intel`)
1. **SOC Analyst → Dashboard App:** Opens Global Threat Map (`/intel`).
2. **Dashboard App → vigilantx-intel:** Serves or proxies `/intel/`.
3. **vigilantx-intel → RECON Scanner:** Queries `GET /resolve` on port `4000` (authenticated via `SCANNER_KEY`).
4. **RECON Scanner → OSINT & SDN Feeds:** Fetches OpenSanctions OFAC SDN CSV (24h memory graph) and Wikidata SPARQL over an SSRF-allowlisted fetch layer.
5. **OSINT & SDN Feeds → RECON Scanner:** Returns matched entities and sanctions flags.
6. **RECON Scanner → vigilantx-intel:** Returns enriched RECON dossier JSON.
7. **vigilantx-intel → SOC Analyst:** Renders live WebGL layers (aviation, satellites, CCTV, conflicts, malware IOCs, sanctions badges).
