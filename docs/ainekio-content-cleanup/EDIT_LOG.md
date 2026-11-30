# Ainekio Content Cleanup — Documented Edit Log

Chronological record of every content cleanup edit performed under the Section 5 editorial rules in [WEB_DESIGN_AND_IA_STANDARDS.md](../WEB_DESIGN_AND_IA_STANDARDS.md).

Each entry records:
- **Page / Files modified**
- **Before → After word count** (approximate)
- **What was cut or rewritten (and why, mapped to the 7-Question Gate)**
- **How to review or revert** (git commit hash once committed, or `git checkout -- <path>` while uncommitted)

---

## Baseline Snapshot (2026-11-30)

- **Scope:** `apps/ainekio` (`52` post files / `~103,089` total words: `23` reference guides, `25` journal entries, `4` original archive notes + `5` top-level hubs).
- **Standards codified:** Added Section 5 (*Content Design, Editorial Discipline & Anti-Slop Standards*) to `docs/WEB_DESIGN_AND_IA_STANDARDS.md`.
- **Status:** Ready to begin **Phase 1 — Page 1 (Homepage)**.

---

## Entry #1 — Phase 1, Page 1: Homepage (2026-11-30)

- **Files modified:**
  - `apps/ainekio/src/components/AinekioHome.astro`
  - `apps/ainekio/src/content/updates/site-updates.md` (`current.status` + top 4 `entries`)
- **What changed & why (7-Question Gate):**
  - **Bench status strip**: Cut internal graph counts (`47→23`) and `99.7% KV-cache` jargon into one plain 13-word summary.
  - **Three Generation cards (`V1`, `V2 "Kanzagroth"`, `V3 "Killdozer"`)**: Removed repeated millimeter envelopes, firmware filenames (`body_v1.c`, `body_v3.c`), KB sizes (`53.7 KB`), linkage ratios (`28/16/31/37 mm`, `Part_022`), and benchmark multipliers that already live in each robot's canonical guide and the 3D viewer directly above. Replaced with clean 3-fact spec lines and 1 plain sentence per robot (~65% word reduction).
  - **6 Subsystem Directory cards**: Stripped repeated `50 Hz` / sensor-model / VRAM jargon dumps (`OV5647`, `Apache-2.0 RT-DETRv2/OWLv2`, `6.56 GiB dual-model LoRA stack`), removed V1/V2/V3 duplication in Card 03, and replaced Card 06's dated Nov 28 milestone link with `/archive/?topic=metahuman`.
  - **Media Stage & Library bar**: Tightened tile labels, removed `200M-step MJX` jargon from the homepage video caption, and removed the stray `Ainekio V1 guide` leaf link from the bottom hub bar.
  - **Top 4 Build Journal cards**: Cut 70–85 word parenthetical spec-dump summaries down to crisp 1-sentence plain summaries (~75% word reduction on those 4 cards).
- **Verification:** `pnpm --filter @merkin/ainekio type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/components/AinekioHome.astro apps/ainekio/src/content/updates/site-updates.md`

---

## Entry #2 — Phase 1, Page 2: About (2026-11-30)

- **Files modified:**
  - `apps/ainekio/src/pages/about.astro`
  - `apps/ainekio/src/content/spec/about.md`
- **Before → After:** `about.md` reduced from `~610` words → `~260` words (`-57%`).
- **What changed & why (7-Question Gate):**
  - **Eliminated 4× link duplication**: Removed the hero `.about-note` repo-dump callout (and its retired 3px left stripe), removed the redundant `## Documentation index` (already in the navbar/archive), and removed the duplicate contact link list at the bottom of `about.md`—leaving the 5-card link bar as the single clean destination row.
  - **Removed V2-only hardware specs from About sidebar**: Replaced `V2 hardware snapshot` (chip/servo/LCD specs owned by `/posts/ainekio-v2/`) with 4 About-scoped facts (`Builder`, `Code license`, `Hardware & CAD`, `Contact`) and 3 hub links (`Reference Library`, `Build Journal`, `Gallery`).
  - **Stripped 360-word V1/V2/V3 spec dump in `about.md`**: Replaced mesh counts, firmware filenames, KB sizes, vertex counts, and ankle tolerances with three 1-sentence summaries linking to each robot's canonical guide.
  - **Accessibility fix**: Updated external GitHub links to `rel="noopener noreferrer"` per Section 2.
- **Verification:** `pnpm --filter @merkin/ainekio type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/pages/about.astro apps/ainekio/src/content/spec/about.md`

---

## Entry #3 — Phase 1, Page 3: Gallery (2026-11-30)

- **Files modified:**
  - `apps/ainekio/src/pages/gallery.astro`
  - `apps/ainekio/src/data/gallery.json`
  - `apps/ainekio/src/data/gallery-source.json`
- **What changed & why (7-Question Gate):**
  - **Removed stale hardcoded milestone links from Gallery header**: Dropped the Nov 28 blog links (including the Ainekio OS workflow refactor) that didn't belong in the media library hero.
  - **Cleaned hero lead & 5 section intros**: Replaced jargon-heavy multi-clause intros (`DAgger-distilled`, `v18/v19-snag-p4`, `CD74HC4067`, `Clip 26`, `Keeper Bridge`) with one plain 10–14 word sentence per section, and simplified the bottom nav to 2 hub links (`Build Journal`, `Reference Library`).
  - **Tightened 16 oversized gallery captions**: Stripped `.blend` filenames, `Scene 'v...'` tags, mesh/vertex counts (`537 active meshes`, `21,216-vert`), and part numbers (`Part_022`, `Part_023`) from the 16 longest captions (~40% shorter) and standardized V3 titles/captions on **V3 "Killdozer"**.
- **Verification:** `type-check`, `check:flow`, and `check:gallery` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/pages/gallery.astro apps/ainekio/src/data/gallery.json apps/ainekio/src/data/gallery-source.json`

---

## Entry #4 — Phase 1, Page 4: Build Journal Hub (2026-11-30)

- **Files modified:**
  - `apps/ainekio/src/pages/updates.astro`
  - `apps/ainekio/src/components/ProjectStatus.astro`
  - `apps/ainekio/src/content/updates/site-updates.md`
- **What changed & why (7-Question Gate):**
  - **Header cleanup (`updates.astro`)**: Replaced the 35-word subsystem laundry list with 1 plain sentence and replaced 3 cherry-picked leaf links with a single `Reference Library →` hub shortcut.
  - **Current Status cleanup (`site-updates.md` + `ProjectStatus.astro`)**: Cut `current.note` from ~185 words down to ~35 plain words, stripped internal eval/part-number jargon (`Part_022`, `Part_023`, `triage v36`, `tool-loop v1 12/12`, `B4 floor qualification`) from `current.areas` and `current.nextStop`, and removed the retired `4px` left stripe from `ProjectStatus.astro`.
  - **Journal index summaries (`site-updates.md`)**: Tightened the Nov 11, 16, 18, and 20 entries (plus minor title polish on Nov 6 and Oct 6) to concise 1-sentence plain summaries, and cut the collapsible "About the build journal" note down to 2 sentences.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/pages/updates.astro apps/ainekio/src/components/ProjectStatus.astro apps/ainekio/src/content/updates/site-updates.md`

---

## Entry #5 — Phase 1, Page 5: Reference Library Hub (2026-11-30)

- **Files modified:**
  - `apps/ainekio/src/components/ArchivePanel.astro`
  - `apps/ainekio/src/lib/reading.ts`
- **What changed & why (7-Question Gate):**
  - **Fixed stale robot filter options**: Replaced `In development V3 · DS3235` with `V3 "Killdozer" · DS3225 PRO` and updated V2 to `V2 "Kanzagroth" · 12-servo`.
  - **Removed cherry-picked leaf shortcuts**: Replaced 3 arbitrary guide links with a single `Build Journal →` hub shortcut matching `/updates/`.
  - **Cleaned `v1` topic description & status bar note**: Stripped part-number/firmware dump from `reading.ts`'s `v1` topic summary and tightened the helper note.
- **Verification:** `type-check` and `check:flow` passed. Phase 1 (all 5 top-level hubs) complete.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/components/ArchivePanel.astro apps/ainekio/src/lib/reading.ts`

---

## Entry #6 — Phase 2, Page 6: Project-Overview.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Project-Overview.mdx`
- **Before → After:** `~2,776` words → `~870` words (`-69%`).
- **What changed & why (7-Question Gate):**
  - **Removed subsystem-owned internals from Layer 1/2/3**: Cut pinouts (`GPIO27–30`, `GPIO49`, `ADC2_CH0`), C constants (`CARRIER_HOME_MARGIN_DEG`, `>= -27.87°`), endpoint/filenames (`detector_backend.py`, `environment-mode.json`), LoRA version names (`triage-distilled-v36`, `task-distilled-v35b`), and GPU step counts; replaced with clear layer responsibilities linking to each canonical guide.
  - **Made V1/V2/V3 table truly "at a glance"**: Cut 30–50 word spec/pinout cells down to 4–8 scannable words per cell.
  - **Cut the 20-row reference directory table**: Removed the giant table that duplicated `/archive/?kind=reference` (plus stale Nov 28 milestone links) and replaced it with a 5-item "Where to go next" list.
  - **Preserved all visuals**: Kept `<ProjectStatus />`, the 3-layer diagram, the 3-robot photo strip, and the 4-step Sense → Decide → Move & Verify → Confirm flow.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Project-Overview.mdx`

---

## Entry #7 — Phase 2, Page 7: What-Ainekio-Can-Do.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/What-Ainekio-Can-Do.mdx`
- **Before → After:** `~3,335` words → `~1,180` words (`-65%`).
- **What changed & why (7-Question Gate):**
  - **Cut duplicate V1/V2/V3 comparison table**: Replaced with a 1-sentence pointer to `Project-Overview.mdx` and each robot's canonical guide.
  - **Rewrote Sections 1–5 in behavior-first plain English**: Removed subsystem-owned internals (`107.8 KB`, `0.144 m/s`, `208 Hz IMU`, `11 primitives`, `RT-DETRv2 + OWLv2 + ByteTrack`, `YuNet + SFace`, `MoGe-2`, `99.7% KV-cache`, `6.56 GiB VRAM`, `Qwen3.5-9B`, `AES-256-GCM`, `VeraCrypt`, 23 backticked emote IDs) while keeping all videos, photos, diagrams, and links to canonical guides.
  - **Preserved & tightened Honest Current Limits**: Kept all 5 real engineering limits in crisp plain sentences.
  - **Cut 20-link footer wall**: Replaced `## Explore Deeper Guides` (and hardcoded Nov 28 milestone links) with 3 focused next-step links.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/What-Ainekio-Can-Do.mdx`

---

## Entry #8 — Phase 2, Page 8: Ainekio-V1.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-V1.mdx`
- **Before → After:** `~3,809` words → `~1,580` words (`-58%`).
- **What changed & why (7-Question Gate):**
  - **Eliminated 4× repetition of V1 CAD upgrade**: Removed the duplicate opening status callout and the verbatim 160-word summary blockquote on line 117; consolidated V1's mechanical/clock-spring revision into one clean Section 2.
  - **Stripped Blender coordinate & vertex-count trivia**: Removed raw coordinates (`(±59.14, ±67.30, 74.48 mm)`, `r = 32.53..66.51 mm`), vertex counts (`21,216 verts`, `1,419 verts`, `1,045 verts`), and `Scene 'v1'` mesh counts while preserving all real engineering tables (2S power isolation, full `ESP32-S3` GPIO map, `ESP32-P4` direct 8-ch ADC pins, 38 motions, 59 OLED expressions).
  - **Removed V2 & V3 spec dumps at the bottom**: Replaced two 150-word cross-robot spec blocks with two 1-sentence pointers to `Ainekio-V2.mdx` and `Ainekio-V3-Preview.mdx`, and trimmed the footer list to 4 focused V1 references.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-V1.mdx`

---

## Entry #9 — Phase 2, Page 9: Ainekio-V2.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-V2.mdx`
- **Before → After:** `~2,250` words → `~1,040` words (`-54%`).
- **What changed & why (7-Question Gate):**
  - **Cut the 22-entry Build Journal dump at the bottom**: Replaced with a link to `/archive/?generation=v2&kind=journal` plus the 2 key Kanzagroth redesign logs.
  - **Cut the duplicate V1 vs. V2 table**: Kept the evolution illustration + 2 plain sentences linking to `/posts/v1-v2-comparison/`.
  - **Removed internal STL part numbers & split run-on prose**: Stripped `Part_023`, `Part_009`, `Part_026`, `Part_027`, `Part_022`, `PC | 01..06`, and `STL/black/redleg/` paths while keeping all real engineering dimensions, the complete V2 spec table, all 5 wiring/assembly diagrams, and the interactive 3D viewer.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-V2.mdx`

---

## Entry #10 — Phase 2, Page 10: Ainekio-V3-Preview.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-V3-Preview.mdx`
- **Before → After:** `~4,230` words → `~1,620` words (`-62%`).
- **What changed & why (7-Question Gate):**
  - **Eliminated 5× spec repetition**: Cut the 160-word opening status callout and stopped repeating the full V3 spec chain across intro, Section 1, Section 4, and Next Steps; consolidated into one crisp 2-column V3 "Killdozer" specification table.
  - **Stripped internal CAD/code trivia**: Removed `v3-p4-ds3225pro-optA1-ankle-20261122` snapshot IDs, `Scene 'v3'`, vertex counts (`3,860-vert`, `1,173 verts`), `964 lines`, `Part_009/023/026/027/003`, and PCB sub-millimeter sizes while keeping all genuine engineering specs, all 11 CAD renders, the video, `<SimulatorCta />`, and `<RobotModelViewer />`.
  - **Tightened captions & motion-transfer prose**: Shortened every caption to 1 crisp sentence and rewrote the V2→V3 non-transfer explanation into 2 plain-English engineering points.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-V3-Preview.mdx`

---

## Entry #11 — Phase 2, Page 11: Ainekio-OS.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-OS.mdx`
- **Before → After:** `~2,200` words → `~1,120` words (`-49%`).
- **What changed & why (7-Question Gate):**
  - **Removed hardware pinout leakage**: Trimmed the `Ainekio-bot` row in Section 1 from a full V2 hardware/pinout dump down to 1 plain sentence linking to `Project-Overview.mdx`.
  - **Stripped commit hashes & internal code symbols**: Removed raw hashes (`ce743e7e`), internal schema/function/config identifiers (`EXECUTION_SCHEMA_VERSION = 2`, `store.stmt()`, `stageDocument()`, `NodeEntriesDelta`, `AIKSPK01`, `#4ade80`, `includePersonaSummary: false`, `local_files_only=True`, `triage-distilled-v36`, `task-distilled-v35b`, `gemini-4-hydrogen-low`), and stacked micro-eval percentages while preserving every core architectural concept, diagram, cognitive mode table, `6.56 GiB` model stack, and 8-stage sleep cycle.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-OS.mdx`

---

## Entry #12 — Phase 2, Page 12: Gateway-and-Simulator.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Gateway-and-Simulator.mdx`
- **Before → After:** `~2,743` words → `~1,130` words (`-59%`).
- **What changed & why (7-Question Gate):**
  - **Removed duplicate `<SimulatorCta />` banner and duplicate Virtual Simulation Manager section**: Consolidated Virtual Simulation Manager into one section and kept one `<SimulatorCta />` at the simulator heading (preserving `#game-megameal-simulator`).
  - **Stripped leaked subsystem internals & code symbols**: Removed V2 `CD74HC4067` pinouts, `NeuralPose v8` parameter/constant dumps (`826,776 params`, `CARRIER_HOME_MARGIN_DEG = 3.0`), raw git hash `ce743e7e`, script/flag names (`simulation.py`, `auto_calibration.py`, `full_parity=True`), binary opcodes (`0x01`, `AIKSPK01`), and CoACD hull counts; updated V3 references to **V3 "Killdozer"**.
  - **Preserved all 5 simulator screenshots/diagrams** with crisp 1-sentence captions.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Gateway-and-Simulator.mdx`

---

## Entry #13 — Phase 2, Page 13: Ainekio-Cockpit.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-Cockpit.mdx`
- **Before → After:** `~1,650` words → `~720` words (`-56%`).
- **What changed & why (7-Question Gate):**
  - **Stripped 25+ raw HTML DOM `#id` selectors & CSS snippets**: Removed `#cockpit-section`, `#cockpit-*-toggle`, `localStorage[...]` keys, `backdrop-filter: blur(6px)`, and inline JSON payloads (`{"op": "clear"}`) that don't belong in an operator guide.
  - **Cleaned internal file-path & buffer-size dumps**: Replaced source-file plumbing tables (`send-text.node.ts`, `coordinator-outbox.ts`, `spatial_curiosity.py`, ring sizes, JSON keys) with concise plain-English explanations.
  - **Eliminated Virtual Simulation Manager duplication**: Shortened to a 1-sentence pointer to `Gateway-and-Simulator.mdx`.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-Cockpit.mdx`

---

## Entry #14 — Phase 2, Page 14: Three-System-Neural-Architecture.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Three-System-Neural-Architecture.mdx`
- **Before → After:** `~1,950` words → `~1,040` words (`-47%`).
- **What changed & why (7-Question Gate):**
  - **Removed cross-page leakage**: Cut Ainekio OS's `6.56 GiB` LoRA/KV-cache dump and internal Python jam-fix symbols (`_sync_neural_pose_servo_feedback`, `_detect_stalled_recoils`, `above_calibration_mask = 0`, `goals.py`, `executor.py`), linking instead to `Ainekio-OS.mdx` and `Jam-Protection-and-Thermal-Safety.mdx`.
  - **Stripped file paths, line counts & filler adjectives**: Removed repeated `"commercial-clean"` / `"clean-room"` modifiers, raw internal file paths (`presence.py`, `detector_backend.py`, `test_pie_coproc.py`, `753 lines`), and hardware serials while preserving all real System-ID benchmarks, the 3 RISC-V PIE fixes, NeuralPose v8 carpet-recovery breakthroughs, and NeuralPosePresence details.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Three-System-Neural-Architecture.mdx`

---

## Entry #15 — Phase 2, Page 15: Gait-Development.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Gait-Development.mdx`
- **Before → After:** `~3,428` words → `~1,160` words (`-66%`).
- **What changed & why (7-Question Gate):**
  - **Removed 3 verbatim cross-page duplications**: Cut the duplicated `NeuralPose v8` / `CARRIER_HOME_MARGIN_DEG` section, `v18–v20` System-ID metrics, and V2-on-V3 non-transfer / V1 & V3 RL numbers (already owned by `Three-System-Neural-Architecture.mdx` and `Ainekio-V3-Preview.mdx`), replacing them with concise links.
  - **Removed commit hashes & 11-link journal wall**: Stripped raw `68a325b` commit refs and replaced the 11-link milestone list with `/archive/?topic=legs&kind=journal`.
  - **Preserved all unique locomotion assets**: Kept the 5-stage linkage table, `mechanism.png`, planar kinematics equations, `Walk / Run / Crawl / Crab` table, all 5 videos, the `"scootybooty"` debugging story, DAgger distillation + chart, and all downloadable CSV/JSON datasets.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Gait-Development.mdx`

---

## Entry #16 — Phase 2, Page 16: Body-Design-and-Hardware.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Body-Design-and-Hardware.mdx`
- **Before → After:** `~1,934` words → `~1,306` words (`-32%`).
- **What changed & why (7-Question Gate):**
  - **Removed bloated top callout & duplicated V2/V3 spec dumps**: Cut the 130-word opening callout (`sdkconfig.v1-8servo`, Milestone #21 recap) and condensed the bottom V2 (`CD74HC4067`, `GPIO49`, `107.8 KB` `MicroDuck v20`) and V3 "Killdozer" (`Option A-1`, `<= 0.27°`, `MSP2807`, `face_cyclops.c`) dumps into concise 1-line links.
  - **Stripped Blender coordinate & vertex-count noise**: Replaced raw XYZ coordinates (`(±59.14, ±67.30, 74.48 mm)`), vertex counts (`21,216` verts), and arc radii duplicated from `Ainekio-V1.mdx` with a concise mechanical summary of `FrameV1 → Frame8`, stationary vertical-knee `R2V10` arms, and concentric clock-springs.
  - **Preserved all unique V1 hardware assets**: Kept both August 2026 floor photos, the 4-view `Frame8` orthographic CAD sheet, the complete V1 BOM table (trimmed of internal script names), and the `GPIO33–37` PSRAM + dual `MINI560 PRO` power-isolation section.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Body-Design-and-Hardware.mdx`

---

## Entry #17 — Phase 2, Page 17: V1-V2-Comparison.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/V1-V2-Comparison.mdx`
- **Before → After:** `~1,814` words → `~1,245` words (`-31%`).
- **What changed & why (7-Question Gate):**
  - **Removed bloated 3-bullet intro & V3 spec dump**: Replaced three ~90-word bullets (including an out-of-scope V3 "Killdozer" spec dump and Milestone #21 recap) with a 2-sentence V1-vs-V2 intro and a 1-line link to `Ainekio-V3-Preview.mdx`.
  - **De-cluttered all 4 comparison tables**: Stripped internal firmware/script/pinout clutter (`sdkconfig.v1-8servo`, `body_v1.c`, `derive_v1_oled.py`, `faces-v1.json`, `Part_022`, `microduck-v20-studya-p4`, `neural-pose-v8-calibrated`, raw GPIO pin lists) while preserving every dimension, mass, speed, linkage ratio, and joint-range figure.
  - **Cleaned footer**: Preserved both downloadable CSV/Python files and streamlined the 7-link footer to 4 direct generation guides.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/V1-V2-Comparison.mdx`

---

## Entry #18 — Phase 2, Page 18: How-Does-Ainekio-Stack-Up.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/How-Does-Ainekio-Stack-Up.mdx`
- **Before → After:** `~2,829` words → `~2,512` words (`-11%` overall including the 14-row leaderboard table; ~35% cut across the 3 bloated spec walls).
- **What changed & why (7-Question Gate):**
  - **Preserved 100% of authentic voice, humor & visuals**: Kept the 75-ton mech scale blueprint, Roomba/Spot/Mech jokes, lifeline protocol, cosmic-horror ending, all 4 charts/photos, the MuJoCo `showcase.mp4` video, and all 14 leaderboard rows.
  - **Stripped injected internal-spec walls**: Removed raw GPIO pins (`C4–C15`, `S0–S3`, `GPIO27–30`, `GPIO49`), solver/script identifiers (`microduck.py`, `solver="cg"`, `CARRIER_HOME_MARGIN_DEG = 3.0`, `animation_controller.py`, `ros_node.py`), and JSON/VRAM dumps (`persona/core.json`, `6.56 GiB VRAM`, `dreamer-mode.json`, `227-day decay curve`).
  - **Fixed stale figure & trimmed footer**: Updated Ainekio's leaderboard row from stale `110.4 KB` to `107.8 KB` RL and tightened the 6 Related Notes links to crisp 1-liners.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/How-Does-Ainekio-Stack-Up.mdx`

---

## Entry #19 — Phase 2, Page 19: Ainekio-Weapon-of-Mass-Destruction.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-Weapon-of-Mass-Destruction.mdx`
- **Before → After:** `~2,828` words → `~2,550` words (`-10%` light editorial polish).
- **What changed & why (7-Question Gate):**
  - **Preserved authentic essay voice & all 6 illustrations**: Kept Day-1 imprinting, sleep drift, caretaker/elderly/builder/isolation roles, Lifeline Protocol, and local-ownership argument completely intact.
  - **Removed out-of-scope spec chains & changelog chatter**: Trimmed V1/V2/V3 CAD/hardware spec chains in intro bullets & studio caption, dropped `now consolidated into 23 workflows with a 99.7% KV-cached autonomous tool loop`, stripped `"commercial-clean"` / `"clean-room"` / `107.8 KB int8` / `Schmitt-trigger` / `0.0° lateral carpet scrub` jargon, merged the duplicate closing paragraphs, and replaced the 9-link Milestone #23/#24 footer with clean repo and core guide links.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-Weapon-of-Mass-Destruction.mdx`

---

## Entry #20 — Phase 2, Page 20: Ainekio-Companion.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Ainekio-Companion.mdx`
- **Before → After:** `~1,466` words → `~1,247` words (`-15%`).
- **What changed & why (7-Question Gate):**
  - **Removed leaked adapter/model/pipeline dumps**: Stripped internal LoRA filenames (`triage-distilled-v36`, `task-distilled-v35b`), `99.7% KV-cached`, `6.56 GiB VRAM`, `23 consolidated workflows`, `2.61× Study A`, `107.8 KB MicroDuck`, `939`-row Freestyle, `RT-DETRv2 + OWLv2 + MoGe-2`, and `Milestone #24` references, linking cleanly to their owning Reference pages.
  - **Standardized naming & scannability**: Updated bare `V3` mentions to **V3 "Killdozer"** and simplified the 3-row Standalone vs. Connected capability table while keeping `companion-loop.svg`, the shake-and-greet video, and the carpet photo intact.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Ainekio-Companion.mdx`

---

## Entry #21 — Phase 2, Page 21: Jam-Protection-and-Thermal-Safety.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Jam-Protection-and-Thermal-Safety.mdx`
- **Before → After:** `~2,034` words → `~1,570` words (`-23%`).
- **What changed & why (7-Question Gate):**
  - **Stripped private symbol walls & dated changelog framing**: Removed internal function/macro/file paths (`ainekio_p4_feedback_stalled()`, `ARRIVAL_WAIT_TIMEOUT_US`, `_sync_neural_pose_servo_feedback`, `_detect_stalled_recoils`, `library_recovery.py`, `MICRODUCK_SNAG_WINDOW_US`, `trackLocomotionProgress()`, `GatewayConnection._abort_pending_motion_on_stall()`, `seed_zero_channels()`, `tests/test_p4_jam_and_thermal.py`, `"clean-room"`), plus dated Milestone #20/#21 prose framing.
  - **Preserved all unique safety physics, constants & evidence**: Kept the `156 s` burnout origin, all 7 anti-phantom-jam safeguards, `1.8 s` reverse unsnag thresholds, `[1..4094]` ADC extrapolation, the full `I²t` constants block, `LEDn_OFF_H = 0x10` single-channel cutoff, `outputs_released: true` contract, HIL test suite table, video, 8-frame floor trace, and thermal chart; standardized V3 mention to **V3 "Killdozer"**.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Jam-Protection-and-Thermal-Safety.mdx`

---

## Entry #22 — Phase 2, Page 22: Controller-Firmware.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Controller-Firmware.mdx`
- **Before → After:** `~1,545` words → `~1,168` words (`-24%`).
- **What changed & why (7-Question Gate):**
  - **Removed V2/V3 spec bloat & opening callout**: Cut the 110-word top callout recapping V2's neural/thermal stack and replaced the V2/V3 firmware spec dumps (`CD74HC4067` pinouts, `body_v3.c`, `display_ili9341.c`, `face_cyclops.c`, `964` lines, `2.1 MB`) with concise links to `Ainekio-V2.mdx` and `Ainekio-V3-Preview.mdx`.
  - **Stripped internal build trivia & historical framing**: Removed `sdkconfig.*`, `build-v1/ainekio_p4_body.bin`, `derive_v1_oled.py` `2.5×` crop, `faces-v1.json`, `52→59` changelog phrasing, and Milestone #20/#21 footer links while preserving the full `ainekio_core` split, `MCPWM` timing, `GPIO43` OLED handoff, `16 MiB` dual-OTA map, V1 `ESP32-S3 N16R8` GPIO table, bench video, and architecture diagram.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Controller-Firmware.mdx`

---

## Entry #23 — Phase 2, Page 23: Bounded-Autonomy.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Bounded-Autonomy.mdx`
- **Before → After:** `~1,372` words → `~1,151` words (`-16%`).
- **What changed & why (7-Question Gate):**
  - **Removed 4 cross-page spec leaks**: Stripped vision detector/optical-flow internals (`RT-DETRv2`, `OWLv2`, `YuNet`/`SFace`, `9-point PyrLK`), `99.69%–99.73%` KV-cache / LoRA tags, V2 Study A linkage dimensions & `CD74HC4067` GPIO pinouts, and `NeuralPose v8` tripod/Schmitt/carrier-margin constants, replacing each with a crisp pointer to its owning Reference page.
  - **Stripped internal JSON/Python identifiers & dated changelog references**: Removed `robot-autonomy-controller-mode.json`, `environment-mode.json`, `spatial_curiosity.py`, `selectActivatedOperations`, `ExecutionStore`, `Milestone #24`, and `"Don't Skip Leg Day, Bro"` while keeping all 3 modes, the 4 LLM-to-PWM safety walls, finite `1–10` step Desire plans, and both visuals intact.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Bounded-Autonomy.mdx`

---

## Entry #24 — Phase 2, Page 24: Protocol-and-Safety.mdx (2026-11-30)

- **File modified:** `apps/ainekio/src/content/posts/Protocol-and-Safety.mdx`
- **Before → After:** `~1,282` words → `~1,061` words (`-17%`).
- **What changed & why (7-Question Gate):**
  - **Removed duplicated jam/thermal callout & V2 pinouts**: Cut the 90-word top callout and condensed the 155-word bullet #3 (stripping `CD74HC4067` pin lists, `STAND_MAX_REPLANS`, `stand_hold_replans`, `body.c`, `CARRIER_HOME_MARGIN_DEG`, and `evolved from 35/20/28/38/55 mm`), linking directly to `Jam-Protection-and-Thermal-Safety.mdx` and `Ainekio-V2.mdx`.
  - **Stripped neural model tags & standardized naming**: Removed `microduck-v20-studya-p4`, `v1-microduck-p4`, `v3-microduck-p4`, `neural-pose-v8-calibrated`, and `939`-row references; updated bare `V3` to **V3 "Killdozer"** while preserving both tables, both diagrams, and every wire/lease/failsafe invariant.
- **Verification:** `type-check` and `check:flow` passed.
- **Revert:** `git -C /home/greggles/Projects/merkin checkout -- apps/ainekio/src/content/posts/Protocol-and-Safety.mdx`
