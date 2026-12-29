# Docly — Project Memory & Session Context (`MEMORY.md`)

![Docly Living Session Memory Card](assets/memory-status-card.svg)

| Session Metadata | Value |
| :--- | :--- |
| **Last Updated** | `2026-12-29` |
| **Current Phase** | `Phase 1: Project Setup & Infrastructure` |
| **Overall Progress %** | `0%` (`0 / 54` tasks completed in `docs/TASKS.md`) |
| **Project Status** | `Initialized — Documentation Single Source of Truth Established` |

---

## 1. Current Status

- [x] Core `docs/` engineering baseline authored (`PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, `MEMORY.md`) plus visual SVG cards in `docs/assets/`.
- [x] Existing feature screenshots (`docs/screenshots/01..10*.png`) documented in root `README.md`.
- [ ] Phase 1 implementation & baseline verification tasks (`T-01`..`T-05`) tracked cleanly at `0%` starter baseline for active sprint execution.
- [ ] Automated backend/frontend verification suite (`tests/`, CI lint/build checks) awaiting Phase 10 execution.

---

## 2. Completed Tasks

| # | Task | Completed On | Notes |
| :-: | :--- | :---: | :--- |
| — | *None marked completed in `TASKS.md` yet (initialized at `0%` baseline).* | — | Refer to `docs/TASKS.md` to start checking off `T-01` upward as tasks pass DoD. |

---

## 3. In Progress

| # | Task | Started On | Expected Completion | Notes |
| :-: | :--- | :---: | :---: | :--- |
| — | *No active sprint tasks currently marked In Progress.* | — | — | Pick `T-01` / `T-02` next to begin Phase 1 tracking. |

---

## 4. Upcoming Tasks

- **`T-01`**: Audit and lock folder structure parity against `docs/ARCHITECTURE.md`.
- **`T-02`**: Reconcile `EMBEDDING_DIMENSION` across `.env.example`, `backend/app/core/config.py`, and `DocumentChunk.embedding` (`384` vs `1536`).
- **`T-03`**: Verify Docker Compose startup cleanly across `postgres`, `redis`, `qdrant`, `minio`, `backend`, `celery-worker`, `celery-beat`, and `frontend`.
- **`T-44` / `T-46`**: Stand up automated `pytest` tests and a live RAG grounding / faithfulness evaluation harness in `tests/`.

---

## 5. Important Context

- **Dual Branding in Repo Identifiers:** User-facing product is **Docly** (`AI Research & Documental Intelligence Platform`, theme storage key `docly_theme`), while several internal package names, container prefixes, PostgreSQL DB names, and Qdrant collection names retain the earlier **`cognidoc`** identifier (`cognidoc-postgres`, `cognidoc_db`, `cognidoc_embeddings`, `cognidoc-documents`). Preserve these consistently or migrate intentionally via Alembic + `.env`.
- **Dual AI Execution Path:** Embeddings (`all-MiniLM-L6-v2`) and RAG chat streaming (`Qwen/Qwen2.5-0.5B-Instruct` with `do_sample=False`) run locally on CPU without external keys; Groq (`openai/gpt-oss-120b` in `config.py`) and Gemini powers summaries, mind maps, infographics, comparisons, and translations with local fallbacks.
- **Zustand Client Store (`frontend/src/lib/store.ts`):** Holds auth tokens (`access_token`), theme toggle (`docly_theme`), `activeDoc`, `activeChat`, `targetCitationPage` (used by `[Page N]` jump badges), plus session caches `mindMapCache` and `infographicCache`.
- **Existing Untracked Workspace Artifacts:** Local root currently holds generated `.docx`/`.pdf` project reports, diagram generators, and report PNGs outside `docs/`—follow `docs/RULES.md` and avoid staging unrelated untracked files into commits.

---

## 6. Known Issues

| ID | Issue Summary | Location | Severity | Planned Fix |
| :-: | :--- | :--- | :---: | :--- |
| `KI-01` | **Embedding Dimension Discrepancy (`384` vs `1536`):** `config.py` sets `EMBEDDING_DIMENSION=384` (`all-MiniLM-L6-v2`), whereas `.env.example` specifies `EMBEDDING_DIMENSION=1536` and `DocumentChunk.embedding` uses `Vector(1536)`. | `backend/app/core/config.py`, `.env.example`, `backend/app/models/document.py` | High | Standardize dimension config or add migration (`T-02`). |
| `KI-02` | **Missing Live `genai` Import in Comparison Service:** `import google.generativeai as genai` is commented out on line 1 while referenced when `GEMINI_API_KEY` is configured. | `backend/app/services/comparison_service.py` | Medium | Restore/migrate SDK import & test fallback cleanly (`T-28`). |
| `KI-03` | **No Runtime RAG Faithfulness Evaluator / Automated `tests/` Suite:** Grounding metrics reported in project documentation (`96.4%`) are not yet computed at runtime or tested automatically in `tests/`. | `backend/app/services/rag_service.py`, `tests/` | Medium | Implement `pytest` suite & automated grounding evaluation harness (`T-44`–`T-46`). |
| `KI-04` | **Hardcoded Domain/Title Keywords in Local Summary Fallback Query:** `generate_document_summary` queries `"art painting sculpture theater..."` for chunk sampling when summarizing arbitrary docs. | `backend/app/services/rag_service.py#L924` | Low | Replace with generic structural/head-mid-tail sampling or summary-agnostic query (`T-21`). |

---

## 7. Decisions & Notes

- **2026-12-29 — Single Source of Truth Docs & Visual Cards:** Adopted `docs/` containing all 6 core specifications (`PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, `MEMORY.md`) paired with standalone `.svg` visual cards in `docs/assets/` so cards render natively in both GitHub Markdown and local IDE previews.
- **2026-12-29 — 0% Task Tracking Initialization:** Initialized `TASKS.md` (`54` tasks across `12` phases) and `MEMORY.md` at `0%` so future development sprints can track formal Definition-of-Done verification against the existing codebase systematically.
- **Design System Ground Truth:** Dark theme uses `#300039` background, `#2b2249` glass cards, `#5d429f` primary violet, `#f9f9fb` text, `0.75rem` border radius, and `Inter` typography matching `frontend/src/app/globals.css`.

---

## 8. Useful Links

- **Product Requirements:** [docs/PRD.md](PRD.md)
- **System Architecture:** [docs/ARCHITECTURE.md](ARCHITECTURE.md)
- **Design System:** [docs/DESIGN.md](DESIGN.md)
- **Development Rules:** [docs/RULES.md](RULES.md)
- **Task Breakdown:** [docs/TASKS.md](TASKS.md)
- **Repository Overview:** [../README.md](../README.md)
- **Deployment Guide:** [../DEPLOYMENT_GUIDE.md](../DEPLOYMENT_GUIDE.md)
- **Kubernetes Guide:** [../k8s/README.md](../k8s/README.md)

---

## 9. Next Steps

1. Resolve **`KI-01`** (`EMBEDDING_DIMENSION` alignment across `.env.example`, `config.py`, and `document.py`) and **`KI-02`** (`comparison_service.py` `genai` import / Groq migration).
2. Execute Phase 1 verification (`T-01`–`T-05`) and run Docker Compose smoke tests (`T-51`).
3. Stand up `tests/` automated test suite (`T-44`–`T-48`) covering Auth/RBAC, ingestion, chunk isolation, and live RAG faithfulness evaluation.
4. Update task statuses in `docs/TASKS.md` and log every completed milestone here at session end.

---

## 10. Change Log

| Date | Author | Summary |
| :--- | :--- | :--- |
| `2026-12-29` | Group G11 / AI Architect | Initialized `docs/MEMORY.md` alongside `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, and 9 SVG showcase cards in `docs/assets/`. Captured baseline codebase truths and known technical debt (`KI-01`–`KI-04`). |
