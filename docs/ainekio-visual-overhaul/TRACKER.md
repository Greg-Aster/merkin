# Ainekio Visual & UX Overhaul — Master Tracker & Per-Page Plans

Master workflow for migrating `apps/ainekio` to the **Industrial Hardware Monograph** visual system documented in [VISUAL_SYSTEM.md](./VISUAL_SYSTEM.md) and Section 6 of [WEB_DESIGN_AND_IA_STANDARDS.md](../WEB_DESIGN_AND_IA_STANDARDS.md).

All completed visual edits, removals, and validation evidence are logged in [EDIT_LOG.md](./EDIT_LOG.md).

---

## Whole-Site Feature & Accessibility Map

Every core feature and destination in `apps/ainekio` must remain directly discoverable as a connected system:

| Capability / Feature | Canonical Owner | Primary Entry Points Across Site |
| --- | --- | --- |
| Live 3D CAD & Motion Studio (1:1 V1/V2/V3) | `/` ([AinekioHome.astro](../../apps/ainekio/src/components/AinekioHome.astro)) + [RobotModelViewer.svelte](../../apps/ainekio/src/components/RobotModelViewer.svelte) | Homepage Hero, V1/V2/V3 guides |
| Live Browser Physics Simulator | `https://simulator.ainek.io/` | Navbar (`Simulator`), Homepage Hero primary CTA, Footer, About, `SimulatorCta` |
| End-to-End Robot Loop & 43-Expression Face Engine | `/` ([SystemArchitectureStage.svelte](../../apps/ainekio/src/components/SystemArchitectureStage.svelte)) + `/posts/vision-loop/` | Homepage `02 / SYSTEM ARCHITECTURE`, Reference Library |
| V1 / V2 / V3 Hardware Guides & Comparison | `/posts/ainekio-v1/`, `/posts/ainekio-v2/`, `/posts/ainekio-v3-preview/`, `/posts/v1-v2-comparison/` | Homepage `01 / LINEAGE`, Reference Library Lineage Tabs |
| 6 Core Subsystems + Ainekio OS (The Mind) | `/posts/project-overview/`, `/posts/ainekio-os/`, `/archive/?kind=reference` | Homepage `02 / SYSTEM ARCHITECTURE` index, Reference Library Subsystem Tabs, Navbar `Articles → Reference Library` |
| Current Workbench Status | `/posts/project-overview/#project-status` + [ProjectStatus.astro](../../apps/ainekio/src/components/ProjectStatus.astro) | Homepage Hero telemetry bar, Overview article, Build Journal top block |
| Dated Build Journal (27 milestones) | `/updates/` ([updates.astro](../../apps/ainekio/src/pages/updates.astro)) | Navbar `Articles → Build Journal`, Homepage `04 / BUILD JOURNAL`, Reference Library header |
| Complete Article Library & Search (58 articles) | `/archive/` ([ArchivePanel.astro](../../apps/ainekio/src/components/ArchivePanel.astro)) | Navbar `Articles`, Homepage `04 / BUILD JOURNAL` header, Footer `Library`, Navbar Search |
| Photos, Floor Videos & Wiring Schematics (95 items) | `/gallery/` ([gallery.astro](../../apps/ainekio/src/pages/gallery.astro)) | Navbar `Gallery`, Homepage `03 / BENCH & MOTION` |
| Project Background, GitHub Repos, Licenses & Contact | `/about/` ([about.astro](../../apps/ainekio/src/pages/about.astro)) | Navbar `About`, Footer `About & Contact` |

---

## Surface Checklist

- [x] **Foundation — Sitewide Graphic Tokens & Canvas** (`apps/ainekio/src/styles/main.css`, `docs/WEB_DESIGN_AND_IA_STANDARDS.md`) — *Completed 2026-12-01.*
- [x] **Surface #1 — Homepage** (`apps/ainekio/src/components/AinekioHome.astro`, `RobotModelViewer.svelte`, `SystemArchitectureStage.svelte`, `robot-faces.ts`) — *Completed 2026-12-01.*
- [x] **Surface #4 — Reference Library Hub** (`apps/ainekio/src/components/ArchivePanel.astro`) — *Completed 2026-12-01.*
- [x] **Surface #2 — Article & MDX Reading Layout** (`apps/ainekio/src/pages/posts/[...slug].astro`, `apps/ainekio/src/styles/markdown.css`, `apps/ainekio/src/components/misc/License.astro`, `apps/ainekio/src/components/ShareBar.astro`) — *Completed & verified 2026-12-02.*
- [x] **Surface #3 — Build Journal Hub & Project Status** (`apps/ainekio/src/pages/updates.astro`, `apps/ainekio/src/components/ProjectStatus.astro`, `apps/ainekio/src/content/updates/site-updates.md`) — *Completed & verified 2026-12-02.*
- [x] **Surface #5 — Media Gallery & Caching Headers** (`apps/ainekio/src/pages/gallery.astro`, `apps/ainekio/public/_headers`, `apps/ainekio/scripts/check-seo.mjs`) — *Completed & verified 2026-12-02.*
- [x] **Surface #6 — About Page & Shared Shell Polish** (`apps/ainekio/src/pages/about.astro`, `apps/ainekio/src/content/spec/about.md`, `apps/ainekio/src/components/Footer.astro`, `apps/ainekio/src/components/SimulatorCta.astro`, `apps/ainekio/src/components/Navbar.astro`, `apps/ainekio/src/pages/404.astro`) — *Completed & verified 2026-12-02.*

---

## Pre-Work Plans for Remaining Surfaces

> **Rule:** Review and approve each surface's plan before any files in that surface are edited.

### Plan — Surface #2: Article & MDX Reading Layout
- **Files:** `apps/ainekio/src/pages/posts/[...slug].astro`, `apps/ainekio/src/styles/markdown.css`
- **Page job in whole-site IA:** Authoritative long-form technical reading experience for all 57 reference guides and build journal posts, with clear orientation (breadcrumb + sticky TOC) and uninterrupted reading flow (`Previous / Next / Related`).
- **Current visual & UX issues observed:**
  1. Article header badges still use ad-hoc rounded pill borders and an amber `.is-v1` border mismatch instead of the physical-truth lineage key dialect (`V1` cobalt / `V2` crimson / `V3` amber).
  2. Prose inside `.card-base.article-page` lacks an explicit comfortable reading measure (`~68–72ch`) on wide viewports, making lines stretch too long before the TOC rail.
  3. Markdown headings (`h2`, `h3`), tables, code blocks, blockquotes, and figure captions in `markdown.css` mix legacy `blog-core` spacing/colors with inconsistent borders and rounding (`rounded-xl` cover image vs. chamfered outer shell).
  4. Bottom reading path cards (`Previous / Next / Related`) and `<License>` box stack multiple nested bordered containers at the end of every post.
- **Planned graphic & UX improvements:**
  1. Bring the article header into the **Industrial Hardware Monograph** dialect: crisp top breadcrumb registration bar (`AINEKIO / SUBSYSTEM / KIND`), tabular monospace dates & reading time, squared lineage badge with `7 px` physical-truth color key, and clean display `<h1>` (`clamp(1.9rem, 3.3vw, 2.65rem)`, `-0.03em` tracking).
  2. Refine typography & reading ergonomics in `markdown.css`: calm `~68–72ch` prose column (while allowing full-width figures, 3D viewers, videos, and scrollable tables to breathe cleanly!), stronger heading proximity (`more space above than below`), crisp matte obsidian tables with tabular numerals and horizontal scroll safety on `390 px`, and refined hairline blockquotes & figure captions.
  3. Unify sticky right-rail TOC (`.toc-rail-card`) and mobile `<details class="article-contents">` onto `--surface-panel` + `--hairline` + `--font-mono-tech` index styling.
  4. Simplify the bottom reading-path block into clean hairline-separated `Previous / Next` navigation + a quiet borderless `Related` index (removing box-inside-box stacking).
- **Removals / accessibility guarantee:** Zero links or reading-path features removed. Breadcrumb, topic archive link (`/archive/?topic=...`), `data-reading-next`, `data-post-date`, robot generation label, ShareBar, TOC, Previous/Next/Related, and License all remain intact.
- **Invariants to verify:** `check:flow` (all 57 articles, unbroken 24-milestone journal chain, breadcrumb, `data-post-date`, `V1|V2|V3`, `/archive/?topic=` link, original V1 Google Docs links), `check:seo`, `type-check`, and `390 px` mobile table/figure overflow check.

---

### Plan — Surface #3: Build Journal Hub & Project Status
- **Files:** `apps/ainekio/src/pages/updates.astro`, `apps/ainekio/src/components/ProjectStatus.astro`
- **Page job in whole-site IA:** Chronological workbench milestone feed (`/updates/`) tracking dated engineering progress across V1, V2, V3, and Ainekio OS, anchored by the single canonical live `ProjectStatus` component.
- **Current visual & UX issues observed:**
  1. The entire page is wrapped inside one giant `.card-base.build-journal` chamfered box, creating box-inside-box nesting with `ProjectStatus`, `.journal-filter-chips`, and individual entry thumbnails.
  2. `.journal-eyebrow` and `.status-label` overuse cyan `--primary` on non-interactive text; `.status-dot` uses a glowing ring box-shadow (`box-shadow: 0 0 0 3px ...`) and `999px` rounding; `.topic-chip` uses inconsistent pill/rounded styles.
  3. Entry generation badges use the old yellow `.is-v1` style instead of the physical-truth V1/V2/V3 lineage keys.
  4. `ProjectStatus.astro` is shared between `/updates/` (compact) and `/posts/project-overview/` (full), so upgrading its styling upgrades both surfaces simultaneously.
- **Planned graphic & UX improvements:**
  1. Lift `/updates/` out of the giant outer `.card-base` box onto the open graphite canvas—matching `/archive/`'s clean top registration bar (`BUILD JOURNAL // 26 DATED MILESTONES` + `System Overview →` · `Reference Library →`) and monumental display `<h1>`.
  2. Upgrade `ProjectStatus.astro` to a crisp chamfered brushed-slate specimen band (`--surface-panel`, `--rim-top`, square `--signal-live` pip with zero glow ring, hairline-divided 3-column status areas on `/posts/project-overview/`, clean compact strip on `/updates/`).
  3. Style the subsystem filter chips to match the exact squared `--surface-inset` quick-tab dialect used in `ArchivePanel.astro`.
  4. Align the chronological entry list onto the crisp 3-column Swiss monograph log rhythm (`Date + Lineage key | Headline + Summary | 16:10 Thumbnail`) separated by hairlines.
- **Removals / accessibility guarantee:** Zero entries, filters, or links removed. System Overview link, Reference Library link, all subsystem topic filter links (`/archive/?topic=...&kind=journal`), compact `ProjectStatus`, all 26 entries, and the collapsible `<details>` journal notes remain intact.
- **Invariants to verify:** `check:flow` (`updates` links to `/posts/project-overview/`), `check:seo`, `type-check`, plus checking both `/updates/` and `/posts/project-overview/` where `ProjectStatus.astro` renders.

---

### Plan — Surface #5: Media Gallery
- **Files:** `apps/ainekio/src/pages/gallery.astro`
- **Page job in whole-site IA:** Visual evidence hub (`/gallery/`) for all 91 workbench photos, physical floor videos, simulation rollouts, wiring/hardware schematics, and CAD renders, with PhotoSwipe full-resolution lightbox inspection.
- **Current visual & UX issues observed:**
  1. Hero header sits in a boxed `.card-base` with cyan non-interactive eyebrow; jump pills use inconsistent rounded pill styling rather than the monograph squared tab dialect.
  2. Media cards mix dark photography, studio CAD renders, and **light-background wiring schematics** (`is-schematic`) without a dedicated clean drafting-sheet frame for light schematics.
  3. Section headers lack the Swiss `01 / WORKBENCH PHOTOS` – `05 / CAD & SIMULATOR` rule-bar rhythm used on `/` and `/archive/`.
- **Planned graphic & UX improvements:**
  1. Open editorial gallery header on the graphite canvas with top registration bar (`MEDIA ARCHIVE // 91 ITEMS` + `ShareBar`), display `<h1>`, and a clean sticky/inline squared jump-bar (`Workbench photos`, `Floor videos`, `Sim & RL studies`, `Wiring & Diagrams`, `CAD & Simulator` with tabular item counts).
  2. Apply Swiss numbered section rule bars (`01 / WORKBENCH PHOTOS` through `05 / CAD & SIMULATOR`) with generous vertical breathing room.
  3. Frame media items in crisp `--surface-panel` / `--surface-recessed` plates with tight `2–3 px` corners, clean monospace `Kind · Date` labels, and a deliberate neutral-paper drafting mat (`#e8edf2` inset frame with subtle dark bezel) specifically for light-background schematics so wiring diagrams look intentional and legible rather than like a harsh white glare box.
  4. Preserve full PhotoSwipe (`data-pswp-width`, `data-pswp-height`) lightbox attributes, `#item.id` deep anchors (linked from homepage), and MP4 download metadata.
- **Removals / accessibility guarantee:** Zero media items, section anchors (`#photos`, `#videos`, `#animation`, `#diagrams`, `#design`, and all 91 `#item.id` anchors), video downloads, or PhotoSwipe controls removed.
- **Invariants to verify:** `check:gallery`, `check:seo`, `type-check`, and live verification of deep links from `/` (`/gallery/#videos`, `/gallery/#ainekio-v2-physical-front`, `/gallery/#megameal-v2-lab-simulator`).

---

### Plan — Surface #6: About Page & Shared Shell Polish
- **Files:** `apps/ainekio/src/pages/about.astro`, `apps/ainekio/src/components/Footer.astro`, `apps/ainekio/src/components/SimulatorCta.astro`, audit of `apps/ainekio/src/components/Navbar.astro`
- **Page job in whole-site IA:** Evergreen project background, authorship, open-source/noncommercial licensing, repository directory, and contact hub (`/about/`), plus quiet, consistent global chrome (`Footer.astro`, `SimulatorCta.astro`).
- **Current visual & UX issues observed:**
  1. `about.astro` wraps 4 separate zones in `.card-base` chamfered shells (`about-hero`, `about-body`, `about-rail-card`) plus 5 `.card-base2` repository link cards featuring **rainbow colored icon tiles** (`about-icon-emerald`, `about-icon-cyan`, `about-icon-amber`)—directly violating the 60–30–10 color rule and Industrial Hardware Monograph restraint.
  2. `Footer.astro` uses bright cyan bold links across all 9 footer items, pulling visual weight away from main page content.
  3. `SimulatorCta.astro` (embedded in guides) should be audited to confirm it matches the exact chamfered brushed-slate dialect and button styling.
- **Planned graphic & UX improvements:**
  1. Lift `about.astro`'s hero onto the open graphite canvas with top registration bar (`ABOUT // INDEPENDENT ROBOTICS PROJECT`), strong display `<h1>`, and a chamfered recessed specimen frame for the physical V2 prototype photo.
  2. Replace the 5 rainbow-icon `.about-link-card` tiles with a clean, monochrome machined repository & contact index (uniform `--surface-panel`, crisp monospace labels, cyan hover only—zero emerald/amber/cyan rainbow icon boxes).
  3. Place the markdown prose in an open readable column (`~68ch`) paired with a single crisp sticky `Project Details` specification plate (`Builder`, `Code License`, `Hardware & CAD`, `Contact` + site links).
  4. Calm `Footer.astro` down: neutral muted text (`rgb(203 213 225 / 0.72)`) transitioning to `--primary` on hover, crisp `1px solid var(--hairline)` top rule, matching the registration-bar typography.
  5. Audit `SimulatorCta.astro` and `Navbar.astro` for token alignment (`--surface-shell`, `--hairline`, focus rings) without altering navbar IA.
- **Removals / accessibility guarantee:** Zero repositories (`simulator.ainek.io`, `Ainekio-bot`, `ainekio-os`, `ainekio-engine`), contact links (`greg@ainek.io`), license details, or footer links (`All Articles`, `About & Contact`, `llms.txt`, `RSS`, `Sitemap`) removed.
- **Invariants to verify:** Full production gate `pnpm --filter @merkin/ainekio build && pnpm --filter @merkin/ainekio check` across all 63 built pages, plus cross-route check at `1440 px`, `820 px`, and `390 px`.
