# Docly — Engineering Rules & Collaboration Guardrails (`RULES.md`)

![Docly AI and Human Engineering Guardrails](assets/rules-guardrails-card.svg)

---

## 1. General Principles

- [ ] **Read Source-of-Truth Docs First:** Always inspect `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, and `docs/MEMORY.md` before designing features or writing code.
- [ ] **Prioritize Simplicity & Readability:** Favor straightforward, maintainable async Python and clean modular React components over unnecessary abstractions.
- [ ] **Keep It DRY:** Reuse shared backend helpers (`RagService`, `StorageService`, `deps.py`) and frontend utilities (`api.ts`, `store.ts`, `ui/` primitives) instead of duplicating logic.
- [ ] **Small, Focused Diffs:** Scope each change cleanly to the task at hand; never mix unrelated formatting sweeps or speculative refactors into feature PRs.
- [ ] **Do Not Modify Unrelated Files:** Never alter working report generators, sibling studios, or infrastructure manifests outside the requested scope.

---

## 2. Technology & Coding Standards

| Category | Standard / Tool | Strict Rule |
| :--- | :--- | :--- |
| **Backend Language** | Python `3.11+` | Full type annotations (`typing`, Pydantic v2); async functions (`async def`) for FastAPI routes and SQLAlchemy sessions. |
| **Frontend Language** | TypeScript `^5.7` (`strict` mode) | Zero untyped `any` in new API contracts—define interfaces in `frontend/src/lib/types.ts`. |
| **Frameworks** | FastAPI `>=0.115` + Next.js `15.1.0` (App Router) | Keep route handlers thin in `backend/app/api/v1/`; isolate domain/AI logic in `backend/app/services/`. |
| **Styling** | Tailwind CSS `^3.4` + `globals.css` tokens | Use semantic HSL variables and `.glass-*` utilities from `DESIGN.md`; no ad-hoc hex colors in components. |
| **Linting & Checks** | `next lint`, `tsc --noEmit`, Python AST/pytest | Code must pass TypeScript typecheck, Next.js lint, and backend test checks before commit. |
| **Formatting** | Prettier / ESLint (TSX), PEP 8 (Python) | 2-space indent in TSX/JSON/YAML; 4-space indent in Python; meaningful docstrings on public classes/services. |
| **Dependencies** | `backend/requirements.txt`, `frontend/package.json` | Pin compatible versions explicitly; never introduce heavy dependencies where standard library or existing packages suffice. |
| **File Naming** | Route-aligned modules | Backend: `snake_case.py`; React components: `PascalCase.tsx`; hooks/lib helpers: `camelCase.ts`; docs: `UPPERCASE.md` or `kebab-case.svg`. |

---

## 3. Project Structure Rules

Maintain strict layer boundaries matching `docs/ARCHITECTURE.md`:

- **Frontend Routes (`frontend/src/app/<feature>/page.tsx`):** Page entrypoints, query wiring (`TanStack Query`), and top-level layout composition only.
- **Reusable UI (`frontend/src/components/`):** Global layout shells (`layout/Navbar.tsx`, `layout/Sidebar.tsx`) and generic primitives (`ui/Modal.tsx`, `ui/Toast.tsx`, `ui/HeartbeatLoader.tsx`).
- **Frontend API & State (`frontend/src/lib/`):** All HTTP/SSE calls go through `api.ts`; client global state stays in Zustand `store.ts`; API contracts live in `types.ts`.
- **Backend Endpoints (`backend/app/api/v1/*.py`):** Request parsing, auth dependencies (`deps.py`), calling services, and HTTP/SSE responses—never raw SQL or LLM prompt construction inside controllers unless delegated.
- **Backend Models & Schemas (`backend/app/models/`, `backend/app/schemas/`):** SQLAlchemy ORM models never leak directly over HTTP without corresponding Pydantic response schemas.
- **Services (`backend/app/services/`):** Reusable business logic (`rag_service.py`, `parser_service.py`, `citation_service.py`, `ppt_service.py`, `ai_detection_service.py`, `translation_service.py`, `comparison_service.py`, `storage_service.py`).
- **Async Background Jobs (`workers/`):** Long-running PDF/embedding/generation pipelines belong in `workers/tasks.py`, routed via Celery queues.

---

## 4. UI/UX Guidelines

- All new UI views must support both **Light** (`#f9f9fb`) and **Dark** (`#300039` / `#2b2249`) themes seamlessly.
- Every citation rendered from RAG responses must link cleanly to `useAppStore.getState().setTargetCitationPage(page)` so the `[Page N]` jump works synchronously.
- Long-running AI requests (summaries, decks, mind maps, infographics, AI detection, translation) must render explicit loading indicators (`HeartbeatLoader`) and clear error `Toast` feedback—never silent failures.
- Interactive controls must remain keyboard-accessible (`Ctrl+K` modal focus trap, visible focus states, descriptive `aria-label` on icon buttons).

---

## 5. Database & Backend Rules

- Inherit all SQL models from `app.core.database.Base` so UUID v4 primary keys and `created_at` / `updated_at` timestamps apply uniformly.
- Always use parameterized SQLAlchemy 2.0 `select(...)` statements; never interpolate raw strings into SQL queries.
- Manage async session commits/rollbacks strictly via `get_db()` dependency injection or explicit isolated engines inside background thread executors.
- Schema changes require corresponding Alembic migrations in `database/migrations/`—never mutate production schemas ad hoc.
- Keep vector metadata payloads synchronized (`document_id`, `chunk_index`, `page_number`, `content`) whenever chunks are indexed or deleted.

---

## 6. Authentication & Authorization

- All `/api/v1/*` feature routes (except `/auth/login`, `/auth/register`, and `/health`) must depend on `get_current_active_user` or role-specific guards (`ADMIN`, `RESEARCHER`, `USER`) from `backend/app/api/deps.py`.
- Enforce strict resource ownership checks (`Model.user_id == current_user.id`) on every document, chat, annotation, presentation, and search query unless explicitly elevated to `ADMIN`.
- Passwords must always be hashed with `get_password_hash` (`passlib[bcrypt]`) and verified via `verify_password`; never log plaintext passwords or JWTs.

---

## 7. API & External Services

- Enforce strict file validation before ingestion: permitted types (`pdf`, `docx`, `txt`) and `MAX_UPLOAD_SIZE_MB=50`.
- Wrap external cloud requests (`Groq`, `Gemini`, `CrossRef`, `Semantic Scholar`) in bounded timeouts, `try/except`, structured logging (`logger.error` / `logger.warning`), and graceful offline fallbacks.
- Preserve rate limiting (`SlowAPIMiddleware` default `100/minute`) across public and authenticated routes.
- Structured JSON/Markdown prompts sent to Groq/Gemini must sanitize/strip fenced wrappers before parsing JSON/HTML/Mermaid outputs.

---

## 8. Security Guidelines

- **Zero Secrets in Git:** Never commit `.env`, API keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `SECRET_KEY`), certificates, or user document PDFs; keep credentials strictly in local `.env` or deployment secrets (`k8s/02-secrets.yaml`).
- **CORS Discipline:** Configure allowed origins via `ALLOWED_ORIGINS` in `.env` cleanly for target environments.
- **Prompt Injection & Output Hygiene:** Treat document text as untrusted input—wrap document passages cleanly inside delimited context blocks and sanitize rendered HTML/Markdown safely.
- **Cascading Cleanup:** Deleting a `Document` must cleanly cascade relational records and purge associated vectors in Qdrant and objects in MinIO/S3.

---

## 9. Testing Requirements

- New backend service methods require corresponding unit/integration tests under `tests/` (`pytest` + `pytest-asyncio`) mocking external LLM/CrossRef HTTP calls where appropriate.
- Every RAG / parsing / chunking modification must verify page-number preservation (`page_number >= 1`) and cross-document isolation (`document_id` filter).
- Frontend changes must pass `npm run build` / `tsc --noEmit` and `npm run lint` with zero new errors before marking tasks complete.

---

## 10. Git & Version Control

- **Branch Naming:** Use descriptive branches prefixed by type:
  - `feat/<short-kebab-description>`
  - `fix/<short-kebab-description>`
  - `docs/<short-kebab-description>`
  - `refactor/<short-kebab-description>`
- **Commit Format (Conventional Commits):**
  `<type>(<scope>): <imperative concise summary>`
  Examples: `feat(rag): add sentence grounding verification`, `docs(architecture): document qdrant payload index`, `fix(frontend): prevent mindmap double-submit`.
- Never commit untracked scratch binaries, local SQLite test DBs (`*.db`), `node_modules/`, or `.next/`.

---

## 11. Documentation Rules

- Any change to features, API endpoints, database models, `.env` variables, or UI tokens must be reflected in the corresponding `docs/` document (`PRD.md`, `ARCHITECTURE.md`, or `DESIGN.md`) in the same PR.
- Keep `docs/TASKS.md` progress counters and `docs/MEMORY.md` session status synchronized at the end of every coding session.
- Prefer clean visual diagrams (`.svg` assets in `docs/assets/` or Mermaid blocks) over prose walls when explaining flows or schemas.

---

## 12. AI Collaboration Guidelines

- **Plan Before Editing:** Check `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, and `docs/MEMORY.md` first, outline changes, and confirm alignment with existing patterns.
- **Verify Every Symbol & Path:** Never assume a file path, table column, env var, or library version exists—read or search the repository before citing or modifying it.
- **No Hallucinations or Silent Workarounds:** Never invent test outputs, mock out broken core checks to fake a pass, or silently weaken security/validation rules. If blocked (e.g., missing credentials or offline service), stop cleanly and report exact gaps.
- **Preserve Existing Behavior:** Do not delete unrelated comments, docstrings, or working sibling code when implementing focused fixes.

---

## 13. Workflow

1. Read `docs/MEMORY.md` and `docs/TASKS.md` to pick the highest-priority pending task.
2. Create a clean feature/fix branch from updated `main`.
3. Inspect impacted files in `backend/`, `frontend/`, `workers/`, and `docs/`.
4. Implement changes adhering strictly to `ARCHITECTURE.md`, `DESIGN.md`, and `RULES.md`.
5. Run linters, type checks, and automated tests (`pytest`, `next lint`, `tsc`).
6. Update `docs/TASKS.md` & `docs/MEMORY.md` (and `PRD`/`ARCHITECTURE`/`DESIGN` if contracts changed).
7. Commit cleanly with Conventional Commits and open PR for review.

---

## 14. Definition of Done

A task is **Completed** only when ALL items hold true:

- [ ] Implementation satisfies requirements in `docs/PRD.md` and boundaries in `docs/ARCHITECTURE.md`.
- [ ] UI changes match `docs/DESIGN.md` tokens across both Light and Dark themes.
- [ ] Strict typing, input validation, error handling, and RBAC/ownership checks are verified.
- [ ] Relevant tests (`pytest`) and frontend checks (`npm run lint` / `npm run build`) ran after the final edit and passed.
- [ ] Zero secrets, debug `print()` leftovers, or unrelated file edits exist in `git diff`.
- [ ] `docs/TASKS.md` and `docs/MEMORY.md` are updated accurately.

---

## 15. Revision History

| Version | Date | Author | Summary of Changes |
| :--- | :--- | :--- | :--- |
| `1.0.0` | `2026-12-29` | Group G11 / AI Architect | Initialized engineering guardrails, coding standards, security rules, AI agent protocol, and DoD checklist. |
