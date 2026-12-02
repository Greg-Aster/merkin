<script lang="ts">
import { onDestroy, onMount } from 'svelte'
import {
  ROBOT_FACE_CATALOG,
  type FaceRecipeMeta,
  type RobotDisplayModelId,
  type RobotFacePreviewRenderer,
  createRobotFacePreview,
} from '../lib/robot-faces'
import { url } from '../utils/url-utils'

type ScenarioId = 'voice-walk' | 'jam-reflex' | 'room-greet' | 'nightly-memory'
type LayerTag = 'BODY · ESP32-P4' | 'GATEWAY · HOST' | 'AINEKIO OS · MIND'
type FaceCategory = 'all' | 'cognitive' | 'social' | 'gaits' | 'gestures'

interface LoopStep {
  layer: LayerTag
  title: string
  detail: string
  face: string
}

interface ScenarioSpec {
  id: ScenarioId
  code: string
  label: string
  trigger: string
  constraint: string
  href: string
  linkLabel: string
  steps: readonly LoopStep[]
}

const SCENARIOS: readonly ScenarioSpec[] = [
  {
    id: 'voice-walk',
    code: '01',
    label: 'Voice → Walk',
    trigger: 'Spoken request in a room (“Come over here”)',
    constraint: 'Planning happens in Ainekio OS; 50 Hz walking runs on-chip.',
    href: '/posts/three-system-neural-architecture/',
    linkLabel: 'Neural motion & voice loop',
    steps: [
      {
        layer: 'BODY · ESP32-P4',
        title: 'Capture wake word & audio',
        detail: 'Onboard microphone streams speech to the Host Gateway while keeping the balance loop running.',
        face: 'listening',
      },
      {
        layer: 'AINEKIO OS · MIND',
        title: 'Resolve intent & room context',
        detail: 'Local model checks attributed memory and chooses a bounded motion goal plus a spoken reply.',
        face: 'thinking',
      },
      {
        layer: 'GATEWAY · HOST',
        title: 'Check safety bounds & dispatch',
        detail: 'Gateway validates workspace limits and sends the same checked command to physical hardware or the browser twin.',
        face: 'talk_happy',
      },
      {
        layer: 'BODY · ESP32-P4',
        title: 'Execute 50 Hz neural gait & verify',
        detail: 'On-chip walking policy drives the four-bar legs across carpet, verifies joint arrival, and returns an action receipt.',
        face: 'walk',
      },
    ],
  },
  {
    id: 'jam-reflex',
    code: '02',
    label: 'Leg Stall Reflex',
    trigger: 'A front leg snags on carpet mid-stride',
    constraint: 'Local hardware safety never waits on Wi-Fi or an LLM.',
    href: '/posts/jam-protection-and-thermal-safety/',
    linkLabel: 'Jam protection & thermal safety',
    steps: [
      {
        layer: 'BODY · ESP32-P4',
        title: 'Detect joint stall via 4th-wire feedback',
        detail: 'Servo position feedback diverges from the commanded angle as the leg catches on carpet pile.',
        face: 'surprised',
      },
      {
        layer: 'BODY · ESP32-P4',
        title: 'Cut stalled joint drive locally',
        detail: 'Per-joint thermal jam protection disables torque on the blocked servo onboard with zero host round-trip.',
        face: 'angry',
      },
      {
        layer: 'BODY · ESP32-P4',
        title: 'Re-level chassis with IMU',
        detail: 'Remaining joints unload the snagged foot and settle back into a balanced upright stance.',
        face: 'upright',
      },
      {
        layer: 'AINEKIO OS · MIND',
        title: 'Log grounded physical outcome',
        detail: 'Action receipt and fault telemetry reach Ainekio OS so memory records what actually happened on the floor.',
        face: 'confused',
      },
    ],
  },
  {
    id: 'room-greet',
    code: '03',
    label: 'Vision Greeting',
    trigger: 'Someone walks into view of the front camera',
    constraint: 'Vision runs on the host bridge without stalling motor control.',
    href: '/posts/vision-loop/',
    linkLabel: 'Vision, face & presence loop',
    steps: [
      {
        layer: 'BODY · ESP32-P4',
        title: 'Stream onboard camera frame',
        detail: 'Robot shifts gaze and forwards a live camera snapshot over Wi-Fi to the Host Gateway.',
        face: 'curious',
      },
      {
        layer: 'GATEWAY · HOST',
        title: 'Run object & room detection',
        detail: 'Host bridge extracts room observations and forwards structured context without blocking the microphone.',
        face: 'listening',
      },
      {
        layer: 'AINEKIO OS · MIND',
        title: 'Recall prior context & pick gesture',
        detail: 'Ainekio OS checks recent conversations and pairs a grounded spoken greeting with a bounded wave gesture.',
        face: 'wave',
      },
      {
        layer: 'BODY · ESP32-P4',
        title: 'Perform synchronized wave & face',
        detail: 'Onboard controller executes the gesture trajectory while rendering matching procedural visor eyes.',
        face: 'happy',
      },
    ],
  },
  {
    id: 'nightly-memory',
    code: '04',
    label: 'Nightly Memory',
    trigger: 'Quiet room & scheduled overnight cycle',
    constraint: 'Physical facts stay separated from internal model reflections.',
    href: '/posts/ainekio-os/',
    linkLabel: 'Ainekio OS memory & autonomy',
    steps: [
      {
        layer: 'GATEWAY · HOST',
        title: 'Transition to quiet idle presence',
        detail: 'After prolonged quiet, the host stops active motion requests and signals low-energy idle mode.',
        face: 'bored',
      },
      {
        layer: 'BODY · ESP32-P4',
        title: 'Lower into low-torque rest pose',
        detail: 'Legs fold safely to reduce servo heat while the visor shifts into a slow breathing sleep cycle.',
        face: 'sleepy',
      },
      {
        layer: 'AINEKIO OS · MIND',
        title: 'Consolidate attributed logs',
        detail: 'SQLite-backed workflows review the day’s conversations, camera observations, and verified action receipts.',
        face: 'thinking',
      },
      {
        layer: 'AINEKIO OS · MIND',
        title: 'Update adapters & check drift',
        detail: 'Scheduled consolidation refreshes local memory adapters and checks persona consistency for the next day.',
        face: 'rest',
      },
    ],
  },
]

const DISPLAYS: readonly { id: RobotDisplayModelId; label: string; spec: string }[] = [
  { id: 'v1', label: 'V1 OLED', spec: '0.96" · 128×64' },
  { id: 'v2', label: 'V2 Visor', spec: '1.9" · 320×170' },
  { id: 'v3', label: 'V3 Cyclops', spec: '2.8" · 320×240' },
]

const COGNITIVE_FACES = new Set([
  'default',
  'idle_blink',
  'listening',
  'thinking',
  'curious',
  'confused',
  'bored',
  'sleepy',
  'talk_happy',
])
const SOCIAL_FACES = new Set([
  'happy',
  'excited',
  'love',
  'surprised',
  'sad',
  'angry',
  'cute',
  'celebrate',
  'freaky',
])
const GAIT_FACES = new Set([
  'walk',
  'walk_slow',
  'run',
  'crawl',
  'crab',
  'turn_left_90',
  'turn_right_90',
])

function categoryOf(name: string): Exclude<FaceCategory, 'all'> {
  if (COGNITIVE_FACES.has(name)) return 'cognitive'
  if (SOCIAL_FACES.has(name)) return 'social'
  if (GAIT_FACES.has(name)) return 'gaits'
  return 'gestures'
}

function formatFaceLabel(name: string): string {
  return name
    .replace(/_90$/, ' 90°')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}

const FACE_BY_NAME = new Map<string, FaceRecipeMeta>(
  ROBOT_FACE_CATALOG.map(recipe => [recipe.name, recipe]),
)

const CATEGORY_TABS: readonly { id: FaceCategory; label: string; count: number }[] = [
  { id: 'all', label: 'All', count: ROBOT_FACE_CATALOG.length },
  {
    id: 'cognitive',
    label: 'Cognitive',
    count: ROBOT_FACE_CATALOG.filter(f => categoryOf(f.name) === 'cognitive').length,
  },
  {
    id: 'social',
    label: 'Social',
    count: ROBOT_FACE_CATALOG.filter(f => categoryOf(f.name) === 'social').length,
  },
  {
    id: 'gaits',
    label: 'Gaits',
    count: ROBOT_FACE_CATALOG.filter(f => categoryOf(f.name) === 'gaits').length,
  },
  {
    id: 'gestures',
    label: 'Gestures',
    count: ROBOT_FACE_CATALOG.filter(f => categoryOf(f.name) === 'gestures').length,
  },
]

let activeScenarioId: ScenarioId = 'voice-walk'
let activeStepIdx = 0
let activeDisplay: RobotDisplayModelId = 'v2'
let activeCategory: FaceCategory = 'all'
let activeFace = SCENARIOS[0].steps[0].face

let rootEl: HTMLDivElement | null = null
let canvasEl: HTMLCanvasElement | null = null
let renderer: RobotFacePreviewRenderer | null = null
let rafId = 0
let observer: IntersectionObserver | null = null
let isVisible = true
let faceStartMs = 0
let lastPaintMs = -1000
let reducedMotion = false

$: currentScenario = SCENARIOS.find(s => s.id === activeScenarioId) ?? SCENARIOS[0]
$: currentDisplay = DISPLAYS.find(d => d.id === activeDisplay) ?? DISPLAYS[1]
$: currentRecipe = FACE_BY_NAME.get(activeFace) ?? ROBOT_FACE_CATALOG[0]
$: visibleFaces =
  activeCategory === 'all'
    ? ROBOT_FACE_CATALOG
    : ROBOT_FACE_CATALOG.filter(f => categoryOf(f.name) === activeCategory)

function selectScenario(id: ScenarioId) {
  activeScenarioId = id
  activeStepIdx = 0
  const scenario = SCENARIOS.find(s => s.id === id)
  if (scenario) {
    setFace(scenario.steps[0].face)
  }
}

function selectStep(idx: number) {
  activeStepIdx = idx
  const step = currentScenario.steps[idx]
  if (step) setFace(step.face)
}

function advanceStep() {
  const nextIdx = (activeStepIdx + 1) % currentScenario.steps.length
  selectStep(nextIdx)
}

function selectDisplay(id: RobotDisplayModelId) {
  activeDisplay = id
  paintOnce(typeof performance !== 'undefined' ? performance.now() - faceStartMs : 0)
}

function setFace(name: string) {
  activeFace = name
  faceStartMs = typeof performance !== 'undefined' ? performance.now() : 0
  paintOnce(0)
}

function paintOnce(elapsedMs: number) {
  if (!renderer) return
  renderer.paint(activeDisplay, activeFace, Math.max(0, elapsedMs))
}

function tick(nowMs: number) {
  if (!isVisible || reducedMotion) {
    rafId = 0
    return
  }
  if (nowMs - lastPaintMs >= 66) {
    paintOnce(nowMs - faceStartMs)
    lastPaintMs = nowMs
  }
  rafId = requestAnimationFrame(tick)
}

function startLoop() {
  if (reducedMotion || !isVisible || rafId) return
  lastPaintMs = -1000
  rafId = requestAnimationFrame(tick)
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

onMount(() => {
  if (!canvasEl) return
  reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  renderer = createRobotFacePreview(canvasEl)
  faceStartMs = performance.now()
  paintOnce(0)

  if (rootEl && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      entries => {
        isVisible = entries.some(entry => entry.isIntersecting)
        if (isVisible) startLoop()
        else stopLoop()
      },
      { rootMargin: '120px' },
    )
    observer.observe(rootEl)
  } else {
    startLoop()
  }
})

onDestroy(() => {
  stopLoop()
  observer?.disconnect()
  observer = null
  renderer = null
})
</script>

<div class="arch-stage" bind:this={rootEl}>
  <!-- LEFT: REAL END-TO-END ROBOT EVENT LOOP TRACER -->
  <div class="loop-pane">
    <div class="pane-header">
      <span class="pane-tag">END-TO-END SYSTEM LOOP // REAL BEHAVIORS</span>
      <button type="button" class="step-next-btn" on:click={advanceStep}>
        Next step →
      </button>
    </div>

    <div class="scenario-tabs" role="tablist" aria-label="Real robot system scenarios">
      {#each SCENARIOS as sc (sc.id)}
        <button
          type="button"
          role="tab"
          aria-selected={activeScenarioId === sc.id}
          class="scenario-tab"
          class:is-active={activeScenarioId === sc.id}
          on:click={() => selectScenario(sc.id)}
        >
          <span class="sc-code">{sc.code}</span>
          <span>{sc.label}</span>
        </button>
      {/each}
    </div>

    <div class="scenario-meta">
      <p class="scenario-trigger"><strong>Trigger:</strong> {currentScenario.trigger}</p>
      <p class="scenario-constraint">{currentScenario.constraint}</p>
    </div>

    <ol class="loop-steps">
      {#each currentScenario.steps as step, idx (step.title)}
        <li>
          <button
            type="button"
            class="loop-step"
            class:is-active={activeStepIdx === idx}
            aria-current={activeStepIdx === idx ? 'step' : undefined}
            on:click={() => selectStep(idx)}
          >
            <span class="step-idx">0{idx + 1}</span>
            <span class="step-body">
              <span class="step-top">
                <span class="step-layer">{step.layer}</span>
                <span class="step-face-tag">face: {step.face}</span>
              </span>
              <span class="step-title">{step.title}</span>
              <span class="step-detail">{step.detail}</span>
            </span>
          </button>
        </li>
      {/each}
    </ol>

    <div class="loop-footer">
      <a class="pane-link" href={url(currentScenario.href)}>
        Read {currentScenario.linkLabel} →
      </a>
    </div>
  </div>

  <!-- RIGHT: FULL 43-EXPRESSION FIRMWARE PROCEDURAL DISPLAY CONSOLE -->
  <div class="visor-pane">
    <div class="pane-header">
      <span class="pane-tag">FIRMWARE FACE ENGINE // {ROBOT_FACE_CATALOG.length} EXPRESSIONS</span>
      <span class="pane-spec">{currentDisplay.spec}</span>
    </div>

    <div class="visor-bezel">
      <div class={`visor-screen-wrap is-${activeDisplay}`}>
        <canvas
          bind:this={canvasEl}
          class="visor-canvas"
          class:is-pixelated={activeDisplay === 'v1'}
          width="320"
          height="170"
          aria-label={`Live ${currentDisplay.label} display rendering ${currentRecipe.name} expression`}
        ></canvas>
      </div>
    </div>

    <div class="recipe-telemetry" aria-live="polite">
      <span><strong>ID</strong> {currentRecipe.name}</span>
      <span><strong>EYES</strong> {currentRecipe.left}/{currentRecipe.right}</span>
      <span><strong>ANIM</strong> {currentRecipe.anim}</span>
      <span><strong>ACCENT</strong> {currentRecipe.accent}</span>
      <span><strong>CYCLE</strong> {currentRecipe.periodMs}ms</span>
    </div>

    <div class="display-row" role="group" aria-label="Target hardware display">
      {#each DISPLAYS as disp (disp.id)}
        <button
          type="button"
          class="disp-btn"
          class:is-active={activeDisplay === disp.id}
          aria-pressed={activeDisplay === disp.id}
          on:click={() => selectDisplay(disp.id)}
        >
          <span class={`lineage-key is-${disp.id}`} aria-hidden="true"></span>
          <span>{disp.label}</span>
        </button>
      {/each}
    </div>

    <div class="cat-tabs" role="tablist" aria-label="Expression categories">
      {#each CATEGORY_TABS as cat (cat.id)}
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === cat.id}
          class="cat-tab"
          class:is-active={activeCategory === cat.id}
          on:click={() => (activeCategory = cat.id)}
        >
          {cat.label} <span class="cat-count">{cat.count}</span>
        </button>
      {/each}
    </div>

    <div class="face-catalog" role="group" aria-label="Firmware face recipes">
      {#each visibleFaces as recipe (recipe.name)}
        <button
          type="button"
          class="face-chip"
          class:is-active={activeFace === recipe.name}
          aria-pressed={activeFace === recipe.name}
          on:click={() => setFace(recipe.name)}
        >
          {formatFaceLabel(recipe.name)}
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .arch-stage {
    display: grid;
    grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr);
    gap: 1.5rem;
    margin-bottom: 2rem;
    align-items: stretch;
  }

  .loop-pane,
  .visor-pane {
    display: flex;
    flex-direction: column;
    padding: 1.25rem;
    background: rgb(8 13 19 / 0.8);
    border: 1px solid var(--hairline);
    border-radius: 3px;
    box-shadow: var(--rim-top);
    min-width: 0;
  }

  .pane-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding-bottom: 0.75rem;
    margin-bottom: 0.875rem;
    border-bottom: 1px solid var(--hairline);
  }
  .pane-tag,
  .pane-spec {
    font-family: var(--font-mono-tech);
    font-variant-numeric: tabular-nums;
    font-size: 0.67rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--text-color-muted);
  }
  .step-next-btn {
    padding: 0.25rem 0.6rem;
    border-radius: 2px;
    border: 1px solid var(--hairline-accent);
    background: color-mix(in srgb, var(--primary) 10%, transparent);
    color: var(--primary);
    font-family: var(--font-mono-tech);
    font-size: 0.68rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 140ms ease;
  }
  .step-next-btn:hover {
    background: color-mix(in srgb, var(--primary) 18%, transparent);
  }

  /* SCENARIO SELECTOR */
  .scenario-tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.375rem;
    margin-bottom: 0.875rem;
  }
  .scenario-tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.45rem 0.45rem;
    border-radius: 2px;
    border: 1px solid var(--hairline);
    background: rgb(14 22 31 / 0.85);
    color: rgb(226 232 240 / 0.8);
    font-size: 0.74rem;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
  }
  .scenario-tab:hover {
    border-color: var(--hairline-strong);
    color: #f8fafc;
  }
  .scenario-tab.is-active {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 13%, rgb(14 22 31));
    color: var(--primary);
    font-weight: 600;
  }
  .sc-code {
    font-family: var(--font-mono-tech);
    font-size: 0.65rem;
    opacity: 0.7;
  }

  .scenario-meta {
    margin-bottom: 0.875rem;
    padding: 0.625rem 0.75rem;
    background: rgb(14 22 31 / 0.55);
    border-left: 2px solid var(--primary);
  }
  .scenario-trigger {
    margin: 0;
    font-size: 0.83rem;
    color: #f1f5f9;
    line-height: 1.4;
  }
  .scenario-constraint {
    margin: 0.2rem 0 0;
    font-family: var(--font-mono-tech);
    font-size: 0.68rem;
    color: var(--text-color-muted);
    line-height: 1.45;
  }

  /* 4-STEP REAL EXECUTION CHAIN */
  .loop-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.45rem;
    flex-grow: 1;
  }
  .loop-step {
    display: grid;
    grid-template-columns: 1.85rem minmax(0, 1fr);
    gap: 0.65rem;
    width: 100%;
    padding: 0.65rem 0.75rem;
    text-align: left;
    border-radius: 2px;
    border: 1px solid var(--hairline);
    background: rgb(14 22 31 / 0.52);
    color: inherit;
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
  }
  .loop-step:hover {
    border-color: var(--hairline-strong);
    background: rgb(18 28 39 / 0.72);
  }
  .loop-step.is-active {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 10%, rgb(14 22 31));
  }
  .step-idx {
    font-family: var(--font-mono-tech);
    font-variant-numeric: tabular-nums;
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--text-color-muted);
    padding-top: 0.1rem;
  }
  .loop-step.is-active .step-idx { color: var(--primary); }
  .step-body {
    display: grid;
    gap: 0.18rem;
    min-width: 0;
  }
  .step-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.25rem 0.75rem;
  }
  .step-layer {
    font-family: var(--font-mono-tech);
    font-size: 0.63rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-color-muted);
  }
  .loop-step.is-active .step-layer { color: var(--signal-live); }
  .step-face-tag {
    font-family: var(--font-mono-tech);
    font-size: 0.63rem;
    color: var(--text-color-muted);
  }
  .step-title {
    font-size: 0.88rem;
    font-weight: 600;
    color: #f8fafc;
    line-height: 1.3;
  }
  .step-detail {
    font-size: 0.8rem;
    line-height: 1.45;
    color: color-mix(in srgb, var(--text-color) 76%, transparent);
  }

  .loop-footer {
    margin-top: 0.875rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--hairline);
  }
  .pane-link {
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--primary);
    text-decoration: none;
  }
  .pane-link:hover { text-decoration: underline; }

  /* FULL 43-EXPRESSION FIRMWARE DISPLAY CONSOLE */
  .visor-bezel {
    padding: 0.75rem;
    background: var(--surface-recessed);
    border: 1px solid var(--hairline-strong);
    clip-path: var(--chamfer-sm-outer);
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 10.5rem;
    margin-bottom: 0.75rem;
  }
  .visor-screen-wrap {
    width: 100%;
    max-width: 19.5rem;
    border-radius: 3px;
    overflow: hidden;
    border: 1px solid rgb(255 255 255 / 0.12);
    background: #000;
  }
  .visor-screen-wrap.is-v1 { max-width: 16.5rem; }
  .visor-screen-wrap.is-v3 { max-width: 14rem; }

  .visor-canvas {
    display: block;
    width: 100%;
    height: auto;
    background: #000;
  }
  .visor-canvas.is-pixelated { image-rendering: pixelated; }

  .recipe-telemetry {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.85rem;
    padding: 0.5rem 0.65rem;
    margin-bottom: 0.75rem;
    background: rgb(4 8 12 / 0.85);
    border: 1px solid var(--hairline);
    border-radius: 2px;
    font-family: var(--font-mono-tech);
    font-variant-numeric: tabular-nums;
    font-size: 0.64rem;
    color: rgb(226 232 240 / 0.86);
  }
  .recipe-telemetry strong {
    color: var(--text-color-muted);
    font-weight: 600;
    margin-right: 0.25rem;
  }

  .display-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.375rem;
    margin-bottom: 0.75rem;
  }
  .disp-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    padding: 0.38rem 0.5rem;
    border-radius: 2px;
    border: 1px solid var(--hairline);
    background: rgb(14 22 31 / 0.85);
    color: rgb(226 232 240 / 0.84);
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
  }
  .disp-btn:hover { border-color: var(--hairline-strong); color: #f8fafc; }
  .disp-btn.is-active {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 13%, rgb(14 22 31));
    color: var(--primary);
    font-weight: 600;
  }

  .cat-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-bottom: 0.625rem;
  }
  .cat-tab {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.25rem 0.55rem;
    border-radius: 2px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-color-muted);
    font-family: var(--font-mono-tech);
    font-size: 0.66rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    cursor: pointer;
    transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
  }
  .cat-tab:hover { color: #f8fafc; }
  .cat-tab.is-active {
    color: var(--primary);
    border-color: var(--hairline-accent);
    background: color-mix(in srgb, var(--primary) 10%, transparent);
  }
  .cat-count { opacity: 0.7; }

  .face-catalog {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 0.32rem;
    max-height: 9.75rem;
    overflow-y: auto;
    padding: 0.55rem;
    background: rgb(5 10 15 / 0.7);
    border: 1px solid var(--hairline);
    border-radius: 2px;
    flex-grow: 1;
  }
  .face-chip {
    padding: 0.26rem 0.55rem;
    border-radius: 2px;
    border: 1px solid var(--hairline);
    background: rgb(14 22 31 / 0.85);
    color: rgb(226 232 240 / 0.82);
    font-size: 0.73rem;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 130ms ease, color 130ms ease, background-color 130ms ease;
  }
  .face-chip:hover {
    border-color: var(--hairline-strong);
    color: #f8fafc;
  }
  .face-chip.is-active {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 16%, rgb(14 22 31));
    color: var(--primary);
    font-weight: 600;
  }

  button:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  .lineage-key {
    width: 0.4375rem;
    height: 0.4375rem;
    flex-shrink: 0;
  }
  .lineage-key.is-v1 { background: var(--lineage-v1); }
  .lineage-key.is-v2 { background: var(--lineage-v2); }
  .lineage-key.is-v3 { background: var(--lineage-v3); }

  @media (max-width: 1020px) {
    .arch-stage { grid-template-columns: 1fr; }
  }
  @media (max-width: 600px) {
    .scenario-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
