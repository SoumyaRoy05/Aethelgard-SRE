# AETHELGARD

## Here is every component in the exact order it runs:
**Target Service**: Your live microservice being monitored.
**Sentinel / Sentry / Prometheus (Detect):** Watches the service and triggers an alert when latency spikes or errors occur.
**Gateway (Ingest):** Receives the alert and logs the incident into PostgreSQL.
**Librarian (Sift):** Parses code with AST + ChromaDB to pinpoint the exact buggy function.
**Architect (Reason):** Uses the local LLM (Ollama) to diagnose the root cause and write a code patch.
**Executor (Validate):** Applies the patch inside an isolated Docker sandbox and tests that latency returns to normal.
**Frontend / GitHub PR (Deliver):** Shows the verified diff and status in your React dashboard (and opens a PR for human sign-off).

## Database(Postgres)

### Incidents
The incidents table tracks every outage from the moment it's detected until it's resolved:

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | `Integer` (Primary Key) | Unique ID for each incident. |
| `source` | `String` | Where the alert came from (`sentinel`, `sentry`, `prometheus`). |
| `endpoint` | `String` | The failing route/URL (e.g., `http://127.0.0.1:8000/health`). |
| `observed_latency_ms` | `Float` | Measured response time during the spike (e.g., `1245.5`). |
| `z_score` | `Float` | Statistical severity (σ\\sigmaσ above normal baseline). |
| `status` | `String` | Lifecycle state: `DETECTED` →\\rightarrow→ `PATCHING` →\\rightarrow→ `VERIFIED` / `FAILED`. |
| `created_at` | `DateTime` | Timestamp when the incident started (used for sorting & MTTR). |

It links 1-to-many with remediations (incident_id foreign key), so you can see every AI fix attempt for a given incident.

### Remediations
The remediations table stores every AI-generated root cause and code patch for an incident:

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | `Integer` (Primary Key) | Unique ID for each fix attempt. |
| `incident_id` | `Integer` (Foreign Key) | Links to `incidents.id` so we know which outage this fixes. |
| `file_path` | `String` | Exact file isolated by Librarian (e.g., `app/main.py`). |
| `root_cause` | `Text` | AI Architect's diagnosis of what caused the bug. |
| `diff_before` | `Text` | Original buggy code snippet to be replaced. |
| `diff_after` | `Text` | AI-synthesized non-blocking replacement code. |
| `llm_model` | `String` | Model that generated the patch (e.g., `qwen2.5-coder:7b`). |
| `created_at` | `DateTime` | Timestamp when the patch was created. |

It links 1-to-many with sandbox_runs (remediation_id foreign key) to track whether that specific patch passed or failed in Docker.

### Sandbox_runs
The sandbox_runs table records the Docker/sandbox verification result for each AI patch:

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | `Integer` (Primary Key) | Unique ID for each sandbox test run. |
| `remediation_id` | `Integer` (Foreign Key) | Links to `remediations.id` (the exact patch being tested). |
| `passed` | `Boolean` | `True` if the patch built and normalized latency; `False` otherwise. |
| `post_fix_latency_ms` | `Float` | Measured latency after applying the patch (e.g., `38.4`). |
| `logs` | `Text` | Container build/test output or error details if it failed. |
| `created_at` | `DateTime` | Timestamp when the sandbox check finished. |

This is your "Trust Engine" proof—showing whether a patch actually fixed the issue before a human merges it.