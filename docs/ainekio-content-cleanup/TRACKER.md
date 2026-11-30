# Ainekio Site Content Cleanup — Master Tracker & Scratchpad

Goal: Systematically clean `apps/ainekio` page by page using Section 5 of [WEB_DESIGN_AND_IA_STANDARDS.md](../WEB_DESIGN_AND_IA_STANDARDS.md) — removing AI slop, repeated spec dumps, internal trivia, and redundant cross-page recaps so every page has one clear job.

All completed edits, before/after metrics, and rollback notes are recorded in [EDIT_LOG.md](./EDIT_LOG.md).

---

## Canonical Single-Source-of-Truth Ownership Map

Before editing any page, check who owns the fact. Everywhere else, **link in 3–5 words instead of re-explaining**.

| Subject | Canonical Owner | Must NOT Be Repeated In |
| --- | --- | --- |
| High-level project intro & navigation | `/` ([AinekioHome.astro](../../apps/ainekio/src/components/AinekioHome.astro)) + `/posts/project-overview/` | Hero banners, footers, About spec dumps |
| V1 hardware, wiring & firmware | `/posts/ainekio-v1/` | Homepage cards, V2/V3 guides, Journal intros |
| V2 "Kanzagroth" hardware, Study A legs & shell | `/posts/ainekio-v2/` | Homepage cards, V1/V3 guides, Overview prose |
| V3 "Killdozer" CAD, ankles, Cyclops & Q6A | `/posts/ainekio-v3-preview/` | Homepage cards, V1/V2 guides, Overview prose |
| V1 vs V2 comparison | `/posts/v1-v2-comparison/` | V1/V2 intros, Homepage |
| 3D Web Simulator & Body Control Gateway | `/posts/gateway-and-simulator/` | Every post CTA / card description |
| Cockpit HUD | `/posts/ainekio-cockpit/` | Homepage directory, unrelated guides |
| Three-system neural motion & RL gaits | `/posts/three-system-neural-architecture/` | Hardware cards, Overview tables |
| Vision, face & voice loops | `/posts/vision-loop/`, `/posts/voice-loop/` | Hardware guides, About page |
| Jam & thermal protection | `/posts/jam-protection-and-thermal-safety/` | Homepage cards, Overview |
| Ainekio OS (AI runtime) | `/posts/ainekio-os/` | Hardware cards, repo summaries |
| Dated build history | `/updates/` + `2026-*` journal posts | Evergreen reference guides |
| Project background, repos & contact | `/about/` | Homepage, post footers |

---

## Page-by-Page Cleanup Checklist

### Phase 1 — Top-Level Hubs (5 pages)
- [x] **Page 1: Homepage** — `apps/ainekio/src/components/AinekioHome.astro` + top 4 entries in `site-updates.md` *(2026-11-30)*
- [x] **Page 2: About** — `apps/ainekio/src/pages/about.astro` + `apps/ainekio/src/content/spec/about.md` *(2026-11-30)*
- [x] **Page 3: Gallery** — `apps/ainekio/src/pages/gallery.astro` + 16 bloated captions in `gallery.json`/`gallery-source.json` *(2026-11-30)*
- [x] **Page 4: Build Journal Hub** — `apps/ainekio/src/pages/updates.astro` + `site-updates.md` + `ProjectStatus.astro` *(2026-11-30)*
- [x] **Page 5: Reference Library Hub** — `apps/ainekio/src/components/ArchivePanel.astro` + `apps/ainekio/src/lib/reading.ts` *(2026-11-30)*

### Phase 2 — Core Pillar Reference Guides (Audit for Overlap + Trim)
- [x] `Project-Overview.mdx` *(2026-11-30: ~2,776w → ~870w, -69%)*
- [x] `What-Ainekio-Can-Do.mdx` *(2026-11-30: ~3,335w → ~1,180w, -65%)*
- [x] `Ainekio-V1.mdx` *(2026-11-30: ~3,809w → ~1,580w, -58%)*
- [x] `Ainekio-V2.mdx` *(2026-11-30: ~2,250w → ~1,040w, -54%)*
- [x] `Ainekio-V3-Preview.mdx` *(2026-11-30: ~4,230w → ~1,620w, -62%)*
- [x] `Ainekio-OS.mdx` *(2026-11-30: ~2,200w → ~1,120w, -49%)*
- [x] `Gateway-and-Simulator.mdx` *(2026-11-30: ~2,743w → ~1,130w, -59%)*
- [x] `Ainekio-Cockpit.mdx` *(2026-11-30: ~1,650w → ~720w, -56%)*
- [x] `Three-System-Neural-Architecture.mdx` *(2026-11-30: ~1,950w → ~1,040w, -47%)*
- [x] `Gait-Development.mdx` *(2026-11-30: ~3,428w → ~1,160w, -66%)*
- [x] `Body-Design-and-Hardware.mdx` *(2026-11-30: ~1,934w → ~1,306w, -32%)*
- [x] `V1-V2-Comparison.mdx` *(2026-11-30: ~1,814w → ~1,245w, -31%)*
- [x] `How-Does-Ainekio-Stack-Up.mdx` *(2026-11-30: ~2,829w → ~2,512w, -11% incl. 14-row table; prose walls trimmed ~35%, all humor preserved)*
- [x] `Ainekio-Weapon-of-Mass-Destruction.mdx` *(2026-11-30: ~2,828w → ~2,550w, -10% light polish; essay voice & all 6 images preserved)*
- [x] `Ainekio-Companion.mdx` *(2026-11-30: ~1,466w → ~1,247w, -15%)*
- [x] `Jam-Protection-and-Thermal-Safety.mdx` *(2026-11-30: ~2,034w → ~1,570w, -23%)*
- [x] `Controller-Firmware.mdx` *(2026-11-30: ~1,545w → ~1,168w, -24%)*
- [x] `Bounded-Autonomy.mdx` *(2026-11-30: ~1,372w → ~1,151w, -16%)*
- [x] `Protocol-and-Safety.mdx` *(2026-11-30: ~1,282w → ~1,061w, -17%)*
- [x] `MetaHuman-Integration.mdx` *(2026-11-30: ~1,272w → ~933w, -27%)*
- [x] `Vision-Loop.mdx` *(2026-11-30: ~1,174w → ~976w, -17%)*
- [x] `Voice-Loop.mdx` *(2026-11-30: ~1,122w → ~902w, -20%)*
- [x] `Q6A-Chassis-and-Active-Loop.mdx` *(2026-11-30: ~671w — audited clean, dated journal study, no edits needed)*
- [x] `V1-Original-Posts.md` *(2026-11-30: ~920w → ~815w, -11%; 4 July 2026 V1 original posts preserved untouched)*

### Phase 3 — Supporting Files & Dated Build Journal
- [x] `SimulatorCta.astro` & `llms.txt.ts` *(2026-11-30: tightened CTA copy, removed internal filenames/flags from `llms.txt.ts`, fixed `~$85 BOM` attribution to V2 "Kanzagroth")*
- [x] Sept–Nov 16 Build Journal posts (18 posts) *(2026-11-30: scanned — zero copy-pasted status banners, clean historical logs)*
- [x] `2026-11-20-Clockspring-Arms-Phantom-Jams-Opt-A1-and-Megameal-Sim.mdx` *(2026-11-30: ~3,438w → ~2,578w, -25%)*
- [x] `2026-11-18-V1-P4-Revisit-NeuralPose-V5-and-3D-CAD.mdx` *(2026-11-30: ~2,604w → ~1,904w, -27%)*
- [x] `2026-11-25-Berkowitz-to-Kanzagroth-V2-Redesign-Study-A-Legs-and-Full-Autonomy.mdx` *(2026-11-30: ~2,200w → ~1,760w, -20%)*
- [x] `2026-11-28-Autonomous-Node-Workflow-Refactor-KV-Caching-and-Specialists.mdx` *(2026-11-30: ~2,101w → ~1,668w, -21%)*
- [x] `2026-11-28-Dont-Skip-Leg-Day-Bro.mdx` *(2026-11-30: ~2,070w → ~1,732w, -16%)*
- [x] `2026-11-23-Unified-P4-Firmware-V1-V3-Simulator-Multiplayer-and-Auto-Calibration.mdx` *(2026-11-30: ~1,870w → ~1,369w, -27%)*

---

## Scratchpad / Drift Guardrails
- Always propose cuts and get user sign-off on each hub/pillar before applying edits.
- Never break existing URLs/slugs or `check:flow` / `check:seo` / `check:gallery` invariants (`57` articles / unbroken 24-milestone journal sequence unless intentionally retiring/redirecting a page).
- Log every applied edit in [EDIT_LOG.md](./EDIT_LOG.md) with date, files touched, summary of cuts, and `git` recovery note.
