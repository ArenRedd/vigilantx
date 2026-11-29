<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Zyron AI / AI features

Before implementing or editing any AI-facing feature (scoring, rationale copy,
natural-language UI text, or anything that talks to OmniRoute), read
`docs/zyron-agent-skill.md`. It defines the Zyron AI persona, the scoring input
contract, the strict-JSON output contract, tone, and the hard constraint that
no underlying model or vendor name ever appears in code, UI copy, or output.

Rules that must keep holding:
- OmniRoute calls happen server-side only, through a Next.js route handler
  (`src/app/api/`), via the thin client in `src/lib/omniroute.ts`. Never call
  OmniRoute from client-side code and never import `server-only` modules into a
  client component.
- The API key lives only in env (`OMNIROUTE_API_KEY`); `.env.local` is
  gitignored. Placeholders go in `.env.example`, never real secrets.
- Model/routing choice is env-driven (`OMNIROUTE_MODEL`), never hardcoded.
