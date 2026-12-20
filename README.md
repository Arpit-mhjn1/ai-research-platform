# AI Research & Documental Intelligence Platform (Docly)

![Platform Architecture](https://img.shields.io/badge/Architecture-Clean%20%2F%20Modular-blue.svg)
![Python Version](https://img.shields.io/badge/Python-3.11%2B-green.svg)
![Next.js Version](https://img.shields.io/badge/Next.js-15%20App%20Router-black.svg)
![FastAPI Version](https://img.shields.io/badge/FastAPI-0.115%2B-teal.svg)
![Database](https://img.shields.io/badge/PostgreSQL-pgvector-blue.svg)
![Vector DB](https://img.shields.io/badge/Vector%20DB-Qdrant%20%2F%20pgvector-orange.svg)
![License](https://img.shields.io/badge/License-Enterprise-purple.svg)

## Overview

**Docly** is a production-grade, highly scalable, and secure SaaS platform designed for AI-powered document analysis, multi-document synthesis, scientific citation generation, AI content detection, automated presentation design, and conversational RAG (Retrieval-Augmented Generation).

Built with **Next.js 15**, **React 19**, **FastAPI (Python 3.11+)**, **PostgreSQL with `pgvector`**, **Qdrant**, **Celery + Redis**, and **Google Gemini 1.5 Pro/Flash**, the platform provides researchers, software engineers, and enterprise analysts with state-of-the-art document intelligence.

---

## Core Features

1. **Conversational RAG & Interactive PDF Highlights**: Ask complex questions across PDFs, Word documents (.docx), and research papers. Answers stream in real-time with clickable page/paragraph citations that highlight directly inside the split-screen PDF viewer (`react-pdf`). Features a truly offline, private generative AI engine powered locally by **Qwen2.5-0.5B-Instruct**.
2. **Automated Mind Map Generation**: Visually explore the hierarchical structure and key concepts of your documents. Automatically synthesizes a dynamic, interactive Mermaid.js diagram highlighting core topics and nested relationships, powered entirely by the local offline LLM for maximum privacy.
3. **Infographic Studio (SPA Generator)**: Transform uploaded documents into stunning, interactive Single-Page Application (SPA) HTML infographics. Powered by Groq's high-performance LLMs (e.g. `openai/gpt-oss-120b`), it dynamically builds highly stylized Tailwind CSS + Chart.js data visualizations that you can instantly download as a standalone HTML file.
4. **Multi-Document Comparison & Contradiction Analysis**: Compare two research papers or technical documents side-by-side using `Monaco Editor` and `react-diff-view`. Automatically generate comparative tables, highlight common topics, and uncover contradictory findings.
5. **Automated Scientific Citation Generator**: Extract exact metadata (DOI, Authors, Journal, Year) using `SciSpacy` and `CrossRef API`. Export instantly in **APA, MLA, IEEE, BibTeX, and RIS** formats.
6. **AI Presentation Generator & Preview**: Transform any document into a professional slide deck (`.pptx`) with structured agenda, key findings, charts, and tables. Preview slides dynamically using **Reveal.js**.
7. **AI Content Detection & Linguistic Analysis**: Evaluate uploaded texts using HuggingFace PyTorch `RoBERTa` and `DeBERTa-v3` models. Calculate exact **Perplexity**, **Burstiness**, and **Human vs. AI Probability**.
8. **Multi-Lingual Translation (100+ Languages)**: Translate complex research papers with **Meta NLLB-200** or **Gemini Translation**, strictly preserving technical equations, Markdown tables, and layout formatting.
9. **Hybrid Semantic Search Engine**: Perform natural language queries (`"Find papers discussing transformers across all my uploads"`) across your entire corpus with hybrid dense/sparse vector retrieval (`pgvector` + `Qdrant`) and re-ranking.
10. **Enterprise Dashboard & Admin Panel**: Monitor real-time system metrics, storage quota, API usage, translation logs, and user role management (`Admin`, `Researcher`, `User`).

---

## Architecture & Technology Stack

```
+-----------------------------------------------------------------------------------+
|                           FRONTEND (Next.js 15 / React 19)                        |
|  Tailwind CSS | Shadcn/UI | Zustand | TanStack Query | React PDF | Reveal.js      |
+-----------------------------------------------------------------------------------+
                                          |
                                    HTTPS / REST / SSE
                                          |
+-----------------------------------------------------------------------------------+
|                        API GATEWAY & BACKEND (FastAPI Async)                      |
|  OpenAPI / Swagger | JWT RBAC | Dependency Injection | SQLAlchemy 2.0 Async ORM   |
+-----------------------------------------------------------------------------------+
        |                              |                                |
        v                              v                                v
+---------------+             +-----------------+             +---------------------+
| PostgreSQL 16 |             | Redis 7 & Celery|             | AWS S3 / MinIO S3   |
| (pgvector)    |             | Async Workers   |             | Secure Object Store |
+---------------+             +-----------------+             +---------------------+
                                       |
        +------------------------------+------------------------------+
        |                              |                              |
        v                              v                              v
+---------------+             +-----------------+             +---------------------+
| PyMuPDF /     |             | Qdrant Vector DB|             | Gemini 1.5 / GPT-4o |
| Unstructured  |             | Hybrid Search   |             | LLM & Re-ranking    |
+---------------+             +-----------------+             +---------------------+
```

---
[![Architecture diagram of arpit-mhjn1/ai-research-platform](https://gitdiagram.com/arpit-mhjn1/ai-research-platform/diagram.png)](https://gitdiagram.com/arpit-mhjn1/ai-research-platform?utm_source=readme&utm_medium=picture)
---

## Quickstart & Local Development (Docker Compose)

1. **Clone & Setup Environment Variables**:
   ```bash
   cp .env.example .env
   ```
2. **Launch the Complete Enterprise Stack**:
   ```bash
   docker-compose up --build -d
   ```
3. **Launch the frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. **Access Services**:
   - **Frontend UI**: `http://localhost:3000`
   - **Backend API & Swagger Docs**: `http://localhost:8000/docs`
   - **MinIO S3 Console**: `http://localhost:9001` (Credentials: `minioadmin` / `minioadmin123`)
   - **Qdrant Vector DB Dashboard**: `http://localhost:6333/dashboard`

---

## Folder Structure

```
ai-research-platform/
├── backend/          # Python 3.11+ FastAPI Async backend, ORM models, API routes
├── frontend/         # Next.js 15 App Router, React 19, TypeScript, Tailwind, Shadcn/UI
├── workers/          # Celery asynchronous workers (parsing, embedding, AI detection, PPTX)
├── database/         # Alembic async migration scripts and PostgreSQL initialization
├── configs/          # Enterprise Gunicorn, Celery, and structured JSON logging configs
├── k8s/              # Kubernetes production manifests (Deployment, Service, HPA, Ingress)
└── tests/            # Unit, integration, and e2e test suites
```

---

## Screenshots & Platform Walkthrough

### 1. Landing Page & Architecture Overview

Hero portal highlighting Docly 2.0's Retrieval-Augmented Document Intelligence workspace, FastAPI async pipelines, Qdrant search, and quick navigation.

![Docly Landing Page](docs/screenshots/01-landing-page.png)

### 2. Research Repository & Ingestion Hub

Drag-and-drop PDF/DOCX ingestion pipeline (up to 50 MB per file) with live Qdrant vector indexing status and active document switching.

![Research Repository & Ingestion Hub](docs/screenshots/02-document-ingestion-hub.png)

### 3. Docly RAG Hub & Interactive PDF Viewer

Split-screen conversational RAG assistant with real-time streaming answers and clickable `[Page N]` source markers synchronized to the embedded PDF viewer.

![Docly RAG Hub and PDF Viewer](docs/screenshots/03-rag-assistant-pdf-viewer.png)

### 4. Document Source Derivation & Citation Hub

Automated bibliographic extraction and source derivation engine supporting CrossRef DOI resolution and self-citation exports in APA, MLA, and BibTeX formats.

![Document Source Derivation and Citation Hub](docs/screenshots/04-citation-doi-hub.png)

### 5. AI Presentation Deck Studio

Synthesizes research papers into structured multi-layout slide decks (`TITLE_BULLET`, `COMPARISON`, `CHART`) complete with presenter transcripts and binary `.pptx` export.

![AI Presentation Deck Studio](docs/screenshots/05-presentation-deck-studio.png)

### 6. Automated Mind Map Studio

Generates hierarchical concept maps rendered via Mermaid.js with interactive visual exploration and one-click `.svg` download.

![Automated Mind Map Studio](docs/screenshots/06-mind-map-studio.png)

### 7. Infographic Studio (SPA Generator)

Transforms research papers into standalone, interactive single-page HTML dashboards built dynamically with Tailwind CSS and Chart.js.

![Infographic Studio](docs/screenshots/07-infographic-studio.png)

### 8. Side-by-Side Multi-Document Comparative Lab

Compares any two uploaded documents side by side to produce an executive comparative synthesis across architectures, baselines, and contradictions.

![Side-by-Side Multi-Document Comparative Lab](docs/screenshots/08-multi-doc-comparison.png)

### 9. AI Content Detection & Linguistic Verification Lab

Analyzes documents with RoBERTa-Base / DeBERTa-v3 alongside Statistical Perplexity, Sentence Burstiness, and segment-level authorship scores.

![AI Content Detection and Linguistic Verification Lab](docs/screenshots/09-ai-detection-lab.png)

### 10. Enterprise Admin Analytics & RBAC Center

Real-time observability dashboard tracking total users, RBAC state, indexed Qdrant vector chunks, token burn telemetry, and entity distribution.

![Enterprise Admin Analytics and RBAC Center](docs/screenshots/10-admin-analytics-rbac.png)
