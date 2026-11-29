<div align="center">

# VIGILANTX

### Autonomous 6-Layer Threat Defense & Global OSINT Platform

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Docker](https://img.shields.io/badge/Docker_Compose-Unified_Stack-2496ED?style=for-the-badge&logo=docker&logoColor=white)](docker-compose.yml)

<img src="https://media0.giphy.com/media/ELham0Mveox9e/giphy.gif" width="440" alt="Global cyber threat telemetry pulse" />

</div>

---

**VigilantX** unifies a **Command Dashboard** (six-layer autonomous detection, AI risk scoring, cyber-range validation, and response orchestration) with **`vigilantx-intel`** (a real-time GPU-accelerated OSINT & RECON engine) behind a single Nginx reverse proxy.

## Command Dashboard Walkthrough

<p align="center">
  <img src="docs/dashboard-demo.gif" width="900" alt="VigilantX Command Dashboard walkthrough" />
</p>

---

## Architecture

```text
                    ┌───────────────────────────────────────────┐
  Browser (:3000) ──┤  Nginx Reverse Proxy (nginx/nginx.conf)   │
                    └─────────────┬───────────────┬─────────────┘
                                  │ /             │ /intel/
                                  ▼               ▼
                    ┌──────────────────┐   ┌───────────────────────────┐
                    │ Command Dashboard│   │ vigilantx-intel (Next.js) │
                    │ Next.js 16 +     │   │ MapLibre GL, Satellites,  │
                    │ Zyron AI (API)   │   │ Aviation, CCTV, Markets,  │
                    └──────────────────┘   │ Conflict Zones, IOCs      │
                                           └─────────────┬─────────────┘
                                                         │ :4000
                                                         ▼
                                           ┌───────────────────────────┐
                                           │ vigilantx-intel-scanner   │
                                           │ Express 5 + OpenSanctions │
                                           │ OFAC SDN & Wikidata Graph │
                                           └───────────────────────────┘
```

### Detection & Response Pipeline Layers

| Route | Layer | Description |
| --- | --- | --- |
| `/dashboard` | **Command Dashboard** | Executive KPI metrics, active threat source ranges, and live pipeline activity feed |
| `/alerts` | **Alert Triage** | Kanban & list triage workflow (`Open` → `Triaged` → `In Progress` → `Validated` → `Resolved`) with detail drawer |
| `/siem` | **SIEM Ingestion** | Telemetry stream health, event volume, and normalization monitoring |
| `/detection` | **Threat Detection (IDS)** | MITRE ATT&CK-mapped detection rules and match volume |
| `/zyron` | **Zyron AI Risk** | Server-side AI risk scoring (`0–100`) and natural-language analyst chat via OmniRoute (`/api/zyron/score`, `/api/zyron/chat`) |
| `/cyber-range` | **Cyber Range** | Automated exploitability validation before firing production responses |
| `/response-log` | **Orchestrator** | Automated containment & response execution audit trail |
| `/intel` | **OSINT Engine** | Live flights, satellites, earthquakes, CCTV feeds, conflict zones, crypto/sanctions & malware IOCs (`vigilantx-intel/`) |

---

## Quick Start

### Option 1: Unified Docker Stack (Recommended)

```bash
cp .env.example .env
# Fill OMNIROUTE_API_KEY (and optional SCANNER_KEY) in .env
docker compose up -d --build
```

Open **http://localhost:3000** (`/` for Command Dashboard, `/intel/` for OSINT Engine, `:4000` for scanner API).

### Option 2: Local Development

```bash
# Terminal 1 — Command Dashboard (:3000)
cp .env.example .env.local
npm install
npm run dev

# Terminal 2 — OSINT Engine (:3002, basePath /intel)
cd vigilantx-intel
cp .env.example .env.local
npm install
npm run dev -- -p 3002
```

---

## Verification

```bash
# Command Dashboard lint
npm run lint

# OSINT Engine unit test suite (Vitest)
cd vigilantx-intel && npm test
```

> **Security:** Never commit `.env` or `.env.local` files. All OmniRoute AI calls execute server-side only inside Next.js API routes (`src/lib/omniroute.ts`). See [vigilantx-intel/SECURITY.md](vigilantx-intel/SECURITY.md) for responsible defensive usage guidelines.
