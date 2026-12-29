# Docly — Design System Specification (`DESIGN.md`)

![Docly UI Components and Typography Card](assets/design-components-card.svg)

---

## 1. Design Principles

1. **Evidence-First Clarity:** Typography, citation badges (`[Page N]`), and split-screen PDF controls prioritize legibility and effortless claim verification over decorative clutter.
2. **Minimal & Translucent Glassmorphism:** Layered frosted cards (`.glass-card`, `.glass-panel`) establish spatial depth across complex analytical studios without visual noise.
3. **Token-Driven Cross-Mode Consistency:** All surfaces, borders, text, and focus rings consume semantic CSS HSL variables defined in `frontend/src/app/globals.css`, guaranteeing harmonious light and dark modes.
4. **Accessible High Contrast:** Primary actions, status pills, and body text maintain strong luminance contrast across deep aubergine (`#300039`) dark themes and crisp alabaster (`#f9f9fb`) light surfaces.
5. **Responsive Dual-Pane Ergonomics:** Research workflows adapt seamlessly from desktop split-screen viewers (`react-pdf` + RAG chat) down to single-column mobile inspection labs (`Comparison` and `AI Detection`).

---

## 2. Color Palette

![Docly Color System Swatches](assets/design-palette-card.svg)

### Semantic Color Tokens (Dark Mode Default Aesthetic + Light Mode Mapping)

| Semantic Token | Light Mode Hex (`HSL`) | Dark Mode Hex (`HSL`) | Usage Rules |
| :--- | :--- | :--- | :--- |
| **Primary** | `#5D429F` (`257 41% 44%`) | `#7357B8` (`257 41% 54%`) | Primary CTAs, active sidebar indicator, focus rings (`--ring`), active citation highlights. |
| **Secondary** | `#E7E3F3` (`254 36% 92%`) | `#382E61` (`254 36% 28%`) | Secondary buttons, inactive filter pills, subtle hover fills (`--secondary`). |
| **Accent / Cyan** | `#38BDF8` (`199 95% 60%`) | `#38BDF8` (`199 95% 60%`) | Micro-labels, scrollbar hover highlight, telemetry metrics, studio badges. |
| **Success** | `#10B981` (`160 84% 39%`) | `#34D399` (`158 64% 52%`) | `Vector Indexed` / `completed` status pills, human authorship indicators, Toast success state. |
| **Warning** | `#F59E0B` (`38 92% 50%`) | `#FBBF24` (`43 96% 56%`) | `Parsing` / `embedding` queue badges, rate-limit notices, amber highlight markers. |
| **Error (Destructive)** | `#EF4444` (`0 84% 60%`) | `#7F1D1D` (`0 62.8% 30.6%`) | Failed ingestion, validation errors, delete actions, high AI-probability flags (`--destructive`). |
| **Background** | `#F9F9FB` (`240 14% 98%`) | `#300039` (`291 100% 11.2%`) | Global viewport canvas (`--background`) behind shell navbar, sidebar, and main content. |
| **Surface (Card)** | `#FFFFFF` (`0 0% 100%`) | `#2B2249` (`254 36% 21%`) | Glass cards, modals, dropdowns, and right-hand chat pane (`--card`, `--popover`). |
| **Text Primary** | `#300039` (`291 100% 11.2%`) | `#F9F9FB` (`240 14% 98%`) | Headings, primary copy, active navigation items (`--foreground`). |
| **Text Secondary** | `#665D8A` (`254 20% 45%`) | `#B8B3CC` (`254 20% 75%`) | Supporting hints, document byte counts, timestamps, placeholders (`--muted-foreground`). |
| **Border** | `#D6D1E6` (`254 20% 86%`) | `#3D3268` (`254 36% 30%`) | Hairline dividers, card strokes, and subtle `rgba(255,255,255,0.12)` glass rims (`--border`). |

---

## 3. Typography

- **Primary Font Family:** `Inter` loaded via `next/font/google` (`subsets: ["latin"]` in `frontend/src/app/layout.tsx`), rendered with `antialiased` and `font-feature-settings: "rlig" 1, "calt" 1`.
- **Monospace Family (Code, DOIs, BibTeX, Tokens):** UI monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) inside `@monaco-editor/react`, citation blocks, and Mermaid source viewers.

| Element | Size (`rem` / `px`) | Weight | Line Height | Usage |
| :--- | :--- | :---: | :---: | :--- |
| **H1 (Page Hero / Landing)** | `2.25rem` (`36px`) – `3rem` (`48px`) | `700`–`800` (Bold/ExtraBold) | `1.15` | Landing hero headline & top-level studio titles. |
| **H2 (Section Header)** | `1.5rem` (`24px`) | `700` (Bold) | `1.25` | Workspace module headers (e.g., *Research Repository & Ingestion Hub*). |
| **H3 (Card / Panel Title)** | `1.125rem` (`18px`) | `600` (SemiBold) | `1.35` | Glass card headings, active document title, assistant header. |
| **Body (Default UI / Copy)** | `0.875rem` (`14px`) – `1rem` (`16px`) | `400` (Regular) | `1.55` | Markdown summaries (`@tailwindcss/typography`), chat responses, comparison prose. |
| **Small (Meta / Labels)** | `0.8125rem` (`13px`) | `500` (Medium) | `1.45` | Button labels, sidebar links, form field labels, file sizes. |
| **Caption (Badges / Footers)** | `0.75rem` (`12px`) | `500`–`600` (Medium/SemiBold) | `1.3` | `[Page N]` citation pills, keyboard shortcuts (`Ctrl+K`), global attribution footer. |

---

## 4. UI Components

### 4.1 Buttons
- **Primary CTA:** Background `#5d429f` (hover subtle glow), text `#f9f9fb`, `rounded-[10px]` / `rounded-lg`, height `38px–42px`, font `13px–14px SemiBold`. Disabled state reduces opacity to `50%` and shows `HeartbeatLoader` or spinner.
- **Secondary / Ghost:** Uses `bg-secondary` or subtle border (`border-border`), transitions cleanly on hover (`transition-all duration-200`).
- **Destructive:** Red semantic fill/outline (`--destructive`) reserved for delete-document or session-purge confirmations inside `Modal.tsx`.

### 4.2 Input Fields (`.glass-input`)
- Height `40px–44px`, `rounded-lg`, `.glass-input` translucent fill (`rgba(43, 34, 73, 0.55)` dark / `rgba(255,255,255,0.9)` light).
- Focus ring glows (`border-color: #5d429f; box-shadow: 0 0 15px rgba(93, 66, 159, 0.35)`).
- Inline validation errors display destructive red border and helper text beneath the field via `react-hook-form`.

### 4.3 Cards (`.glass-card`, `.glass-panel`)
- Standard border radius `--radius: 0.75rem` (`12px`), `backdrop-filter: blur(16px)` (`.glass-card`) or `blur(20px)` (`.glass-panel`).
- Document cards show file type chip (`PDF` / `DOCX`), title, size + page count, semantic indexing pill (`Vector Indexed`), and quick actions (`Chat`, `Deck`, `Delete`).

### 4.4 Badges & Citation Pills
- **Status Pills:** `Vector Indexed` (Emerald), `Active Context` (Primary Violet), `Parsing / Embedding` (Amber), `New` / `AI Deck` / `10 Langs` sidebar tags.
- **Citation Markers:** Clickable `[Page N]` badges with cosine confidence tooltip (`Page 1 (37%)`) linking directly to Zustand `setTargetCitationPage(N)`.

### 4.5 Alerts & Toasts (`Toast.tsx`)
- Floating bottom-right notifications (`rounded-lg`, high contrast dark `#1e293b` / emerald `#10b981` or destructive border) auto-dismissing after 4–5 seconds (`role="status"`).

### 4.6 Navigation (`Navbar.tsx`, `Sidebar.tsx`, `GlobalSearchModal.tsx`)
- **Navbar:** Fixed/sticky glass bar containing Docly brand mark, active document pill, `Ctrl+K` Global Search trigger, light/dark theme toggle, and user RBAC badge (`ADMIN` / `RESEARCHER` / `USER`).
- **Sidebar:** Collapsible left navigation suite (`isSidebarCollapsed`, mobile drawer `isMobileSidebarOpen`) listing all 11 workspace routes + active document context card at the bottom.

### 4.7 Avatars
- Circular initials monogram (`28px–36px`) filled with `#5d429f` and crisp `#f9f9fb` text paired with user full name and role subtitle.

---

## 5. Icons

- **Library:** `lucide-react` (`^0.469.0`) exclusively across navigation, actions, alerts, and studio toolbars for uniform geometric stroke style.
- **Conventions:**
  - Inline UI & button icons: `16px` (`w-4 h-4`), `strokeWidth={2}`.
  - Sidebar & header triggers: `18px–20px` (`w-4.5 h-4.5` or `w-5 h-5`).
  - Empty state & upload dropzone heroes: `32px–40px` muted tint inside a rounded violet badge.
  - Icon-only buttons (`Ctrl+K`, theme switcher, collapse chevron, trash) must always include `aria-label` and visible hover tooltip/title.

---

## 6. Layout & Spacing

- **Spacing Scale:** Standard Tailwind `4px` base grid (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`).
- **Radius Tokens (`tailwind.config.ts`):** `--radius: 0.75rem` (`lg: 12px`, `md: 10px`, `sm: 8px`), pills `rounded-full`.
- **Application Shell:** `flex min-h-screen flex-col` with `Navbar` on top, `Sidebar` (`256px` expanded / `72px` collapsed) on left, and main workspace padding `p-6 sm:p-8` (`layout.tsx`).
- **Grid Columns:** Studio summary cards and upload grids use CSS Grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`, `gap-4` or `gap-6`); split-screen RAG uses `50% / 50%` (`lg:grid-cols-2`) side-by-side layout.

---

## 7. Responsive Design

| Breakpoint | Width | Layout Rules |
| :--- | :--- | :--- |
| **Mobile (`default` < `640px`)** | `< 640px` | Sidebar converts to overlay drawer (`isMobileSidebarOpen`), split panes stack vertically (`PDF` above/collapsed toggle + `Chat`), tables scroll horizontally (`overflow-x-auto`). |
| **Tablet (`sm` / `md` `640px–1023px`)** | `640px+` | Main padding increases to `p-8`, 2-column metric & corpus card grids. |
| **Desktop (`lg` `1024px+`)** | `1024px+` | Persistent collapsible sidebar + 3-column corpus/metric grids + side-by-side RAG PDF/chat & Multi-Doc Comparison views. |
| **Wide (`xl` / `2xl` `1280px+`)** | `1280px+` | Maximum breathing room inside Reveal.js slide canvas, Mermaid zoomable viewer, and Recharts analytics dashboards. |

---

## 8. Page Templates

1. **Public Landing & Auth Templates (`/`, `/auth`):**
   Centered hero showcase with dark violet gradient, feature matrix pills, CTA pair (`Launch Workspace Dashboard`, `Request Live Demo`), and centered `.glass-card` auth forms (Login / Register).
2. **Workspace Analytics & Repository Templates (`/dashboard`, `/admin`):**
   Top header + description, action dropzone or 4-card KPI metric row (`Total Users`, `Corpus Documents`, `Qdrant Vector Chunks`, `Tokens Burned`), followed by Recharts distribution charts or document corpus cards.
3. **Dual-Pane & Studio Templates (`/chat`, `/summaries`, `/presentations`, `/mindmap`, `/infographic`, `/comparison`, `/ai-detection`, `/translation`, `/annotations`, `/citations`):**
   Left/top control panel (mode selector, language picker, or document A/B switcher) paired with live preview canvas (`react-pdf`, `react-markdown`, `Reveal.js`, `MermaidViewer.tsx`, iframe SPA preview, or `@monaco-editor/react`).

---

## 9. Imagery & Graphics

- **Brand Logo (`Logo.png` / `/logo.png`):** Rounded violet badge icon featuring stylized neural-document mark paired with clean `Docly` wordmark.
- **Custom Loader Graphic (`Loading.png`):** Rendered inside `HeartbeatLoader.tsx` with CSS `.animate-heartbeat` keyframe pulse + subtle violet drop shadow.
- **Data Visualizations:**
  - Diagrams: Dynamic Mermaid.js v11 interactive SVGs styled dynamically to match dark/light contrast, exported cleanly via `XMLSerializer`.
  - Charts: `recharts` (`ResponsiveContainer`) and standalone `Chart.js` dashboards favoring cyan `#38bdf8`, emerald `#10b981`, violet `#5d429f`, and amber `#f59e0b` series colors.

---

## 10. Interactions & States

- **Hover & Focus:** Cards gently brighten border alpha (`border-primary/40`); buttons elevate via subtle violet glow; `.glass-input:focus` triggers `0 0 15px rgba(93, 66, 159, 0.35)`.
- **Loading States:** `HeartbeatLoader.tsx` for full-panel AI synthesis; pulsing shimmer skeletons (`animate-pulse bg-muted`) for corpus tables; real-time streaming cursor during RAG SSE output.
- **Empty States:** Centered rounded icon badge + clear helper explanation and primary CTA (e.g., *"No active research document — Select a paper from the sidebar to verify authorship"*).
- **Motion:** Framer Motion (`fadeIn`, `slideUp`, spring layout transitions) keeps durations crisp (`150ms–300ms`) and respects reduced-motion expectations.

---

## 11. Dark Mode

- **Mechanism:** Class-based toggling (`darkMode: ["class"]` in `frontend/tailwind.config.ts`) driven by Zustand `useAppStore.toggleTheme()` (`frontend/src/lib/store.ts`), persisting user selection under `localStorage.getItem("docly_theme")` and syncing `document.documentElement.classList`.
- **Implementation Notes:**
  - Never hardcode hex backgrounds inside reusable components—always use semantic utilities (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`) or `.glass-card` / `.glass-panel` / `.glass-input` classes which automatically adapt between `.dark` and `html:not(.dark)`.
  - Ensure `react-pdf` pages keep crisp readable canvas contrast (`border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.5)`).

---

## 12. References

- `frontend/src/app/globals.css` — Canonical HSL theme variables, glassmorphism classes, scrollbar styling, `.react-pdf__Page__canvas`, and `@keyframes heartbeat`.
- `frontend/tailwind.config.ts` — Tailwind color mapping, `--radius`, keyframes (`accordion-down`, `pulse-glow`), and `@tailwindcss/typography` plugin.
- `frontend/src/app/layout.tsx` — `Inter` font injection, global shell layout, dev overlay suppression, and footer attribution.
- `frontend/src/lib/store.ts` — Zustand theme, auth, active document/chat, and `targetCitationPage` state contract.
