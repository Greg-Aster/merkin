# Ainekio Visual & UX Overhaul — Edit Log

Chronological log of all applied visual, graphic design, layout, and whole-site IA changes across `apps/ainekio`. Every entry records the canonical owners changed, what was removed/consolidated, where relocated features live, and validation evidence.

---

## 2026-12-01 — Foundation, Surface #1 (Homepage) & Surface #4 (Reference Library)

### 1. Standards & Sitewide Graphic Foundation
- **Files changed:**
  - `docs/WEB_DESIGN_AND_IA_STANDARDS.md` — Added Section 6 (*Layout, Visual Hierarchy, UX & Anti-AI-UI-Slop Gate*, *Industrial Hardware Monograph* identity, and *7-Question Visual, Layout & UX Gate*).
  - `apps/ainekio/src/styles/main.css` — Upgraded dark canvas to **Option A (Layered Anodized Graphite `#0c1218`)** with overhead studio radial falloff and `40 px` architectural dot register; added canonical tokens (`--chamfer-sm-outer`, `--chamfer-sm-inner`, `--chamfer-border-subtle`, `--surface-panel`, `--surface-recessed`, `--band-slate`, `--hairline-strong`, `--rim-top`, `--lineage-v1`, `--lineage-v2`, `--lineage-v3`, `--signal-live`).

### 2. Surface #1 — Homepage
- **Files changed / added:**
  - `apps/ainekio/src/components/AinekioHome.astro`
  - `apps/ainekio/src/components/RobotModelViewer.svelte`
  - `apps/ainekio/src/lib/robot-faces.ts`
  - `apps/ainekio/src/components/SystemArchitectureStage.svelte` *(new `client:visible` Svelte island)*
- **What changed:**
  - **Hero:** Lifted display `<h1>` (two-tone contrast), intro sentence, and 2 CTAs out of the outer chamfered box onto the open graphite canvas; integrated a crisp top registration bar (`AINEKIO // QUADRUPED ROBOTICS & LOCAL AI`) paired with the live bench telemetry link (`/posts/project-overview/#project-status`); framed the 3D CAD Studio cleanly as a standalone chamfered stage (removed extra top hairline on `.robot-viewer.is-hero-embed` and cleaned internal filename shorthand in viewer spec labels).
  - **`01 / LINEAGE`:** Replaced 6-element generation cards with 45° chamfered matte specimen plates carrying recessed studio renders, corner `DOF` spec stamps with physical-truth lineage keys (V1 cobalt, V2 crimson, V3 amber), title, 1-sentence summary, and 1 primary link. *(Rejected and deleted an intermediate redundant horizontal scale bar because the 1:1 3D lineup already demonstrates physical scale.)*
  - **`02 / SYSTEM ARCHITECTURE`:** Framed inside a lifted brushed-slate chamfered chapter band (`32 px` gridlines + `+` corner registration marks) housing:
    1. `SystemArchitectureStage.svelte` — 4 real end-to-end robot scenarios (*Voice → Walk*, *Leg Stall Reflex*, *Vision Greeting*, *Nightly Memory*) paired with the complete **43-expression** firmware face engine (`ROBOT_FACE_CATALOG` + `createRobotFacePreview` exported directly from `robot-faces.ts`, zero Three.js dependency) across V1 OLED, V2 Visor, and V3 Cyclops with live `faces.def` telemetry.
    2. Restored borderless 2-column Swiss 6-subsystem specification index (`01`–`06`) ensuring direct homepage access to **Ainekio OS (`/posts/ainekio-os/`)** and all subsystems without bulky cards.
  - **`03 / BENCH & MOTION`:** Removed box-inside-box outer `.home-stage` shell; paired chamfered carpet walking video frame (borderless caption beneath) with 2 dark-ground highlight plates (`Physical Hardware` + `Browser Simulator`).
  - **`04 / BUILD JOURNAL`:** Replaced 4 boxed 2×2 cards with a borderless 3-column Swiss editorial log (`Date + Topic | 16:10 Thumbnail | Headline + Summary`) for the 3 latest milestones plus header links to `/updates/` and `/archive/`.
- **What was removed & where it remains accessible:**
  - Redundant `caption` paragraph and `.hero-status-bar` glued below the 3D canvas → bench status moved to the top hero registration bar (`/posts/project-overview/#project-status` + `/updates/`).
  - Generation card secondary links (`Hardware & BOM`, `Kanzagroth Redesign`, `V3 Notes`) → linked inside each generation's primary guide (`/posts/ainekio-v1/`, `/posts/ainekio-v2/`, `/posts/ainekio-v3-preview/`) and `/archive/`.
  - White-background `V2 Wiring` schematic and `59 LCD Faces` contact sheet from homepage → remain in `/gallery/#diagram-assembly-reference` and `/gallery/#lcd-face-contact-sheet` (and live 43-expression procedural engine is now interactive directly in `02 / SYSTEM ARCHITECTURE`).
  - Bulky 6-box `.home-directory` wall → replaced by the borderless Swiss 6-subsystem index on `/` + promoted visual subsystem tabs on `/archive/`.
  - 4th journal card on homepage → all 26 entries remain on `/updates/`.
  - Redundant `.home-library-bar` footer strip → `/archive/` and `/about/` remain in `04 / BUILD JOURNAL` header, global Navbar, and Site Footer.

### 3. Surface #4 — Reference Library Hub
- **Files changed:**
  - `apps/ainekio/src/components/ArchivePanel.astro`
- **What changed:**
  - Lifted `/archive/` out of the outer `.card-base` box onto the open graphite canvas with a top registration bar (`LIBRARY // 57 TECHNICAL DOCUMENTS` + `System Overview →` · `Build Journal →`).
  - Promoted all **6 subsystems** (with counts) and **V1 / V2 / V3 / Cross-version** lineage filters into direct one-click visual quick-filter tabs synchronized bidirectionally with URL query parameters, progressive-enhancement `<form>` controls, and browser history.
  - Unified typography, squared `2 px` technical tags, physical-truth V1/V2/V3 lineage color keys, and hairline list rows (removed `999px` pill bubbles and mismatched yellow V1 border).
- **What was removed:** Outer redundant `.card-base` box and inconsistent rounded pill badges; zero links, filters, or articles removed.

### Validation Evidence (2026-12-01)
- `pnpm --filter @merkin/ainekio type-check`: **pass** (exit 0).
- `git diff --check`: **pass** (exit 0).
- Live dev server verification:
  - `http://localhost:4321/`: **HTTP 200**, verified `SystemArchitectureStage` (`4` scenarios, `43` firmware expressions, `recipe-telemetry`), `6` subsystem index rows, `3` generation plates, `3` journal rows, zero `scale-bar-strip`, zero `home-library-entry`, required `check:flow` links present (`/archive/`, `/posts/ainekio-v1/`, `/posts/project-overview/`, `/posts/ainekio-os/`).
  - `http://localhost:4321/archive/`: **HTTP 200**, verified `13` quick-filter tabs, `57` articles (`data-library-entry`), and all `4` progressive-enhancement form fields (`topic`, `generation`, `kind`, `q`).
  - Vite client module `/src/components/SystemArchitectureStage.svelte`: **HTTP 200**.
- Full production build & verification suite (`nice -n 10 pnpm --filter @merkin/ainekio build && nice -n 10 pnpm --filter @merkin/ainekio check`): **PASS** (exit 0) — `63` pages built, Pagefind indexed `60` pages (`8,113` words), `type-check` pass, `test:base-path` (`4/4`), `check:seo` pass (`58` image/dimension checks), `check:flow` pass (`57` articles, 24-milestone journal sequence, library coverage), `check:gallery` pass (`91` entries, `19` H.264 videos).

---

## 2026-12-02 — `_headers` Caching Repair, Surfaces #2, #3, #5, #6 & De-Duplication Pass

### 1. Cloudflare Pages `_headers` HTML Caching Repair & Regression Guard
- **Files changed:**
  - `apps/ainekio/public/_headers`
  - `apps/ainekio/scripts/check-seo.mjs`
- **Root cause & fix:**
  - `/gallery/*` in `public/_headers` matched the `/gallery/` HTML document on Cloudflare Pages and served `Cache-Control: public, max-age=31536000, immutable`, causing browsers to retain stale HTML referencing rotated `/_astro/*.css` hashes (`text/html` MIME mismatch under `X-Content-Type-Options: nosniff`).
  - Replaced `/gallery/*` with explicit `Cache-Control: public, max-age=0, must-revalidate` on `/gallery`, `/gallery/`, and `/gallery/index.html`, paired with bounded `stale-while-revalidate` caching on `/gallery/*.webp` and `/gallery/*.mp4`.
  - Added an automated build-gate assertion in `scripts/check-seo.mjs` guaranteeing only content-hashed `/_astro/*` assets carry `immutable`.

### 2. Surface #5 — Media Gallery (`/gallery/`)
- **Files changed:**
  - `apps/ainekio/src/pages/gallery.astro`
  - `apps/ainekio/src/components/ShareBar.astro`
- **What changed:**
  - Lifted `/gallery/` out of the boxed `.card-base` wrapper onto the anodized graphite canvas with a top registration bar (`MEDIA ARCHIVE // 95 ITEMS` + `Build Journal →` · `Reference Library →`), display `<h1>`, and squared monochrome `ShareBar`.
  - Replaced rounded cyan `.jump-pill` bubbles and `backdrop-filter` chrome with a sticky hardware instrument jump-bar (`01`–`05` + tabular counts).
  - Applied Swiss numbered section rule bars (`01 / WORKBENCH PHOTOS` through `05 / CAD & SIMULATOR`), replaced 95+ cyan non-interactive `.media-label` tags with quiet monospace stamps, and framed the 9 white-ground wiring/plot schematics inside neutral `#e9eef4` drafting-paper mats recessed in dark `#070b10` bezels.

### 3. Surface #3 — Build Journal & Project Status (`/updates/`)
- **Files changed:**
  - `apps/ainekio/src/pages/updates.astro`
  - `apps/ainekio/src/components/ProjectStatus.astro`
  - `apps/ainekio/src/content/updates/site-updates.md`
- **What changed & what duplicate content was removed:**
  - Lifted `/updates/` onto the open graphite canvas with top registration bar (`BUILD JOURNAL // 27 DATED MILESTONES`), squared `--surface-inset` subsystem filter tabs, and 3-column Swiss monograph rows using physical-truth `V1`/`V2`/`V3` color keys (eliminating `999px` pills and yellow `.is-v1` badges).
  - Upgraded `ProjectStatus.astro` into a chamfered brushed-slate specimen band (`--chamfer-sm-outer`, `--surface-panel`, `--rim-top`, square `--signal-live` pip with zero glow ring).
  - **De-duplicated:** Omitted the multi-sentence `current.note` summary in `compact` mode on `/updates/` (which repeated Entry #1 verbatim immediately above it; full `current.note` + 3-column `current.areas` remain on `/posts/project-overview/#project-status`), and replaced the bottom `# About the build journal` duplicate `<h1>`/accordion with a single-line archive pointer to `/posts/v1-original-posts/`.

### 4. Surface #2 — Article & MDX Reading Layout (`/posts/[...slug]/`)
- **Files changed:**
  - `apps/ainekio/src/pages/posts/[...slug].astro`
  - `apps/ainekio/src/styles/markdown.css`
  - `apps/ainekio/src/components/misc/License.astro`
  - `apps/ainekio/src/content/posts/Project-Overview.mdx`
  - `apps/ainekio/src/content/posts/2026-12-01-Simulator-Proving-Grounds-Gamepad-and-Usability-Push.mdx`
- **What changed & what duplicate content was removed:**
  - Replaced the outer 5,000 px `clip-path` `.card-base` wrapper with a crisp matte reading sheet (`--rim-top`, `--hairline`), monograph breadcrumb registration bar, physical-truth lineage key stamp, tabular monospace dates/reading time, and unified `--surface-panel` sticky TOC rail.
  - Updated `markdown.css` with a `70ch` prose measure (while preserving full-width figures, 3D studios, videos, and scrollable tabular-numeral tables), Gestalt heading rules, recessed code blocks, and hairline blockquotes.
  - **De-duplicated:** Removed the duplicate publication date inside `.article-period` and replaced the bulky 5-field watermarked `SharedLicense` box (which repeated article title, raw URL, author, and publish date at the bottom of all 58 articles) with a single-line monograph colophon in `apps/ainekio/src/components/misc/License.astro`.

### 5. Surface #6 — About Page & Shared Shell (`/about/`, `Footer`, `SimulatorCta`, `Navbar`, `404`)
- **Files changed:**
  - `apps/ainekio/src/pages/about.astro`
  - `apps/ainekio/src/content/spec/about.md`
  - `apps/ainekio/src/components/Footer.astro`
  - `apps/ainekio/src/components/SimulatorCta.astro`
  - `apps/ainekio/src/components/Navbar.astro`
  - `apps/ainekio/src/pages/404.astro`
- **What changed & what duplicate content was removed:**
  - Lifted `about.astro` out of 4 nested `.card-base` shells onto the open graphite canvas; replaced the 5 rainbow-colored (`emerald`/`cyan`/`amber`) icon cards with a 2-column monochrome machined repository & simulator index (`01`–`04`, cyan strictly on hover).
  - **De-duplicated:** Removed duplicate repository and licensing/contact sections in `spec/about.md` that repeated the hero directory and sticky `SPECIFICATION SHEET` sidebar word-for-word on the same screen.
  - Calmed `Footer.astro` links to muted neutral slate (`rgb(203 213 225 / 0.72)`) with `--primary` hover, aligned `SimulatorCta.astro` onto `--chamfer-sm-outer` + `--surface-panel`, and aligned `Navbar.astro` dropdown & `404.astro` onto canonical monograph tokens.

### Validation Evidence (2026-12-02)
- `nice -n 10 pnpm --filter @merkin/ainekio build && nice -n 10 pnpm --filter @merkin/ainekio check`: **PASS** (exit 0) — `64` pages built, Pagefind indexed `61` pages, `type-check` pass, `test:base-path` (`4/4`), `check:seo` pass (including new `_headers` HTML immutability guard + `59` social image checks), `check:flow` pass (`58` articles, unbroken `25`-milestone journal chain), `check:gallery` pass (`95` entries, `19` H.264 videos).
- Multi-viewport headless Chrome audit (`1440 px`, `820 px`, `390 px` across `/`, `/gallery/`, `/updates/`, `/archive/`, `/about/`, `/posts/project-overview/`, and `/posts/2026-12-01-simulator-proving-grounds-gamepad-and-usability-push/`): **21/21 PASS** — zero horizontal overflow (`scrollWidth <= innerWidth`), single `<h1>` on every route, zero runtime exceptions.
