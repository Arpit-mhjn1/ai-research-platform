# Docly — Product Requirements Document (`PRD.md`)

![Docly Product Requirements Hero Card](assets/prd-hero-card.svg)

| Metadata | Value |
| :--- | :--- |
| **Version** | `1.0.0` |
| **Date** | `2026-12-29` |
| **Author** | Group G11 — Arpit Mahajan, Dakshit Arora, Devanshu Thakur, Mannat Sharma |
| **Status** | Approved Single Source of Truth |
| **Target Launch** | Batch 2023–2027 Major Release (`v1.0.0`) |

---

## 1. Product Overview

**Docly** (`ai-research-platform`) is an enterprise-ready, privacy-preserving SaaS platform for AI-powered scientific document analysis, retrieval-augmented conversational Q&A (RAG), automated citation derivation, multi-document comparative synthesis, AI content detection, multilingual translation, and presentation design.

Engineered around **Next.js 15 (React 19)**, **FastAPI Async (Python 3.11+)**, **PostgreSQL 16 (`pgvector`)**, **Qdrant**, **Redis + Celery 5**, and hybrid local/cloud LLM orchestration (**Qwen2.5-0.5B-Instruct**, **Groq**, and **Google Gemini**), Docly unifies fragmented scholarly workflows into one verifiable glassmorphic workspace.

---

## 2. Problem Statement

Academic researchers, doctoral scholars, R&D analysts, and engineers routinely analyze dense, multi-column research manuscripts (20–70+ pages) packed with tables, formulas, and cross-references. Relying on generic AI chatbots or disconnected utilities introduces four critical pain points:

1. **Unverifiable Hallucinations:** Conventional chatbots fabricate statistics or blend parametric memory with source text without clickable proof linking back to exact pages.
2. **Intellectual Property & Privacy Exposure:** Sending unpublished manuscripts, proprietary internal specs, or grant drafts to external cloud APIs creates compliance and data leakage risks.
3. **Workflow Fragmentation:** Switching between separate PDF readers, citation managers (Zotero/BibTeX), diff checkers, translation tools, diagramming editors, and slide builders stalls productivity.
4. **Slow & Manual Synthesis:** Manually distilling papers into executive briefings, `.pptx` slide decks, visual mind maps, and bibliographic tables consumes up to 40% of a literature review cycle.

---

## 3. Goals

- **Guarantee Page-Level Provenance:** Ground conversational RAG responses and structured summaries to retrieved chunks tagged with clickable `[Page N]` markers synced to an inline PDF viewer.
- **Offer Offline-First Privacy + Cloud Acceleration:** Run embeddings (`all-MiniLM-L6-v2`) and local generation (`Qwen2.5-0.5B-Instruct`) on-premise while supporting optional high-speed Groq/Gemini inference for heavy studio tasks.
- **Consolidate Research Deliverables:** Provide end-to-end exports for PowerPoint (`.pptx`), Mermaid Mind Maps (`.svg`), standalone HTML Infographics (`.html`), Markdown summaries (`.md`), and bibliographic formats (`APA`, `MLA`, `IEEE`, `BibTeX`, `RIS`).
- **Enforce Enterprise Security & Maintainability:** Ship stateless JWT authentication (`HS256`), password hashing (`bcrypt`), 3-tier Role-Based Access Control (`admin`, `researcher`, `user`), rate limiting (`100/minute`), and multi-container Docker/Kubernetes orchestration.
- **Preserve Single-Source Consistency:** Maintain synchronized documentation across `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/RULES.md`, `docs/TASKS.md`, and `docs/MEMORY.md` for both human contributors and AI coding agents.

---

## 4. Target Users

| Persona | Demographics & Role | Tech Familiarity | Core Needs |
| :--- | :--- | :--- | :--- |
| **Graduate / Doctoral Researcher** | M.Tech / Ph.D. candidates & undergraduate thesis teams | High (comfortable with LaTeX, BibTeX, PDF corpora) | Rapid literature review, exact `[Page N]` citation jumps, DOI extraction, and slide generation for viva/seminars. |
| **Principal Investigator / Professor** | Faculty leads & lab supervisors | Moderate to High | High-level executive briefs, multi-paper comparison matrices, and quick `.pptx` lecture deck creation. |
| **Peer Reviewer / R&D Analyst** | Journal reviewers, biotech/engineering analysts | Moderate to High | Contradiction detection across papers, AI content probability verification (Perplexity/Burstiness), and table-safe translations. |
| **Platform / System Administrator** | University IT or enterprise DevOps admins | Expert (Docker, K8s, PostgreSQL, CLI) | User role management (RBAC), corpus/vector storage telemetry, health monitoring, and token burn oversight. |

---

## 5. Core Features (MVP)

![Docly Six Core MVP Feature Cards](assets/prd-mvp-pillars.svg)

1. **MVP Feature 1 — Research Repository & Document Ingestion Hub (`/dashboard`, `/api/v1/documents`)**
   Upload PDF, DOCX, and TXT files up to `50 MB` into MinIO/S3 object storage. Asynchronous Celery workers extract layout-aware page text via PyMuPDF (`fitz`), partition text via `RecursiveCharacterTextSplitter` (`1,000` characters, `150`-char overlap), generate `384`-dimensional embeddings (`all-MiniLM-L6-v2`), and index vectors into Qdrant + PostgreSQL (`document_chunks`).
2. **MVP Feature 2 — Conversational RAG & Split-Screen Citation Viewer (`/chat`, `/api/v1/chats`, `/annotations`)**
   Dual-pane interface combining a `react-pdf` viewer (with highlight annotations and page bookmarks) alongside an SSE streaming RAG chat assistant. Answers include interactive `[Page N]` citation badges that jump the PDF pane directly to the cited source page.
3. **MVP Feature 3 — 8-Mode Document Summarizer & Scientific Citation Hub (`/summaries`, `/citations`, `/api/v1/summaries`, `/api/v1/citations`)**
   Generates eight specialized summaries (`executive`, `detailed`, `bullet`, `chapter_wise`, `key_findings`, `limitations`, `future_work`, `keywords`) rendered with `react-markdown` + `remark-gfm`. Extracts DOIs/external URLs/references via CrossRef REST API resolution and exports citations in APA, MLA, IEEE, BibTeX, and RIS.
4. **MVP Feature 4 — AI Content Detection & Multi-Document Comparative Lab (`/ai-detection`, `/comparison`, `/api/v1/ai-detections`, `/api/v1/comparisons`)**
   Evaluates manuscripts using statistical Perplexity, Sentence Burstiness, Shannon entropy, and RoBERTa/DeBERTa-v3 modeling with segment-level heatmaps (`Recharts`). Enables side-by-side comparison of any two uploaded documents to surface shared methodologies, differences, contradictions, and Markdown comparison matrices (`@monaco-editor/react`).
5. **MVP Feature 5 — Academic Visual Studios & LaTeX-Safe Translator (`/presentations`, `/mindmap`, `/infographic`, `/translation`)**
   Compiles structured multi-layout decks into `Reveal.js` previews and downloadable 16:9 binary `.pptx` files (`python-pptx`); builds `Mermaid.js` v11 interactive mind maps with 1-click `.svg` download; generates standalone Tailwind + `Chart.js` HTML dashboards; and translates full documents across 10+ languages while protecting LaTeX formulas (`$...$`) and Markdown tables.
6. **MVP Feature 6 — Global Semantic Search & Enterprise Admin RBAC Portal (`/api/v1/search/semantic-search`, `/admin`)**
   Supports natural-language corpus search via `Ctrl+K` global command palette scoped strictly to the authenticated user's documents, plus an Admin Analytics & RBAC portal displaying total users, parsed documents, Qdrant chunk distribution, token burn telemetry, and role management (`admin`, `researcher`, `user`).

---

## 6. Out of Scope (for MVP)

- **Native OCR for Handwritten or Severely Degraded Scans:** MVP assumes digital-text PDFs/DOCX; scanned bitmap PDFs without embedded text require external OCR pre-processing.
- **Real-Time Multi-User Collaborative Editing:** Shared cursors, Google-Docs-style co-editing, and live workspace presence are deferred post-MVP.
- **Enterprise SSO (SAML 2.0 / OIDC):** MVP uses native email + `bcrypt` authentication with JWT HS256 tokens; SAML/Okta/Azure AD SSO is excluded from v1.0.
- **Billing, Subscriptions & Metering Gateways:** Stripe/checkout quotas and paid tiers are deferred until SaaS monetization phases.
- **Automated Journal Database Crawling:** Scheduled scraping of IEEE Xplore/PubMed/arXiv full PDFs (outside public CrossRef metadata lookups) is out of scope.

---

## 7. Success Metrics

| Category | Metric | MVP Target | Measurement Source |
| :--- | :--- | :--- | :--- |
| **Grounding Quality** | Cited Answers with Valid `[Page N]` Provenance | `>= 95%` of RAG turns | Retrieval citations payload (`citations_json`) & manual spot checks |
| **Retrieval Latency** | Vector Similarity Recall (`top_k=5..8`) | `<= 50 ms` (Qdrant) / `<= 150 ms` (TF-IDF fallback) | FastAPI route latency telemetry |
| **Ingestion Reliability** | Successful End-to-End Parsing (`<= 50 MB` PDF/DOCX) | `>= 99%` completion rate | Document status transitions (`pending -> parsing -> completed`) |
| **Security & Isolation** | Unauthorized Cross-User Resource Access | `0` cross-tenant leaks | API RBAC & ownership filter verification (`user_id` scoping) |
| **Usability** | System Usability Scale (SUS) / Task Completion | `>= 80 / 100` SUS score | User Acceptance Testing (UAT) researcher cohort |
| **Export Fidelity** | Zero-Error `.pptx`, `.svg`, `.html`, `.bib` Exports | `>= 98%` valid output files | Export validator & integration suite |

---

## 8. Future Enhancements

- **Automated Live Faithfulness Scoring (RAGAS / Cosine Verifier):** Compute real-time sentence-level entailment & grounding scores (`0.0–1.0`) on every RAG answer and surface verification badges directly in the UI.
- **PaddleOCR / Tesseract Worker Queue:** Automatic OCR fallback for scanned historical PDFs during Celery ingestion.
- **Vision-Language Chart & Figure Understanding:** Multimodal VLM ingestion for interpreting plots, microscope images, and tables inside scientific PDFs.
- **Graph-RAG Knowledge Graph Integration:** Neo4j/graph relationships linking shared DOIs, co-authors, and conflicting findings across entire user libraries.
- **Federated arXiv / PubMed Import + OAuth2/SAML SSO:** Direct 1-click paper ingestion from public repositories and institutional Single Sign-On.

---

## 9. Assumptions

- Researchers primarily upload digitally generated PDF, DOCX, or TXT academic papers (`<= 50 MB` per file).
- Host or container environments provide at least `4 vCPU` and `8–16 GB RAM` when running local CPU HuggingFace inference (`all-MiniLM-L6-v2` and `Qwen2.5-0.5B-Instruct`).
- External cloud acceleration (Groq / Gemini / CrossRef metadata enrichment) relies on valid API keys and outbound HTTPS access; local fallback engines remain operational offline.
- Every relational entity uses UUID v4 primary keys and PostgreSQL 16 (`pgvector`), with SQLite supported only for constrained local testing.

---

## 10. Risks & Mitigations

| Risk | Severity | Impact | Mitigation Strategy |
| :--- | :---: | :--- | :--- |
| **LLM Hallucination / Ungrounded Claims** | High | Erodes scholarly trust in RAG outputs | Enforce strict `document_id` filtering, `[Page N]` tagging, deterministic local decoding (`do_sample=False`), verbatim quotes, and side-by-side PDF inspection. |
| **Embedding Dimension Mismatch (`384` vs `1536`)** | High | Vector insert failures between Qdrant and `pgvector` | Align `EMBEDDING_DIMENSION` cleanly across `.env.example`, `config.py`, Qdrant collections, and Alembic SQL migrations. |
| **Groq/Gemini Rate Limits or Offline Mode** | Medium | Studio/Infographic/Translation failures | Implement exponential retry backoff, concurrency semaphores (`Semaphore`), local Qwen/TF-IDF fallbacks, and clean error notifications. |
| **Large PDF Parsing Blocking Event Loop** | Medium | Slow API responses or HTTP timeouts | Offload parsing/embedding/synthesis to Celery 5 queues (`document_parsing`, `vector_embeddings`) with Gunicorn timeout tuning (`600s`). |
| **LaTeX / Markdown Table Mangling in Translation** | Medium | Broken academic equations or formatting | Protect math blocks (`$...$`, `$$...$$`) and table delimiters during smart chunking (`8,000` chars) prior to LLM translation. |

---

## 11. Stakeholders

| Stakeholder | Role / Organization | Responsibilities |
| :--- | :--- | :--- |
| **Arpit Mahajan** | Lead Architect & Full-Stack Developer (Group G11) | Core FastAPI backend, RAG orchestrator, DevOps, and release integration |
| **Dakshit Arora** | Backend & Vector Systems Contributor (Group G11) | Database models, ingestion pipelines, and QA verification |
| **Devanshu Thakur** | Frontend & Visual Studios Contributor (Group G11) | Next.js App Router UI, Mermaid/Presentation studios, and diagrams |
| **Mannat Sharma** | AI Research & Documentation Contributor (Group G11) | NLP detection heuristics, citations hub, testing, and academic documentation |
| **Academic Evaluators & Peer Researchers** | Department Faculty & Beta Cohort | UAT feedback, compliance verification, and benchmarking sign-off |

---

## 12. Revision History

| Version | Date | Author | Summary of Changes |
| :--- | :--- | :--- | :--- |
| `1.0.0` | `2026-12-29` | Group G11 / AI Architect | Initialized unified Single Source of Truth `docs/PRD.md` aligned with codebase, architecture, design tokens, rules, tasks, and memory docs. |
