# Ainekio Visual & UX System — Industrial Hardware Monograph

Authoritative graphic design, layout, interaction, and whole-site information architecture reference for `apps/ainekio`. Use this document alongside [WEB_DESIGN_AND_IA_STANDARDS.md](../WEB_DESIGN_AND_IA_STANDARDS.md) and [TRACKER.md](./TRACKER.md) before proposing or applying visual edits to any page.

---

## 1. Non-Negotiable Ground Rules

1. **Whole-site system first, page second.** Never evaluate or edit a page in isolation. Before changing a surface, trace how visitors arrive from global navigation, the homepage, articles, and hubs—and where they go next.
2. **Zero-loss accessibility rule.** If a link, control, status readout, diagram, or feature is removed from a page, it **must remain genuinely accessible elsewhere in the site**—and not buried behind an obscure control. Always document its surviving canonical location in the page plan before removing it.
3. **Removing duplicate systems is encouraged.** Redundant CTA bars, copy-pasted status banners, duplicate directories, and competing visual widgets increase cognitive load and should be consolidated to one canonical owner.
4. **Plan before editing—always.** No visual or layout edits may be made to any page without first writing and aligning on a page-specific plan covering:
   - The page's single job in the whole-site IA.
   - Observed visual, typographic, hierarchy, or UX flaws in the current implementation.
   - Specific graphic and structural changes grounded in this system.
   - Exact removals/consolidations and proof that every non-duplicate feature remains accessible.
   - Verification invariants that must continue passing.
5. **Professional graphic design & UX craft.** Every surface must respect established disciplines:
   - **Swiss / International Typographic Style:** `8 px` spatial grid, strong display/body contrast, tabular monospace indexing, hairline structure over heavy boxes.
   - **Gestalt Principles:** Proximity (`inner < sibling < section`), figure-ground separation, visual continuity.
   - **Dieter Rams / Industrial Hardware Restraint:** Matte physical materiality, functional color only, zero decorative noise.
   - **Laws of UX & WCAG 2.2 AA:** Hick's Law (every control earns its place), Fitts's Law (`≥ 44 × 44 px` mobile touch targets), `≥ 4.5:1` text contrast, visible `:focus-visible`, zero layout shift or horizontal overflow (`1440 px`, `820 px`, `390 px`).
6. **Authentic engineering over marketing gimmicks.** Never add decorative animations, redundant infographic charts, particle backgrounds, fake telemetry, or canned toy demos. Any JavaScript/Svelte graphic element must demonstrate a real robot or Ainekio OS function using the project's canonical code/data—and defer loading off-screen (`client:visible`, `IntersectionObserver`, `prefers-reduced-motion`).

---

## 2. Visual Identity: Industrial Hardware Monograph (Option A)

### Canvas & Tonal Chapter Rhythm
Defined in [main.css](../../apps/ainekio/src/styles/main.css):
- **Base canvas (`html.dark`):** Layered anodized graphite (`#0c1218`)—not dead pitch-black—paired with a soft overhead studio radial falloff and a quiet `40 px` architectural drafting dot register (`rgb(255 255 255 / 0.065)`).
- **Tonal contrast between chapters:** Alternate three deliberate depth tiers as the reader scrolls so pages have clear visual pacing:
  1. **Recessed Obsidian (`--surface-recessed: #070b10`):** 3D CAD stages, live hardware display bezels, video frames, and dark studio photography wells.
  2. **Open Graphite Canvas (`#0c1218`):** Editorial display headers, borderless Swiss lists, specification rows, and long-form reading columns.
  3. **Lifted Brushed Slate (`--band-slate`, `--surface-panel`):** Featured architectural chapter bands (with subtle `32 px` drafting gridlines and `+` corner registration marks) and Tier-2 hardware specimen plates.

### Canonical Surface & Geometry Tokens
All surfaces must draw from the single source of truth in [main.css](../../apps/ainekio/src/styles/main.css):

| Token | Value / Role | Canonical Usage |
| --- | --- | --- |
| `--chamfer-outer` / `--chamfer-inner` | `11 px` 45° chamfer | Tier-1 primary shells (Navbar dock, 3D Studio stage, lifted architectural chapter bands, `.card-base`). |
| `--chamfer-sm-outer` / `--chamfer-sm-inner` | `8 px` 45° chamfer | Tier-2 hardware specimen plates, video frames, live display bezels, primary chamfered CTA buttons. |
| `--surface-shell` | Deep matte obsidian gradient | Tier-1 primary shells. |
| `--surface-panel` | Brushed dark slate gradient | Tier-2 plates, filter toolbars, structured callout panels. |
| `--surface-inset` | Recessed dark control well | Secondary buttons, filter tabs, technical metadata badges. |
| `--surface-recessed` | `#070b10` | Image/video/canvas studio wells. |
| `--rim-top` | `inset 0 1px 0 rgb(255 255 255 / 0.11)` | Subtle machined top-edge specular rim on panels and plates. |
| `--hairline` / `--hairline-strong` | `10%` / `17%` white | Structural dividers, Swiss index rows, section rule bars. |
| `--hairline-accent` | Cyan-mixed hairline | Hover and active structural edge transitions. |
| `--radius-control` / `2px–3px` | Tight machined corners | Inputs, select menus, squared badges, thumbnails. **No `999px` pill bubbles.** |

### Color Discipline (60–30–10 + Physical-Truth Hardware Keys)
- **60%** layered graphite canvas (`#0c1218`).
- **30%** matte obsidian & brushed slate surfaces (`--surface-shell`, `--surface-panel`, `--surface-recessed`).
- **≤ 10% interactive signal (`--primary` visor cyan):** Reserved strictly for clickable actions, active navigation/filter states, and focus rings. Never use accent color on static eyebrows, decorative borders, or non-interactive icons.
- **Physical-truth robot lineage keys (`7 × 7 px` square markers only):**
  - `--lineage-v1: #3b82f6` — V1 cobalt anodized lower legs.
  - `--lineage-v2: #e11d48` — V2 Kanzagroth crimson scout shell.
  - `--lineage-v3: #f59e0b` — V3 Killdozer industrial safety amber.
  - `--signal-live: #34d399` — Live bench telemetry / active feedback bus.
- Never apply rainbow borders, glowing box shadows, or mismatched colored icon boxes across sibling cards.

---

## 3. Typography, Hierarchy & Layout Rules

### Typefaces & Roles
- **Display & Body:** `Inter Variable` (`font-optical-sizing: auto`), loaded once in [MainGridLayout.astro](../../apps/ainekio/src/layouts/MainGridLayout.astro).
  - **Hero `<h1>`:** `clamp(2.35rem, 4.7vw, 3.75rem)`, `line-height: 1.03–1.08`, `letter-spacing: -0.035em` to `-0.04em`, crisp `#f8fafc` (optional two-tone silver-titanium contrast clause at `62%` opacity).
  - **Page `<h1>` (hubs/articles):** `clamp(2rem, 3.6vw, 2.85rem)`, `line-height: 1.08–1.12`, `letter-spacing: -0.03em`.
  - **Section `<h2>`:** `clamp(1.5rem, 2.5vw, 2.15rem)`, `line-height: 1.12–1.2`, `letter-spacing: -0.025em`.
  - **Body prose:** `1rem` (`16 px`), `line-height: 1.6–1.65`, reading measure bounded to **60–75 characters (`~68ch`)**.
- **Technical Monospace:** `JetBrains Mono Variable` (`--font-mono-tech`, always `font-variant-numeric: tabular-nums`).
  - Reserved strictly for brand wordmark, section indices (`01 / LINEAGE`), registration bars, timestamps, hardware spec stamps, firmware telemetry, and squared tags (`0.65rem–0.75rem`).

### Structural Patterns
- **Registration bar (top of hub pages):** Full-width bottom hairline with left monospace route coordinate (`LIBRARY // 57 TECHNICAL DOCUMENTS`) and right quiet cross-hub shortcuts or live telemetry.
- **Swiss section header:** Full-width top `1px solid var(--hairline-strong)` rule bar with `01 / SECTION` monospace index on the left and quiet action link on the right, followed by a bold display `<h2>`.
- **Borderless editorial lists:** Prefer hairline-separated horizontal rows over repetitive boxed card grids for journals, documentation indices, and archives.
- **Container depth limit:** Maximum **2 depths** (e.g., lifted chapter band → recessed pane, never box-inside-box-inside-box).
- **Card element limit:** Maximum **3 text levels** per card (Title → 1–2 line summary → 1 primary action or quiet metadata).
- **Media harmony:** Keep dark-ground CAD/photos/videos on dark stages; handle light-background wiring schematics inside dedicated labeled schematic frames on `/gallery/` or owning reference pages—never drop glaring white schematics raw into a dark hero/homepage showcase.

---

## 4. Verification & Ship Gate

Before marking any surface complete in [TRACKER.md](./TRACKER.md):
1. **Plan approved** by the Project Owner before editing code.
2. **Whole-site IA check:** Every removed/consolidated item is confirmed reachable elsewhere without regression.
3. **7-Question Visual, Layout & UX Gate** passed (see Section 6 of [WEB_DESIGN_AND_IA_STANDARDS.md](../WEB_DESIGN_AND_IA_STANDARDS.md)).
4. **Code & hygiene checks:** Remove superseded CSS, unused imports/props, and dead markup in the same change; run `git diff --check`.
5. **Technical validation:**
   - Per-surface during iteration: `pnpm --filter @merkin/ainekio type-check` + live `http://localhost:4321/<route>` HTTP 200 & DOM invariant verification.
   - Milestone / full-site gate: `nice -n 10 pnpm --filter @merkin/ainekio build && nice -n 10 pnpm --filter @merkin/ainekio check` (`type-check`, `test:base-path`, `check:seo`, `check:flow`, `check:gallery`).
6. **Log update:** Record what changed, what was deleted, where relocated features live, and validation results in [EDIT_LOG.md](./EDIT_LOG.md).
