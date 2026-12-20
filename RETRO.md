# Week Retro

## 1. The hardest bug you hit

The hardest bug in the reviewed implementation was not a crash but a misleading persistence and state path. The plain-English parser appeared to be part of the save flow, and the implementation also used different session-storage names for lead data: `meterline-lead` in `RecommendationCard` and `Token Analyzer-lead` in `Home`.

I suspected that parsing could silently save data or that lead details would fail to survive report creation. I traced the actual request path instead of relying on component names or UI labels. In `PlainEnglishInput.tsx`, I confirmed that submission calls only `/api/parse-workload`, while `Home.tsx` moves complete workloads into `sessionStorage` and navigation state. In `RecommendationCard.tsx`, report, workload, and lead creation happen later on the results page. Searching the repository showed the separate lead keys and the absence of a shared key.

What worked was following the data from the browser input to FastAPI and then to SQLAlchemy models. I also checked `llm_parser.py`, `workload.py`, `reports.py`, and `leads.py` to distinguish parsing, calculation, temporary state, and persistence. The result was a clear finding: plain-English text is not stored by the parser, but complete workloads can be saved later through explicit API calls.

This was more of a correctness and observability bug than an exception-driven bug. The documentation needed to describe the real flow accurately, and the implementation still needs one consistent lead-storage contract. The key lesson was to verify every persistence claim at the database boundary instead of inferring it from the UI.

## 2. A decision you reversed

I initially reversed an assumption that the plain-English screen should be documented as a database write flow. When I first saw the parser UI and workload form together, it was reasonable to assume both actions persisted data. The request-by-request code disproved that assumption.

What changed my mind was `PlainEnglishInput.tsx`, which posts only to `/api/parse-workload`, and `llm_parser.py`, which returns parsed Pydantic objects and never receives a database session. `sessionStorage` in `Home.tsx` confirmed that parsed results remain browser state until the results flow saves a report. The WorkloadForm is the separate explicit database-save path through `/api/workloads`.

I therefore reversed the architecture description and wrote the plain-English flow as parse-first, display-and-navigate-second, with persistence only when the user later creates or saves a report/workload. I also documented the lead-key inconsistency instead of presenting it as correct behavior.

## 3. How the intake prompt evolved

The plain-English workload input accepts a free-form description rather than a fixed form. An early, weak description such as "Add GPT-4o" broke the useful early version because it omitted monthly requests and token counts. The parser could return the model name, but the results path correctly filtered it out unless provider, model, and all three numeric fields were complete.

I improved the workflow by making missing values explicit: the UI marks inferred values separately, the schema allows null usage fields, and complete workloads are required before navigation. The local parser also supplies documented defaults for an entirely generic workload, but the system distinguishes inferred values with `inferred=true`.

The practical intake now should include the provider or model, monthly request volume, input tokens per request, and output tokens per request. It should clearly separate unsupported assumptions from user facts. A robust next version would use a prompt that asks clarifying questions instead of silently filling every missing field, plus a short maximum input length and a retryable, schema-validated response.

## 4. How I used AI coding tools

I used the Copilot coding assistant inside VS Code, the repository's Git history, PowerShell, ripgrep, and targeted file views. Copilot was helpful for reviewing multiple files, producing a Mermaid architecture diagram, and translating the observed request flow into documentation. Git and ripgrep were the authority when validating whether persistence and key mismatches actually existed.

I did not trust AI output on database behavior or hidden configuration without checking source code. I checked the API routers, SQLAlchemy models, frontend HTTP calls, environment loading, and session-storage usage directly. I also did not assume a tool result was correct until it matched the repository implementation.

One time an AI-generated interpretation could have been wrong was the initial assumption that the plain-English parser stored workloads in MySQL. The code search caught this: `parse_workload_description` returns Pydantic values and does not use a database session, and `PlainEnglishInput` calls only the parse endpoint. I changed the result to document browser state and explicit save endpoints instead.

## 5. Self-rating

- **Discipline: 8/10.** I worked from repository evidence, marked uncertain results explicitly, and avoided presenting inferred work as committed history.
- **Code quality: 7/10.** The reviewed code is modular and typed, but there are configuration and state-consistency issues that need cleanup.
- **Design sense: 8/10.** The system is clearly separated into React, FastAPI, and SQL-backed features, and the public-report flow exposes only appropriate fields.
- **Problem-solving: 8/10.** I followed concrete request and data paths rather than stopping at a UI symptom.
- **Product thinking: 7/10.** The product has a useful parser, reporting flow, and sharing experience, but it should improve idempotency, error handling, and lead capture consistency.
