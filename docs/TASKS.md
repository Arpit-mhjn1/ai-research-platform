# Docly — Phased Task Breakdown & Development Plan (`TASKS.md`)

![Docly Phased Development Plan Card](assets/tasks-roadmap-card.svg)

---

## Progress Summary

| Metric | Count | Percentage |
| :--- | :---: | :---: |
| **Total Tasks** | `54` | `100%` |
| **Completed** | `0` | `0%` |
| **In Progress** | `0` | `0%` |
| **Not Started** | `54` | `100%` |

---

## Phase 1: Project Setup & Infrastructure

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-01` | Initialize monorepo directories (`backend/`, `frontend/`, `workers/`, `database/`, `configs/`, `k8s/`) | High | Not Started | Align strictly with layout in `docs/ARCHITECTURE.md`. |
| `T-02` | Configure `.env.example` and `backend/app/core/config.py` with Pydantic Settings v2 | High | Not Started | Standardize `EMBEDDING_DIMENSION=384` alongside Groq, Gemini, S3, and Qdrant keys. |
| `T-03` | Author `docker-compose.yml` for PostgreSQL 16 (`pgvector`), Redis 7, Qdrant, MinIO, FastAPI, Celery, and Next.js | High | Not Started | Ensure healthchecks and internal bridge network `cognidoc-net`. |
| `T-04` | Initialize async SQLAlchemy 2.0 base (`backend/app/core/database.py`) and Alembic migration scaffold (`database/`) | High | Not Started | Provide UUID PKs, `created_at`/`updated_at`, and SQLite dev fallback. |
| `T-05` | Bootstrap Next.js 15 App Router, TypeScript 5.7, Tailwind CSS 3.4, and HSL theme tokens (`globals.css`) | High | Not Started | Configure `Inter` font and class-based light/dark toggling (`tailwind.config.ts`). |

---

## Phase 2: Authentication & RBAC

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-06` | Implement `User` SQLAlchemy model (`users` table) with `UserRole` enum (`admin`, `researcher`, `user`) | High | Not Started | Store bcrypt hash and JSON UI preferences (`theme`, `language`). |
| `T-07` | Build JWT HS256 & bcrypt security utilities (`backend/app/core/security.py`) with 72-byte password boundary guard | High | Not Started | Separate `access` (`1440m`) and `refresh` (`30d`) token payloads. |
| `T-08` | Implement `/api/v1/auth` router (`register`, `login`, `refresh`, `me`) and `deps.py` RBAC dependencies | High | Not Started | Enforce `get_current_active_user` and role-checking guards. |
| `T-09` | Create `/auth` Login/Register UI and wire Zustand `setAuth` / `logout` token persistence (`frontend/src/lib/store.ts`) | High | Not Started | Include `react-hook-form` validation and error toast handling. |

---

## Phase 3: MVP Feature 1 — Document Ingestion & Hybrid Vector Indexing

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-10` | Create `Document` and `DocumentChunk` ORM models + Pydantic schemas (`document.py`) | High | Not Started | Track ingestion status (`pending`, `parsing`, `embedding`, `completed`, `error`). |
| `T-11` | Implement MinIO / S3 `StorageService` and `ParserService` (PyMuPDF page extraction for PDF/DOCX/TXT) | High | Not Started | Enforce `MAX_UPLOAD_SIZE_MB=50` and preserve page numbers cleanly. |
| `T-12` | Build pure-Python `RecursiveCharacterTextSplitter` (`chunk_size=1000`, `chunk_overlap=150`) and `all-MiniLM-L6-v2` embedder | High | Not Started | Store dense `384`-dim embeddings in Qdrant collection `cognidoc_embeddings`. |
| `T-13` | Configure Celery 5 worker queues (`document_parsing`, `vector_embeddings`) and upload endpoint (`/api/v1/documents`) | High | Not Started | Return async ingestion status immediately and cascade-clean Qdrant/S3 on delete. |
| `T-14` | Build Research Repository & Ingestion Hub (`/dashboard`) with drag-and-drop uploader and corpus cards | High | Not Started | Show byte size, page count, `Vector Indexed` badge, and quick Chat/Deck actions. |

---

## Phase 4: MVP Feature 2 — Conversational RAG & Split-Screen PDF Viewer

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-15` | Implement `Chat`, `ChatMessage`, and `Annotation` models + CRUD routers (`/chats`, `/annotations`) | High | Not Started | Persist `citations_json`, `tokens_used`, and PDF highlight coordinates (`position_json`). |
| `T-16` | Implement `RagService.search_documents()` with Qdrant `MatchAny` filter and TF-IDF cosine local fallback | High | Not Started | Scope retrieval strictly by `document_ids` (`top_k=5..8`). |
| `T-17` | Build streaming SSE endpoint (`GET /api/v1/chats/{chat_id}/stream`) and deterministic `Qwen2.5-0.5B-Instruct` generator | High | Not Started | Inject `[Page N]` markers, cap context at `1000` words, and stream citation JSON events. |
| `T-18` | Build `/chat` split-screen workspace pairing interactive `react-pdf` canvas with streaming assistant pane | High | Not Started | Sync clickable `[Page N]` citation pills to Zustand `targetCitationPage`. |
| `T-19` | Implement PDF annotation highlights and side-panel bookmarks (`/annotations`) | Medium | Not Started | Support highlight color tokens (`#FFEB3B`, etc.) and comment persistence. |

---

## Phase 5: MVP Feature 3 — 8-Mode Document Summarizer & Citation/DOI Hub

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-20` | Create `Summary` model with 8-value `SummaryType` enum and `/api/v1/summaries` endpoint | High | Not Started | Support `executive`, `detailed`, `bullet`, `chapter_wise`, `key_findings`, `limitations`, `future_work`, `keywords`. |
| `T-21` | Implement Groq + local `_local_summary_synthesis` engine retrieving up to `top_k=50` chunks | High | Not Started | Render `/summaries` output with `react-markdown`, `remark-gfm`, and `.md` export. |
| `T-22` | Implement `Citation` model and `CitationService` bibliographic regex/NLP extractor | High | Not Started | Extract embedded DOIs, `Author (Year). Title` references, and external URLs with confidence scores. |
| `T-23` | Integrate CrossRef REST API resolution via `httpx.AsyncClient` and multi-format citation serializers | High | Not Started | Generate copy/downloadable `APA`, `MLA`, `IEEE`, `BibTeX`, and `RIS` entries. |
| `T-24` | Build Document Source Derivation & Citation Hub UI (`/citations`) | Medium | Not Started | Separate *Derived Sources & References* from *Self-Citation* export tabs. |

---

## Phase 6: MVP Feature 4 — AI Content Detection & Multi-Document Comparison

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-25` | Implement `AIDetectionReport` ORM model and `/api/v1/ai-detections` API router | High | Not Started | Persist `ai_probability`, `human_probability`, `perplexity`, `burstiness`, and segment breakdowns. |
| `T-26` | Build `AIDetectorService` computing Shannon entropy perplexity, burstiness variance, and RoBERTa/DeBERTa scoring | High | Not Started | Include per-sentence flagging (`flagged` when `ai_score > 0.75`). |
| `T-27` | Build AI Detection Lab UI (`/ai-detection`) with `Recharts` visualizations and sentence heatmap | Medium | Not Started | Responsive across desktop and mobile inspection layouts. |
| `T-28` | Implement `ComparisonService` & `/api/v1/comparisons` synthesizing differences, shared topics, contradictions & matrix | High | Not Started | Fix active LLM import (`google.generativeai` / Groq JSON client) alongside deterministic fallback. |
| `T-29` | Build Side-by-Side Multi-Document Comparative Lab UI (`/comparison`) using `@monaco-editor/react` & Markdown tables | Medium | Not Started | Support baseline vs comparison target swaps on desktop & mobile. |

---

## Phase 7: MVP Feature 5 — Academic Visual Studios & LaTeX-Safe Translator

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-30` | Implement `GeneratedPresentation` model, `ppt_service.py` binary 16:9 `.pptx` builder, and `/presentations` router | High | Not Started | Include speaker transcripts, `TITLE_BULLET` / `COMPARISON` / `CHART` slide schemas, and S3 key persistence. |
| `T-31` | Build Presentation Studio UI (`/presentations`) embedding interactive `Reveal.js` + `Recharts` preview & `.pptx` download | High | Not Started | Render slide navigator sidebar alongside active slide canvas & notes drawer. |
| `T-32` | Build Mind Map synthesis (`_local_mindmap_synthesis`) with 4-attempt syntax auto-repair & `/mindmap` Mermaid v11 viewer | Medium | Not Started | Implement `MermaidViewer.tsx` zoom controls and `XMLSerializer` 1-click `.svg` download. |
| `T-33` | Implement `generate_groq_infographic_html` SPA HTML generator + local JSON fallback and `/infographic` sandbox iframe UI | Medium | Not Started | Output standalone HTML5 using Tailwind + Chart.js CDNs with `.html` download. |
| `T-34` | Implement `TranslationHistory` model and `TranslationService` (`8,000`-char chunks, `asyncio.Semaphore(3)`) | High | Not Started | Protect LaTeX equations (`$...$`, `$$...$$`) and Markdown tables via sentinel locking across 10+ languages. |
| `T-35` | Build Multi-Lingual Translator Suite UI (`/translation`) with language selector and math-preservation toggles | Medium | Not Started | Persist history in `translation_history` and support downloadable exports. |

---

## Phase 8: MVP Feature 6 — Cross-Corpus Search & Admin RBAC Portal

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-36` | Implement `GET /api/v1/search/semantic-search` endpoint scoped strictly to `current_user.id` documents | High | Not Started | Enrich vector hits with document title, page number, snippet, and cosine score. |
| `T-37` | Build Global Command Palette (`Ctrl+K` `GlobalSearchModal.tsx`) for instant corpus lookup and document jump | Medium | Not Started | Keyboard-navigable overlay accessible from `Navbar.tsx`. |
| `T-38` | Implement `/api/v1/admin` endpoints aggregating user counts, documents, chunks, tokens burned, and role updates | Medium | Not Started | Enforce `UserRole.ADMIN` guard cleanly on every admin route. |
| `T-39` | Build Enterprise Admin Analytics & RBAC Center (`/admin`) with Recharts distribution bar chart & user table | Medium | Not Started | Display RBAC status badges and live system distribution metrics. |

---

## Phase 9: UI/UX Glassmorphic Polish & Accessibility

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-40` | Audit Light (`#f9f9fb`) and Dark (`#300039` / `#2b2249`) contrast compliance across all 12 App Router routes | High | Not Started | Follow token table in `docs/DESIGN.md` verbatim. |
| `T-41` | Build custom `HeartbeatLoader.tsx` (`Loading.png` animation), skeleton states, and clear empty-state cards | Medium | Not Started | Eliminate layout shift during streaming/loading transitions. |
| `T-42` | Refine mobile responsive sidebar drawer (`isMobileSidebarOpen`) and portrait views for Comparison/AI Detection | Medium | Not Started | Verify `375px` mobile, `768px` tablet, and `1440px` desktop viewports. |
| `T-43` | Complete keyboard accessibility audit (`aria-label` on icon buttons, modal focus traps, visible `#5d429f` rings) | Low | Not Started | Align with `docs/DESIGN.md` WCAG contrast & navigation specs. |

---

## Phase 10: Automated Testing, RAG Evaluation & Security Audit

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-44` | Create `tests/` backend suite (`pytest`, `pytest-asyncio`) covering Auth, RBAC, Documents, and Citations | High | Not Started | Mock external HTTP (`CrossRef`, `Groq`, `Gemini`) cleanly in CI. |
| `T-45` | Add unit & integration tests validating chunk page preservation, `document_id` vector isolation, and `[Page N]` output | High | Not Started | Verify zero cross-user leakage across Qdrant and SQL queries. |
| `T-46` | Build automated RAG Grounding / Faithfulness Evaluation harness (sentence similarity + Ragas metrics) | Medium | Not Started | Replace static documentation benchmarks with reproducible live metrics. |
| `T-47` | Verify frontend production build (`npm run build`), TypeScript (`tsc --noEmit`), and lint (`npm run lint`) cleanly pass | High | Not Started | Enforce zero TypeScript errors across all App Router pages. |
| `T-48` | Perform OWASP/security review (upload limit `50 MB`, SlowAPI rate limit `100/min`, secrets check, XSS sanitization) | High | Not Started | Validate infographic HTML preview sandboxing (`iframe` attributes). |

---

## Phase 11: Production Deployment & Observability

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-49` | Configure Gunicorn (`configs/gunicorn_conf.py`), Celery tuning (`celery_conf.py`), and JSON logging (`logging_config.yaml`) | Medium | Not Started | Set worker timeouts (`600s`) for heavy embedding/synthesis jobs. |
| `T-50` | Finalize and validate Kubernetes manifests (`k8s/00-namespace.yaml` .. `10-ingress.yaml`) & HPA autoscaling | Medium | Not Started | Verify StatefulSet PVCs for Postgres, Qdrant, and MinIO. |
| `T-51` | Validate fresh-clone deployment workflow (`cp .env.example .env && docker compose up --build -d`) end-to-end | High | Not Started | Confirm `/docs`, MinIO `:9001`, Qdrant `:6333`, and `:3000` health checks pass. |

---

## Phase 12: Future Enhancements (Post-MVP)

| # | Task | Priority | Status | Notes |
| :-: | :--- | :---: | :---: | :--- |
| `T-52` | Add Celery OCR fallback queue (`PaddleOCR` / `Tesseract`) for scanned historical PDFs | Low | Not Started | Trigger automatically when extracted PDF text layer is empty. |
| `T-53` | Integrate Multimodal Vision-Language understanding for inline scientific figures & charts | Low | Not Started | Extract rasterized chart images from PyMuPDF pages into VLM prompts. |
| `T-54` | Add Graph-RAG cross-paper citation explorer & institutional SAML/OAuth2 SSO | Low | Not Started | Expand beyond native JWT RBAC post-v1.0.0 launch. |

---

## Task Summary

| Phase | Title | Total | Completed | In Progress | Not Started | % Complete |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **1** | Project Setup & Infrastructure | `5` | `0` | `0` | `5` | `0%` |
| **2** | Authentication & RBAC | `4` | `0` | `0` | `4` | `0%` |
| **3** | MVP 1: Document Ingestion & Vector Indexing | `5` | `0` | `0` | `5` | `0%` |
| **4** | MVP 2: Conversational RAG & PDF Viewer | `5` | `0` | `0` | `5` | `0%` |
| **5** | MVP 3: Summarizer & Citation/DOI Hub | `5` | `0` | `0` | `5` | `0%` |
| **6** | MVP 4: AI Detection & Multi-Doc Compare | `5` | `0` | `0` | `5` | `0%` |
| **7** | MVP 5: Visual Studios & Translator | `6` | `0` | `0` | `6` | `0%` |
| **8** | MVP 6: Search & Admin RBAC Portal | `4` | `0` | `0` | `4` | `0%` |
| **9** | UI/UX Glassmorphic Polish & Accessibility | `4` | `0` | `0` | `4` | `0%` |
| **10** | Testing, RAG Eval & Security Audit | `5` | `0` | `0` | `5` | `0%` |
| **11** | Production Deployment & Observability | `3` | `0` | `0` | `3` | `0%` |
| **12** | Future Enhancements (Post-MVP) | `3` | `0` | `0` | `3` | `0%` |
| **All** | **Total Across All Phases** | **`54`** | **`0`** | **`0`** | **`54`** | **`0%`** |
