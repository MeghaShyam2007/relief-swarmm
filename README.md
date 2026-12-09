# ReliefSwarm

ReliefSwarm is a mission-control prototype for coordinating emergency supplies and deliveries across Telangana. It brings weather signals, village needs, stock, fleet readiness, route risk, and human safety approvals into one guided response experience. It uses Next.js App Router; the dependency is on the maintained Next.js 15 security-fixed line because the requested Next.js 14 line currently reports critical security advisories.

## Solution

The app runs without API keys. Its demo uses deterministic Telangana data: 30 district/village locations, 6 warehouses, 10 shelters, 15 vehicles, 40 help requests and 12 supply types. The server attempts Open-Meteo and falls back to a small checked-in weather snapshot if the service is unavailable. Routing and agent decisions have rule-based fallbacks. Demo labels identify simulated values and fallback modes.

Assumptions: this is a judge-ready local prototype, not a production dispatch service. Scenario counters and the baseline comparison are calculated from the small demo model; the screen labels the comparison illustrative. The approval queue, request tracking, audit view, and kill switch are in-memory demo interactions. Authentication is represented by Judge Mode and role views, not a production identity provider. Do not use this prototype to direct real emergency operations.

## Architecture

```mermaid
flowchart LR
  UI[Next.js Mission Control] --> API[Next.js API routes]
  API --> WX[Open-Meteo]
  WX -->|timeout or unavailable| SNAP[Checked-in weather snapshot]
  UI --> SEED[Telangana seed data]
  AG[Specialist agent policies] --> BUS[Shared message bus]
  BUS --> SSE[Realtime subscription seam]
  AG --> ROUTE[Road trust and route scoring]
  API --> AUDIT[SHA-256 audit chain]
```

## Agents

Commander coordinates; Sentinel monitors hazards; Medic triages demand; Quartermaster matches supplies; Convoy offers vehicles; Pathfinder scores routes; Broker resolves bids; Guardian can veto unsafe actions. The theater shows public negotiation. Agent contracts and deterministic fallback helpers live in `agents/policy.ts`; the shared bus is in `lib/bus`.

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. No key is required for the demo. `npm test` runs the scoring checks and `npm run build` builds the app.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Optional Gemini provider key for future server-side LLM integration |
| `ANTHROPIC_API_KEY` | Optional Anthropic provider key |
| `OPENAI_API_KEY` | Optional OpenAI provider key |
| `DATABASE_URL` | Reserved data-layer connection; current demo state is in memory |
| `AUTH_SECRET` | Reserved production session signing secret |
| `AUDIT_SIGNING_SECRET` | Reserved production audit signing secret |
| `SUPABASE_URL` | Optional future Supabase endpoint |
| `SUPABASE_ANON_KEY` | Optional future Supabase public key; never put service secrets in client code |

LLM keys are documented as extension points. This build uses rule-based responses and does not yet send prompts to an LLM.

## Guided demo script

Select **Watch demo**. The guided sequence moves through weather/hazard detection; triage and agent negotiation; competition for the final insulin batch; Guardian's unsafe-route veto and safe-route comparison; TRK-07 breakdown and reallocation; and computed swarm versus baseline impact. It ends on Impact & Analytics. **Ask the Swarm** opens with Ctrl/Cmd+K. The Help Portal shows request tracking, language selection, voice/GPS affordances and an SMS fallback. The seeded prompt injection is flagged and isolated in Incoming requests.

## Security notes

The demo isolates the injected citizen text in the request list; it is not used as agent instructions. Risky action approvals and a kill-switch interaction are shown in the UI. `lib/audit/chain.ts` provides an append-only hash-chain primitive and `/api/audit` integrity response. This prototype does not claim production authentication, durable storage, rate limiting, CSP, per-route RBAC, SMS delivery, photo/QR proof, SSE transport, LLM schema enforcement, or real vehicle telemetry. Those require deployment-specific services and hardening before production use.

## Requirements map

| Requirement | Demonstration | Main files |
| --- | --- | --- |
| R1 Weather | Regional map conditions and hazard overlay; `/api/weather` attempts Open-Meteo and serves cached fallback | `app/page.tsx`, `app/api/weather/route.ts`, `lib/weather/snapshot.ts` |
| R2 Vehicles | Fleet Tracker with status, fuel/load and simulated movement | `app/page.tsx`, `lib/seed.ts` |
| R3 Supplies | Inventory table, expiry and demand runway | `app/page.tsx`, `lib/seed.ts` |
| R4 Routes | Fastest/safest comparison, segment trust, Guardian policy | `app/page.tsx`, `lib/logic.ts`, `lib/routing/route.ts` |
| R5 Coordination | Guided dispatch storyline, approvals, breakdown recovery and kill switch | `app/page.tsx`, `agents/policy.ts` |
| R6 Agents | Eight specialist identities, public negotiation and shared bus seam | `app/page.tsx`, `agents/policy.ts`, `lib/bus/bus.ts` |

## Project layout

`app/` contains pages and API handlers; `agents/` contains specialist policy contracts; `lib/bus`, `lib/weather`, `lib/routing`, and `lib/audit` contain reusable service logic; `components/map` and `components/swarm` are reserved for extracted UI modules; `tests/` contains deterministic allocation, equity, and route scoring checks.
