# Docly — System Architecture (`ARCHITECTURE.md`)

![Docly 5-Tier Architecture Card](assets/arch-stack-card.svg)

---

## 1. High-Level Architecture

Docly follows a **5-tier, container-first microservice architecture** decoupling the responsive browser client (`Next.js 15`), async API gateway (`FastAPI`), background compute workers (`Celery 5`), persistence/vector storage (`PostgreSQL 16 + pgvector`, `Qdrant`, `MinIO S3`, `Redis 7`), and hybrid local/cloud AI providers.

```mermaid
flowchart LR
    U["Researcher / Admin Browser"] -->|"HTTPS / REST / SSE"| FE["Frontend: Next.js 15 + React 19 (:3000)"]
    FE -->|"REST JSON & SSE Tokens (Bearer JWT)"| API["Backend API Gateway: FastAPI + Gunicorn (:8000)"]

    subgraph Core["Persistence, Cache & Worker Infrastructure"]
        PG[("PostgreSQL 16 + pgvector (:5432)")]
        QD[("Qdrant Vector DB (:6333)")]
        RD[("Redis 7 Broker/Cache (:6379)")]
        S3[("MinIO / AWS S3 (:9000)")]
        WK["Celery 5 Workers & Beat (6 Queues)"]
    end

    subgraph AI["AI Engines & External Scholarly APIs"]
        LOC["Local SLM & Embeddings\nall-MiniLM-L6-v2 · Qwen2.5-0.5B\nPyTorch / RoBERTa / DeBERTa"]
        CLD["Cloud LLM & Citation APIs\nGroq LPU · Google Gemini\nCrossRef · Semantic Scholar"]
    end

    API -->|"SQLAlchemy 2.0 Async"| PG
    API -->|"Cosine ANN / Filter"| QD
    API -->|"Enqueue Jobs / Cache"| RD
    API -->|"boto3 Pre-signed / Stream"| S3
    RD -->|"Task Dispatch"| WK
    WK -->|"Parse PDF/DOCX & Index"| PG
    WK -->|"Upsert 384-dim Vectors"| QD
    WK -->|"Download Source Objects"| S3
    API -->|"Offline / Fallback Inference"| LOC
    WK -->|"Heavy NLP / PPTX"| LOC
    API -->|"Fast Streaming / Studios"| CLD
    WK -->|"DOI Metadata Lookup"| CLD
```

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js `15.1.0` (App Router), React `19`, TypeScript `5.7` | SSR/CSR routing across 12 workspace feature pages with strict static typing. |
| **UI Styling & Motion** | Tailwind CSS `3.4`, `@tailwindcss/typography`, Framer Motion `13.2`, `lucide-react` | Glassmorphic Dark/Light design system, custom utilities, responsive grids, and micro-interactions. |
| **Client State & Data** | Zustand `5.0`, TanStack React Query `5.62`, Axios `1.7`, React Hook Form `7.54` | Auth state, active document/page sync (`targetCitationPage`), theme state, and cached studios. |
| **Specialized Viewers** | `react-pdf` `9.2`, `mermaid` `11.16`, `reveal.js` `5.1`, `recharts` `2.15`, `@monaco-editor/react` `4.6` | Interactive split-screen PDF reader, SVG mind maps, HTML/deck slides, AI metrics charts, and diff/diff views. |
| **Backend API Gateway** | FastAPI `>=0.115`, Uvicorn, Gunicorn, Pydantic v2, `slowapi` (`100/minute`) | High-concurrency async REST & SSE endpoints, request validation, rate limiting, and OpenAPI 3.1 docs. |
| **Async Task Queue** | Celery `>=5.4` (Worker + Beat), Redis `7-alpine` | Offloads document parsing, chunk vectorization, citation resolution, AI detection, and translation. |
| **Primary Database** | PostgreSQL `16` (`pgvector/pgvector:pg16`), SQLAlchemy `2.0` (`asyncpg`), Alembic | ACID storage for 10 relational models, audit timestamps, RBAC state, and optional `pgvector` embeddings. |
| **Vector Search Engine** | Qdrant (`qdrant-client >=1.10`) + `scikit-learn` TF-IDF fallback | Cosine similarity nearest-neighbor vector search (`cognidoc_embeddings`) scoped by `document_id`. |
| **Object Storage** | MinIO (`minio/minio`) / AWS S3 (`boto3`) | Durable binary storage for uploaded PDF/DOCX manuscripts, compiled `.pptx` decks, and translations. |
| **AI & Document Parsing** | PyMuPDF (`pymupdf`), `python-pptx`, `sentence-transformers`, `transformers`, `torch`, `groq`, `httpx` | PDF layout extraction, `all-MiniLM-L6-v2` embeddings, offline `Qwen2.5-0.5B-Instruct`, Groq/Gemini calls, CrossRef lookups. |
| **Deployment & Orchestration** | Docker Compose (`docker-compose.yml`), Kubernetes manifests (`k8s/`), `configs/` YAML | Local multi-container dev stack and scalable K8s StatefulSets, Deployments, HPA, and Ingress. |

---

## 3. Folder Structure

```text
ai-research-platform/
├── backend/                          # Python 3.11+ FastAPI Async Service (:8000)
│   ├── main.py                       # App entrypoint, CORS, SlowAPI rate limiter, lifespan DB init
│   ├── Dockerfile                    # Multi-stage API container definition
│   ├── requirements.txt              # Backend Python dependencies
│   └── app/
│       ├── api/
│       │   ├── deps.py               # JWT user extraction & RBAC permission dependencies
│       │   └── v1/                   # Versioned API routers (13 feature modules + router.py)
│       │       ├── admin.py          # Admin telemetry & RBAC management
│       │       ├── ai_detections.py  # Perplexity, burstiness & RoBERTa analysis endpoints
│       │       ├── annotations.py    # PDF highlight & bookmark CRUD
│       │       ├── auth.py           # Register, login, token refresh & profile
│       │       ├── chats.py          # Conversational RAG REST & SSE streaming endpoints
│       │       ├── citations.py      # DOI/archive extraction & APA/MLA/IEEE/BibTeX/RIS export
│       │       ├── comparisons.py    # Side-by-side multi-doc synthesis
│       │       ├── documents.py      # Upload (<=50 MB), status polling, deletion
│       │       ├── presentations.py  # Reveal.js & binary .pptx generation
│       │       ├── search.py         # Global semantic search across user documents
│       │       ├── summaries.py      # 8-mode academic summarization
│       │       ├── translations.py   # 10+ language LaTeX-preserving translation
│       │       └── users.py          # User profile & preferences endpoints
│       ├── core/                     # config.py (Pydantic Settings), database.py, security.py, logging.py, exceptions.py
│       ├── models/                   # SQLAlchemy 2.0 ORM definitions (10 SQL tables across 9 files)
│       ├── schemas/                  # Pydantic v2 request/response schemas
│       └── services/                 # rag_service, parser_service, citation_service, ppt_service, storage_service, etc.
├── frontend/                         # Next.js 15 App Router UI (:3000)
│   ├── tailwind.config.ts            # Theme tokens, animations (pulse-glow), typography plugin
│   └── src/
│       ├── app/                      # App Router routes: auth, dashboard, chat, summaries, citations, presentations, mindmap, infographic, comparison, ai-detection, translation, annotations, admin
│       ├── components/               # layout/ (Navbar, Sidebar), ui/ (Modal, Toast, GlobalSearchModal, HeartbeatLoader), MermaidViewer.tsx, Providers.tsx
│       └── lib/                      # api.ts (Axios client), store.ts (Zustand state), types.ts (TS interfaces), utils.ts
├── workers/                          # Celery 5 Worker & Beat Scheduler (6 domain queues)
│   ├── celery_app.py                 # Celery configuration & queue routing
│   ├── tasks.py                      # Background ingestion, embedding, & synthesis tasks
│   └── Dockerfile                    # Worker image sharing backend/app modules
├── database/                         # Alembic migrations & postgres init_db.sql
├── configs/                          # Production gunicorn_conf.py, celery_conf.py, logging_config.yaml
├── k8s/                              # Kubernetes production manifests (00-namespace.yaml .. 10-ingress.yaml)
├── docs/                             # Single Source of Truth engineering docs & assets/ + screenshots/
├── docker-compose.yml                # Complete multi-container local & staging orchestration
└── .env.example                      # Canonical environment variable template
```

---

## 4. Data Flow

### 4.1 Authentication & RBAC Flow
1. Client submits credentials (`POST /api/v1/auth/login`) via `frontend/src/lib/api.ts`.
2. FastAPI validates password against `users.hashed_password` using `passlib` (`bcrypt` 72-byte guarded helper in `backend/app/core/security.py`).
3. Server mints signed **HS256** `access_token` (`1440` min default) and `refresh_token` (`30` days default) containing `sub` (`user.id`) and `role` claims.
4. Frontend persists tokens via Zustand (`useAppStore.setAuth`) and attaches `Authorization: Bearer <token>` on subsequent REST & SSE requests.

### 4.2 Document Ingestion & Hybrid Vector Indexing Flow
1. Authenticated user uploads PDF/DOCX/TXT (`<= 50 MB`) to `POST /api/v1/documents`.
2. Backend uploads raw bytes to MinIO/S3 (`s3_key`), persists a `Document` record (`status = pending`), and queues a Celery task on `document_parsing`.
3. Worker extracts page-level text using PyMuPDF (`parser_service.py`), splits pages via `RecursiveCharacterTextSplitter` (`chunk_size=1000`, `chunk_overlap=150`) preserving `page_number`, and stores rows in `document_chunks`.
4. Embedding pipeline encodes chunk content with `all-MiniLM-L6-v2` (`384`-dim vectors) and upserts points (with `document_id`, `chunk_index`, `page_number`, `content` payload) into Qdrant collection `cognidoc_embeddings`, then marks `Document.status = completed`.

### 4.3 Conversational RAG & Citation Jump Flow
1. User selects a document in the split-screen `/chat` view; `react-pdf` loads the PDF on the left pane.
2. Frontend opens SSE connection (`GET /api/v1/chats/{chat_id}/stream?query=...`) or standard POST (`/{chat_id}/query`).
3. `RagService.search_documents()` queries Qdrant (`MatchAny` filter on `document_id`, `top_k=5..8`), falling back cleanly to SQLite/PostgreSQL chunk retrieval + `scikit-learn` TF-IDF cosine ranking if Qdrant is unreachable.
4. Retrieved chunks are formatted with `[Page N]` prefixes (capped at `1,000` words) and passed to the synthesis engine (`Qwen/Qwen2.5-0.5B-Instruct` via `TextIteratorStreamer` with `do_sample=False`, or direct quote extraction fallback).
5. Backend streams JSON SSE events (`{"type": "token", ...}` followed by `{"type": "citations", "citations": [...]}` and `[DONE]`) and persists the assistant turn + `citations_json` in PostgreSQL.
6. Clicking any `[Page N]` pill updates Zustand `targetCitationPage`, scrolling the left `react-pdf` canvas immediately to page `N`.

### 4.4 Downstream Studios & Scholarly Pipelines
- **Summaries (`/summaries`):** Retrieves up to `top_k=50` chunks and synthesizes 8 summary modes via Groq or `_local_summary_synthesis`.
- **Citations (`/citations`):** Regex & NLP extraction scans pages for DOIs, `Author (Year). Title` references, and external URLs, cross-checking CrossRef REST API via `httpx.AsyncClient` and formatting APA/MLA/IEEE/BibTeX/RIS.
- **Presentations / Mind Maps / Infographics:** Generates slide JSON (`python-pptx` binary `.pptx` + Reveal.js preview), validated Mermaid.js v11 syntax (`.svg` export via `XMLSerializer`), or standalone single-page Tailwind + Chart.js HTML (`generate_groq_infographic_html`).
- **AI Detection & Translator:** Computes Perplexity (word Shannon entropy), Sentence Burstiness (CV of sentence lengths), and segment risk scores (`ai_detection_service.py`), or translates `8,000`-char chunks concurrently (`asyncio.Semaphore(3)`) while locking LaTeX equations (`$...$`) and Markdown tables.

---

## 5. Database Schema Overview

![Docly Relational and Vector Schema Topology](assets/arch-schema-card.svg)

Every SQL model inherits from `app.core.database.Base`, providing UUID v4 primary keys, `created_at`, and `updated_at` timezone-aware timestamps:

| Table Name | Key Fields | Foreign Keys & Relationships | Purpose |
| :--- | :--- | :--- | :--- |
| `users` | `id`, `email` (unique), `hashed_password`, `full_name`, `role` (`admin`/`researcher`/`user`), `is_active`, `is_verified`, `preferences` (JSON) | 1→N `documents`, `chats`, `generated_presentations`, `annotations` | Identity, bcrypt auth, RBAC roles, and UI preferences. |
| `documents` | `id`, `title`, `file_name`, `file_type`, `file_size`, `s3_key` (unique), `status` (`pending`/`parsing`/`embedding`/`completed`/`error`), `page_count`, `metadata_json` | `user_id -> users.id`; 1→N `document_chunks`, `summaries`, `citations`, `presentations`, `translations`, `ai_detection_reports`, `annotations` | Master metadata record and ingestion state for uploaded files. |
| `document_chunks` | `id`, `chunk_index`, `content`, `page_number`, `section_title`, `embedding` (`Vector(1536)`), `metadata_json` | `document_id -> documents.id` | Relational copy of chunk text, page coordinates, and optional `pgvector` embeddings. |
| `chats` | `id`, `title`, `document_ids_json` (JSON list of UUIDs) | `user_id -> users.id`; 1→N `chat_messages` | Multi-document RAG conversation session container. |
| `chat_messages` | `id`, `role` (`user`/`assistant`/`system`), `content`, `citations_json`, `tokens_used` | `chat_id -> chats.id` | Persisted Q&A transcript and `[Page N]` citation payload. |
| `summaries` | `id`, `summary_type` (8 enum values), `content`, `structured_json` | `document_id -> documents.id` | Cached structured document summaries per summary mode. |
| `citations` | `id`, `title`, `authors` (JSON), `doi`, `journal`, `publisher`, `publication_year`, `apa`, `mla`, `ieee`, `bibtex`, `ris` | `document_id -> documents.id` | Extracted and CrossRef-resolved bibliographic metadata. |
| `generated_presentations` | `id`, `title`, `slides_json`, `s3_key`, `theme` (`modern_dark`) | `user_id -> users.id`, `document_id -> documents.id` | Slide deck structure + MinIO S3 path to compiled `.pptx`. |
| `ai_detection_reports` | `id`, `ai_probability`, `human_probability`, `perplexity`, `burstiness`, `confidence`, `model_used`, `segment_analysis_json` | `document_id -> documents.id` | Stored authorship & linguistic entropy reports. |
| `translation_history` | `id`, `source_language`, `target_language`, `translated_content`, `s3_key` | `document_id -> documents.id`, `user_id -> users.id` | Preserved translations and downloadable artifact keys. |
| `annotations` | `id`, `page_number`, `selected_text`, `comment`, `color`, `position_json` | `document_id -> documents.id`, `user_id -> users.id` | User PDF highlights, notes, and bounding-box coordinates. |
| **Qdrant `cognidoc_embeddings`** | Point `id` (chunk UUID), `vector` (`384`-dim COSINE), `payload` (`document_id`, `chunk_index`, `content`, `page_number`) | Mirrors `document_chunks.id` & `documents.id` | Primary fast HNSW vector search collection (`localhost:6333`). |

---

## 6. Key Architectural Decisions

- **Pure-Python `RecursiveCharacterTextSplitter`:** Implemented natively inside `backend/app/services/rag_service.py` to avoid binary/DLL compatibility issues on Windows while preserving separator boundaries (`"\n\n"`, `"\n"`, `" | "`, `". "`).
- **Offline-Resilient Dual-Mode AI:** Separating local CPU embeddings (`all-MiniLM-L6-v2`) and local generation (`Qwen2.5-0.5B-Instruct`) from cloud inference (Groq / Gemini) ensures zero downtime or vendor lock-in when keys or connectivity are unavailable.
- **SQLAlchemy Async Engine + Thread-Isolated Search Fallback:** `database.py` tunes PostgreSQL pools (`pool_size=20`, `max_overflow=10`, `pool_pre_ping=True`) and falls back seamlessly to SQLite (`check_same_thread=False`) + on-the-fly parsing during local development.
- **Single-Tenant User Scoping in Queries:** Search and document routes query only records owned by `current_user.id` and apply Qdrant `MatchAny` filters over `document_id` so uploaded research never leaks across accounts.
- **Standalone Container Networks:** Docker Compose isolates internal services (`postgres`, `redis`, `qdrant`, `minio`, `celery-worker`, `celery-beat`) on `cognidoc-net`, exposing only `:3000` (Frontend) and `:8000` (API) externally in production Kubernetes ingress.

---

## 7. Security Considerations

- **Password & Token Hygiene:** Passwords are hashed via `passlib[bcrypt]` with an explicit 72-byte boundary guard; JWT `HS256` tokens separate `access` (`type: "access"`) and `refresh` (`type: "refresh"`) payloads (`backend/app/core/security.py`).
- **Role-Based Access Control:** Three explicit roles (`admin`, `researcher`, `user`) enforced via FastAPI dependency injection (`backend/app/api/deps.py`).
- **Rate Limiting & Upload Bounds:** Global `slowapi` limiter defaults to `100/minute` (`RATE_LIMIT_DEFAULT`), and file ingestion rejects uploads above `MAX_UPLOAD_SIZE_MB=50`.
- **Secrets Isolation:** `.env` is strictly gitignored; only `.env.example` placeholder values and K8s `Secret` templates (`k8s/02-secrets.yaml`) are committed.
- **CORS & Input Validation:** Request payloads pass strict Pydantic v2 models before database or LLM execution.

---

## 8. Scalability & Future Plans

- **Horizontal Worker Scaling:** Celery separates six named queues (`document_parsing`, `vector_embeddings`, `llm_synthesis`, `ai_detection`, `translation`, `scientific_citations`), allowing independent pod scaling in Kubernetes (`k8s/08-celery-workers-deployment.yaml`).
- **Stateful Storage Separation:** PostgreSQL, Qdrant, and MinIO deploy as dedicated Kubernetes StatefulSets with persistent volume claims (`k8s/03..06*.yaml`), while FastAPI scales statelessly behind Gunicorn workers (`k8s/07-backend-deployment.yaml`) and Nginx Ingress (`k8s/10-ingress.yaml`).
- **Vector Dimension Standardization (Planned Debt Fix):** Aligning `EMBEDDING_DIMENSION` (`384` for `all-MiniLM-L6-v2` vs `1536` column in `DocumentChunk` / `.env.example`) enables dual `pgvector` + Qdrant hybrid scoring without dimensional mismatch.

---

## 9. External Services & Integrations

| Service / Provider | Usage in Docly | Required Config / Env Keys | Offline Fallback Behavior |
| :--- | :--- | :--- | :--- |
| **Groq Cloud LPU API** | Fast mind map, infographic HTML, summary, and translation inference | `GROQ_API_KEY`, `GROQ_MODEL` (`openai/gpt-oss-120b`) | Falls back to local `Qwen2.5-0.5B-Instruct` or template synthesis |
| **Google Gemini API** | Document comparison (`gemini-1.5-pro-latest` / `flash`) | `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FLASH_MODEL` | Analytical comparative synthesis fallback |
| **CrossRef & Semantic Scholar** | Live DOI metadata & bibliography lookup | `CROSSREF_MAILTO`, optional `SEMANTIC_SCHOLAR_API_KEY` | Local regex/NLP bibliographic extraction (`citation_service.py`) |
| **HuggingFace Hub / Models** | Downloads `sentence-transformers/all-MiniLM-L6-v2` and `Qwen/Qwen2.5-0.5B-Instruct` | Local model cache (gitignored `models--*`) | Deterministic hash embedding + direct quote extraction |
| **AWS S3 / MinIO** | Binary file & `.pptx` storage | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME`, `S3_ENDPOINT_URL` | Local MinIO container or `storage/` fallback |

---

## 10. Environment Setup

### 10.1 Required `.env` Variables
Copy `.env.example` to `.env` before running locally (`SECRET_KEY` and API keys must be rotated in production):

```dotenv
ENVIRONMENT=development
PROJECT_NAME="Docly - AI Research & Documental Intelligence Platform"
API_V1_STR=/api/v1
SECRET_KEY=<generate-via-openssl-rand-hex-32>
ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"

# PostgreSQL 16 + pgvector
DATABASE_URL=postgresql+asyncpg://cognidoc:cognidoc_secret_pass@localhost:5432/cognidoc_db
DATABASE_SYNC_URL=postgresql://cognidoc:cognidoc_secret_pass@localhost:5432/cognidoc_db

# Redis 7 & Celery 5
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2

# Vector DB & Object Storage
VECTOR_DB_PROVIDER=qdrant
QDRANT_HOST=localhost
QDRANT_PORT=6333
QDRANT_COLLECTION_NAME=cognidoc_embeddings
EMBEDDING_DIMENSION=384
STORAGE_PROVIDER=minio
S3_BUCKET_NAME=cognidoc-documents
S3_ENDPOINT_URL=http://localhost:9000
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin123

# AI Providers & Scholarly APIs
PRIMARY_LLM_PROVIDER=groq
GROQ_API_KEY=<your-groq-key>
GROQ_MODEL=openai/gpt-oss-120b
GEMINI_API_KEY=<your-gemini-key>
CROSSREF_MAILTO=research@docly.ai
MAX_UPLOAD_SIZE_MB=50
```

### 10.2 Local Run Steps

**Option A — Full Container Stack (Docker Compose):**
```bash
cp .env.example .env
docker compose up --build -d
# Access UI at http://localhost:3000 and Swagger API docs at http://localhost:8000/docs
```

**Option B — Native Development Servers:**
```bash
# Terminal 1: Infrastructure (Postgres, Redis, Qdrant, MinIO)
docker compose up -d postgres redis qdrant minio createbuckets

# Terminal 2: FastAPI Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 3: Celery Worker
celery -A workers.celery_app worker --loglevel=info -Q document_parsing,vector_embeddings,llm_synthesis,ai_detection,translation,scientific_citations -c 4

# Terminal 4: Next.js Frontend
cd frontend
npm install
npm run dev
```

---

## 11. Summary

Docly combines a strongly typed **Next.js 15 / React 19** workspace, an async **FastAPI + Gunicorn** API layer, distributed **Celery 5** queues backed by **Redis 7**, dual **PostgreSQL 16 + Qdrant** persistence, **MinIO S3** artifact storage, and offline-capable **HuggingFace + Groq/Gemini** AI engines—providing researchers a single, auditable platform that deploys identically from laptop Docker Compose to Kubernetes.
