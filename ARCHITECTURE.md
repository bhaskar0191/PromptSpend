# PromptSpend Architecture

## System Overview

```mermaid
flowchart LR
    U[Authenticated user] --> F[React + Vite frontend]

    F -->|Plain-English description| P[POST /api/parse-workload]
    F -->|Complete workload| C[POST /api/calculate]
    F -->|Complete workload| R[POST /api/recommendations]
    F -->|Save workload| W[POST /api/workloads]

    P --> L{OPENAI_API_KEY set?}
    L -->|Yes| O[OpenAI compatible chat completion]
    L -->|No| H[Local deterministic fallback parser]
    O --> LLM[Validated parsed workloads]
    H --> LLM

    C --> PE[Pricing engine]
    R --> ME[Recommendation engine]
    PE --> X[Monthly cost and annual savings]
    ME --> Y[Recommended models]

    F -->|Create report| DBR[POST /api/reports]
    F -->|Save report workloads| W
    F -->|Save lead| DL[POST /api/leads]

    DBR --> DB[(MySQL or configured SQL database)]
    W --> DB
    DL --> DB

    DBR --> SID[Share ID]
    SID --> PUB[GET /api/reports/public/:shareId]
    PUB --> DB
    DB --> PUB
    PUB --> F
```

## Data Flow

### 1. Plain-English workload

1. The user enters a description in `PlainEnglishInput`.
2. The frontend sends `description` to `POST /api/parse-workload`.
3. The FastAPI backend calls `parse_workload_description`.
4. If `OPENAI_API_KEY` is configured, the backend asks `OPENAI_MODEL` (default `gpt-4o-mini`) for JSON containing one or more workloads.
5. Pydantic validates the response. If no API key is configured, a deterministic local fallback parser infers provider, model, and usage values.
6. The frontend keeps parsed workloads in React state and, if every required numeric field exists, writes them to `sessionStorage` and opens `/results`.

Plain-English parsing does not write to the database.

### 2. Cost and recommendation calculations

1. The results page reads workloads from navigation state or `sessionStorage`.
2. `POST /api/calculate` calculates:
   - monthly current cost;
   - monthly optimized cost;
   - annual savings.
3. `POST /api/recommendations` identifies the recommended model for every workload.
4. Both operations run in deterministic backend Python code. They do not call an LLM.
5. The pricing engine multiplies monthly input and output tokens by model-specific per-million-token rates and rounds totals to cents.

### 3. Report creation and sharing

1. `RecommendationCard` calculates costs and creates a report through `POST /api/reports`.
2. It creates a workload row for each workload through `POST /api/workloads`, linking each row to the report.
3. It creates or updates a lead record with the authenticated user email and any lead details available under the `meterline-lead` session-storage key.
4. The frontend stores the report/share ID in `sessionStorage` to avoid recreating the report for the same workload set.
5. The public share link resolves through `GET /api/reports/public/:shareId`.
6. Public responses include report totals and public workload fields, without lead or authenticated-user details.

### 4. Manual workload entry

The manual workload form sends the same workload payload directly to `POST /api/workloads`. It can optionally link the workload to an existing report. Duplicate workload submissions with the same report and usage fields are reused instead of inserted again.

## Stack and Rationale

| Area | Technology | Why it was chosen |
|---|---|---|
| Frontend | React 19, TypeScript, Vite | Typed component development, fast local builds, a responsive SPA, and a straightforward protected-route experience |
| Styling | Tailwind CSS 4 | Utility-first styling for a small application with repeated card and form patterns |
| Frontend HTTP | Axios | Simple JSON requests and consistent response/error handling |
| Charts | Recharts | React-native visualization for cost and savings views |
| Routing | React Router | SPA navigation and protected application routes |
| Backend | Python, FastAPI | Fast API development, automatic OpenAPI docs, dependency injection, and native Pydantic validation |
| Database access | SQLAlchemy 2 | Database abstractions, sessions, relationships, migrations support, and MySQL compatibility |
| Database | MySQL 8 by default; SQLite supported through `DATABASE_URL` | MySQL provides persistent relational storage; SQLite is convenient for local development and tests |
| Auth | JWT and bcrypt | Stateless API authentication with password hashing |
| LLM parsing | OpenAI SDK | Structured JSON workload extraction; the default model is `gpt-4o-mini` |
| Deployment shape | Separate Vite and FastAPI processes | Independent frontend/backend development and clear API boundaries |

## LLM Cost and Latency Controls

The application uses an LLM only for converting plain-English text into structured workloads. Cost and latency are bounded through the following measures:

- **Fallback parser:** if `OPENAI_API_KEY` is absent, no external LLM request is made.
- **Small model default:** `OPENAI_MODEL` defaults to `gpt-4o-mini`.
- **Deterministic calculations:** cost, savings, and model recommendation endpoints do not invoke the LLM.
- **Structured output:** the model is asked for JSON and the result is validated with Pydantic.
- **Input boundary:** the plain-English request requires a non-empty description.
- **Frontend UX:** a submit/loading state disables repeated parsing while a request is active.
- **Graceful failures:** provider, empty-response, JSON, and validation failures return clear API errors.
- **Inference visibility:** parsed values that are estimated are marked `inferred=true`, so the UI can distinguish guesses from user-provided data.

The current implementation does not yet enforce a request timeout, retry policy, token limit, LLM response cache, or provider budget. These should be treated as required hardening before high-volume production use.

## Scaling to 10,000 Reports per Day

Ten thousand reports per day is roughly 7 reports per minute on average, or 420/hour, but bursts and public-report reads can exceed that average. The implementation can start with MySQL and FastAPI, but should evolve in the following ways.

| Priority | Current limitation | Recommended change | Why |
|---|---|---|---|
| High | Report creation performs several sequential HTTP calls | Add one backend transaction/job for report, workloads, and lead creation | Reduces partial reports and round trips |
| High | No idempotency key for report creation | Accept an idempotency key derived from the workload set/request | Prevents duplicate reports after retries |
| High | Lead storage uses inconsistent session keys | Standardize on one lead-storage key or remove frontend lead state in favor of the report request | Ensures company, role, and spend-band details reach lead capture reliably |
| High | LLM calls have no timeout, retry limit, or budget | Add provider timeouts, limited retries, model allowlisting, input caps, per-user/project quotas, and spend alerts | Makes cost and latency predictable |
| High | Cost/recommendation logic is repeated | Keep a versioned pricing/recommendation service and cache immutable workload calculations | Improves consistency and reduces database/API work |
| High | Public report reads query MySQL directly | Add read caching for public reports and invalidate it when a report changes | Removes repeated database and workload joins |
| Medium | Database writes have no migration workflow in application startup only | Use Alembic migrations and move index/constraint changes out of startup | Makes schema upgrades safe and repeatable |
| Medium | Database and app are tightly coupled | Deploy stateless API instances behind a load balancer; use one managed MySQL cluster | Allows horizontal backend scaling |
| Medium | Session storage is browser-local | Keep only transient UI state in `sessionStorage`; make report creation server-authoritative | Prevents browser state loss and duplicate creation across devices |
| Medium | Polling-independent frontend calls | Batch result requests or expose a single report-generation endpoint | Reduces request fan-out and latency |
| Medium | No background queue | Move expensive or noncritical writes and notifications to a queue/worker | Absorbs bursts without blocking the user |
| Medium | Public report SVG is generated for every request | Cache generated SVG and add CDN caching or object storage | Improves public-link and social-preview latency |
| Medium | No production observability | Add structured logs, request metrics, traces, database slow-query monitoring, and LLM cost/latency metrics | Provides capacity and failure visibility |
| Medium | Public links are random but not necessarily access-controlled | Keep public sharing explicit and consider expiration or revocation | Limits unintended report exposure |

For 10,000 reports/day, the first infrastructure target would be one or more stateless FastAPI instances, a managed MySQL database with appropriate indexes on `share_id` and `report_id`, Redis caching for public reports/calculations, and a queue for post-report work. The report generation endpoint should be idempotent and should use one database transaction for the report and workload rows. Public GET requests should be cacheable and should not query lead data.
