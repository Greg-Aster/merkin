<script lang="ts">
import { onDestroy, onMount } from 'svelte'
import { url } from '@utils/url-utils'
import type * as THREEType from 'three'
import {
  STAGE_ENVIRONMENTS,
  type StageEnvironmentId,
  type SimulatorLevelPayload,
  type ExplodeEntry,
  buildFactoryBayStage,
  buildFactoryEnvironmentScene,
  createContactShadowTexture,
  buildSimulatorLevelGroup,
  disposeStageGroup,
  applyStageFade,
  buildExplodeMap,
  applyExplodeAmount,
} from '../lib/studio-stage'

export type ViewerMode = 'v1' | 'v2' | 'v3' | 'lineup'
export type ShellMode = 'full' | 'xray' | 'core'
export type CameraPreset = 'three-quarter' | 'front' | 'side' | 'rear' | 'top'
type MotionCategory = 'featured' | 'gaits' | 'emotes' | 'poses' | 'all'
type LineupTarget = 'v2' | 'v1' | 'both'

export let initialModel: ViewerMode = 'v2'
export let allowModelSwitch = true
export let compact = false
export let eager = false
export let heroEmbed = false
export let caption = ''
export let pageGeneration: 'v1' | 'v2' | 'v3' | '' = ''

type RobotId = 'v1' | 'v2' | 'v3'
type AnimatableRobotId = 'v1' | 'v2'

interface RobotMeta {
  id: RobotId
  shortLabel: string
  title: string
  badge: string
  glbPath: string
  motionPath?: string
  clipCount: number
  envelope: string
  actuators: string
  compute: string
  guideHref: string
  guideLabel: string
  lineupX: number
}

interface MotionClip {
  id: string
  label: string
  category: 'gaits' | 'poses' | 'emotes'
  featured: boolean
  loop: boolean
  duration: number
  frames: number
  data: string
  decoded?: Int16Array
}

interface MotionLibraryPayload {
  robot: AnimatableRobotId
  version: number
  sampleFps: number
  stride: number
  clips: MotionClip[]
}

interface V1LegRig {
  hip: THREEType.Object3D
  knee: THREEType.Object3D
  standHip: number
  standKnee: number
  kneeSign: number
  kneeAxis: THREEType.Vector3
}

interface V1Rig {
  kind: 'v1'
  root: THREEType.Object3D
  restRootPos: THREEType.Vector3
  legs: Record<'FL' | 'FR' | 'RL' | 'RR', V1LegRig>
}

interface V2LegRig {
  shoulder: THREEType.Object3D
  primary: THREEType.Object3D
  input: THREEType.Object3D
  rod: THREEType.Object3D
  foot: THREEType.Object3D
  restRodPos: THREEType.Vector3
  restFootPos: THREEType.Vector3
  rollSign: number
}

interface V2Rig {
  kind: 'v2'
  root: THREEType.Object3D
  restRootPos: THREEType.Vector3
  legs: Record<'FL' | 'FR' | 'RL' | 'RR', V2LegRig>
}

type RobotRig = V1Rig | V2Rig

const DEG2RAD = Math.PI / 180

// V2 Kanzagroth Study A 28-16-31-37 four-bar linkage constants (from Blender Scene 'v2 - Concept Shell')
const V2_A0 = -2.589563330529253
const V2_T0 = -3.7982594562326515
const V2_DX0 = 38.74687556847751
const V2_DZ0 = 55.02816812469001
const V2_BETA0 = 2.484875110627394
const V2_PX0 = 37.41523755796805
const V2_PZ0 = 90.97953218263883
const V2_PHI0 = -2.695952349746787

const V2_TO_V1_FALLBACK: Record<string, string> = {
  walk: 'walk_forward',
  walk_turn_left: 'turn_left',
  walk_turn_right: 'turn_right',
  crawl_forward: 'walk_slow',
  crawl_backward: 'walk_backward',
  crawl_turn_left: 'turn_left',
  crawl_turn_right: 'turn_right',
  crab_right: 'crab',
  crab_forward: 'crab',
  crab_backward: 'crab',
  crab_turn_left: 'turn_left',
  crab_turn_right: 'turn_right',
  turn_left_15: 'turn_left',
  turn_right_15: 'turn_right',
  crouch: 'sit',
  lay_down: 'rest',
  upright: 'stand',
}

const ROBOTS: Record<RobotId, RobotMeta> = {
  v1: {
    id: 'v1',
    shortLabel: 'V1 (Active 8-Servo)',
    title: 'Ainekio V1 · Active 8-Servo Quadruped',
    badge: 'Active Floor Robot + Clock-Spring Arms · 8 DOF',
    glbPath: '/models/ainekio-v1.glb',
    motionPath: '/models/ainekio-v1-motions.json',
    clipCount: 38,
    envelope: '174.8 × 155.5 × 84.1 mm',
    actuators: '8× 4th-Wire MG90S · Under-Arm Clock-Springs',
    compute: 'Unified ESP32-P4 (body_v1.c · v1-microduck-p4) · 0.96" OLED',
    guideHref: '/posts/ainekio-v1/',
    guideLabel: 'V1 Systems Guide',
    lineupX: -0.305,
  },
  v2: {
    id: 'v2',
    shortLabel: 'V2 Kanzagroth (650 g)',
    title: 'Ainekio V2 "Kanzagroth" · Study A Legs & Crimson Scout Shell',
    badge: 'Active Floor Robot · Study A 12 DOF',
    glbPath: '/models/ainekio-v2.glb',
    motionPath: '/models/ainekio-v2-motions.json',
    clipCount: 47,
    envelope: '237.6 × 141.5 × 125.9 mm',
    actuators: '12× 4th-Wire MG90S · 28/16/31/37 mm Study A',
    compute: 'ESP32-P4 (50 Hz MicroDuck v20 + NeuralPose v8) · 1.9" Visor LCD',
    guideHref: '/posts/ainekio-v2/',
    guideLabel: 'V2 Hardware Guide',
    lineupX: -0.058,
  },
  v3: {
    id: 'v3',
    shortLabel: 'V3 Killdozer',
    title: 'Ainekio V3 "Killdozer" · DS3225 PRO & Self-Leveling Ankles',
    badge: 'Live in Simulator · Physical Print Pending · 12 DOF',
    glbPath: '/models/ainekio-v3.glb',
    clipCount: 0,
    envelope: '406.4 × 236.5 × 385.6 mm',
    actuators: '12× DS3225 PRO HV · Option A-1 + Self-Leveling Ankles',
    compute: 'Radxa Dragon Q6A + ESP32-P4 · 2.8" Panoramic Cyclops TFT',
    guideHref: '/posts/ainekio-v3-preview/',
    guideLabel: 'V3 Killdozer Guide',
    lineupX: 0.278,
  },
}

let activeMode: ViewerMode = initialModel
let shellMode: ShellMode = 'full'
let activePreset: CameraPreset = 'three-quarter'
let activeEnv: StageEnvironmentId = 'factory'
let envLoading = false
let explodeTarget = 0
let explodeCurrent = 0
let explodeTween: { from: number; to: number; startMs: number; durationMs: number } | null = null
let stageEnvBaseIntensity = 0.68
let autoRotate = true
let userPausedOrbit = false
let idleResumeTimer: ReturnType<typeof setTimeout> | null = null
let wheelZoomArmed = false
let isTouchDevice = false
let touchInteractive = false
let isLoading = true
let loadProgressText = 'Initializing 3D studio…'
let loadError = ''

// Motion & Gait Drawer State
let motionOpen = false
let motionCategory: MotionCategory = 'featured'
let motionQuery = ''
let lineupTarget: LineupTarget = 'v2'
let motionLoading = false
let motionError = ''
let motionLibVersion = 0

let activeClipId = ''
let isPlayingMotion = false
let loopMotion = true
let inPlaceMode = true
let playbackSpeed = 1
let playbackTimeSec = 0
let activeClipDurationSec = 0
let lastTickMs = 0

let rootEl: HTMLElement | null = null
let stageEl: HTMLDivElement | null = null
let canvasEl: HTMLCanvasElement | null = null

let THREE: typeof THREEType | null = null
let renderer: THREEType.WebGLRenderer | null = null
let scene: THREEType.Scene | null = null
let camera: THREEType.PerspectiveCamera | null = null
let controls: {
  target: THREEType.Vector3
  autoRotate: boolean
  autoRotateSpeed: number
  enableZoom: boolean
  enableDamping: boolean
  dampingFactor: number
  minDistance: number
  maxDistance: number
  maxPolarAngle: number
  update: () => boolean
  dispose: () => void
  addEventListener: (type: string, listener: () => void) => void
} | null = null
let modelGroup: THREEType.Group | null = null
let stageGroup: THREEType.Group | null = null
let envRT: THREEType.WebGLRenderTarget | null = null
let contactShadowTex: THREEType.CanvasTexture | null = null
let contactShadowGeo: THREEType.PlaneGeometry | null = null
let contactShadowMat: THREEType.MeshBasicMaterial | null = null
let stageBgBaseColor: THREEType.Color | null = null
let explodeVoidColor: THREEType.Color | null = null

const modelTemplateCache = new Map<RobotId, THREEType.Group>()
const modelInflight = new Map<RobotId, Promise<THREEType.Group>>()
const motionLibCache = new Map<AnimatableRobotId, MotionLibraryPayload>()
const motionLibInflight = new Map<AnimatableRobotId, Promise<MotionLibraryPayload>>()
const levelPayloadCache = new Map<StageEnvironmentId, SimulatorLevelPayload>()
let envRequestToken = 0

let gltfLoaderInstance: {
  parseAsync: (data: ArrayBuffer | string, path: string) => Promise<{ scene: THREEType.Group }>
} | null = null

let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null
let isInViewport = false
let engineReady = false
let engineInitPromise: Promise<void> | null = null
let rafId = 0
let requestToken = 0
let sampleScratch = new Float32Array(20)
let needsRender = true
let isOrbitActive = false
let inRenderTick = false
let lastRenderMs = 0
let dampingCooldownFrames = 0

function requestRenderFrame() {
  needsRender = true
  syncRenderLoop()
}

let camTween: {
  fromPos: THREEType.Vector3
  toPos: THREEType.Vector3
  fromTarget: THREEType.Vector3
  toTarget: THREEType.Vector3
  startMs: number
  durationMs: number
} | null = null

$: currentMeta = activeMode === 'lineup' ? null : ROBOTS[activeMode]
$: effectiveMotionRobot = (
  activeMode === 'v1'
    ? 'v1'
    : activeMode === 'v2'
      ? 'v2'
      : activeMode === 'lineup'
        ? lineupTarget === 'v1'
          ? 'v1'
          : 'v2'
        : null
) as AnimatableRobotId | null

$: currentMotionLib = (
  motionLibVersion >= 0 && effectiveMotionRobot
    ? motionLibCache.get(effectiveMotionRobot) ?? null
    : null
)

$: allClips = currentMotionLib ? currentMotionLib.clips : []
$: gaitCount = allClips.filter(c => c.category === 'gaits').length
$: emoteCount = allClips.filter(c => c.category === 'emotes').length
$: poseCount = allClips.filter(c => c.category === 'poses').length

$: filteredClips = allClips.filter(clip => {
  if (motionQuery.trim()) {
    const q = motionQuery.trim().toLowerCase()
    return clip.label.toLowerCase().includes(q) || clip.id.toLowerCase().includes(q)
  }
  if (motionCategory === 'featured') return clip.featured
  if (motionCategory === 'all') return true
  return clip.category === motionCategory
})

$: activeClipObj = allClips.find(c => c.id === activeClipId) ?? null

async function applyEnvironmentToScene(envId: StageEnvironmentId) {
  if (!scene || !camera || !THREE) return
  const T = THREE
  const token = ++envRequestToken
  const meta = STAGE_ENVIRONMENTS[envId]

  if (envId === 'factory') {
    envLoading = false
    disposeStageGroup(stageGroup)
    if (stageGroup) scene.remove(stageGroup)
    stageGroup = buildFactoryBayStage(T)
    scene.add(stageGroup)
    stageBgBaseColor = new T.Color(meta.bgHex)
    stageEnvBaseIntensity = meta.envIntensity
    scene.background = stageBgBaseColor.clone()
    scene.fog = new T.Fog(meta.fogHex, meta.fogNear ?? 2.8, meta.fogFar ?? 10.8)
    scene.environmentIntensity = meta.envIntensity
    camera.far = meta.cameraFar
    camera.updateProjectionMatrix()
    requestRenderFrame()
    return
  }

  envLoading = true
  try {
    let payload = levelPayloadCache.get(envId)
    if (!payload && meta.levelPath) {
      const res = await fetch(url(meta.levelPath), { credentials: 'same-origin' })
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${meta.levelPath}`)
      payload = (await res.json()) as SimulatorLevelPayload
      levelPayloadCache.set(envId, payload)
    }
    if (token !== envRequestToken || !scene || !camera || !payload) return

    disposeStageGroup(stageGroup)
    if (stageGroup) scene.remove(stageGroup)
    stageGroup = buildSimulatorLevelGroup(T, payload)
    scene.add(stageGroup)

    const bgHex = payload.backgroundHex ?? meta.bgHex
    const fogHex = payload.fogHex ?? meta.fogHex
    const fogDensity = meta.fogDensity ?? payload.fogDensity ?? 0.015
    stageBgBaseColor = new T.Color(bgHex)
    stageEnvBaseIntensity = meta.envIntensity
    scene.background = stageBgBaseColor.clone()
    scene.fog = new T.FogExp2(fogHex, fogDensity)
    scene.environmentIntensity = meta.envIntensity
    camera.far = meta.cameraFar
    camera.updateProjectionMatrix()
    requestRenderFrame()
  } catch (err) {
    console.error('Stage environment load failed:', err)
  } finally {
    if (token === envRequestToken) envLoading = false
  }
}

async function setEnvironment(envId: StageEnvironmentId) {
  if (activeEnv === envId && stageGroup) return
  activeEnv = envId
  await ensureEngine()
  await applyEnvironmentToScene(envId)
}

async function ensureEngine() {
  if (engineReady) return
  if (engineInitPromise) return engineInitPromise

  engineInitPromise = (async () => {
    if (!canvasEl || !stageEl) return
    loadProgressText = 'Loading Three.js WebGL engine…'

    const [
      threeMod,
      { GLTFLoader },
      { OrbitControls },
      { MeshoptDecoder },
    ] = await Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
      import('three/examples/jsm/controls/OrbitControls.js'),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    ])

    if (!canvasEl || !stageEl) return
    THREE = threeMod

    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: false,
      powerPreference: 'default',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.25 : 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.shadowMap.enabled = false

    scene = new THREE.Scene()
    stageBgBaseColor = new THREE.Color('#090f15')
    explodeVoidColor = new THREE.Color('#d6dee6')
    stageEnvBaseIntensity = 0.68
    scene.background = stageBgBaseColor.clone()
    scene.fog = new THREE.Fog('#090f15', 2.8, 10.8)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const factoryEnv = buildFactoryEnvironmentScene(THREE)
    envRT = pmrem.fromScene(factoryEnv, 0.04)
    scene.environment = envRT.texture
    scene.environmentIntensity = 0.68
    factoryEnv.traverse(obj => {
      const m = obj as THREEType.Mesh
      if (m.isMesh) {
        m.geometry?.dispose?.()
        ;(m.material as THREEType.Material)?.dispose?.()
      }
    })
    pmrem.dispose()

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0b121a, 0.72)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff6eb, 1.5)
    keyLight.position.set(1.1, 1.85, 1.2)
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.6)
    fillLight.position.set(-1.3, 0.85, 0.75)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.85)
    rimLight.position.set(-0.3, 1.05, -1.45)
    scene.add(rimLight)

    contactShadowTex = createContactShadowTexture(THREE)
    if (contactShadowTex) {
      contactShadowGeo = new THREE.PlaneGeometry(1, 1)
      contactShadowGeo.rotateX(-Math.PI / 2)
      contactShadowMat = new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      })
    }

    stageGroup = buildFactoryBayStage(THREE)
    scene.add(stageGroup)

    modelGroup = new THREE.Group()
    modelGroup.name = 'ActiveRobots'
    scene.add(modelGroup)

    const rect = stageEl.getBoundingClientRect()
    const w = Math.max(280, Math.floor(rect.width))
    const h = Math.max(260, Math.floor(rect.height))
    camera = new THREE.PerspectiveCamera(32, w / h, 0.01, 24)
    camera.position.set(0.28, 0.14, 0.36)
    renderer.setSize(w, h, false)

    const orbit = new OrbitControls(camera, canvasEl)
    orbit.enableDamping = true
    orbit.dampingFactor = 0.06
    orbit.enableZoom = isTouchDevice ? true : wheelZoomArmed
    orbit.minDistance = 0.09
    orbit.maxDistance = 4.2
    // Full vertical CAD inspection range (straight overhead to straight underneath)
    orbit.minPolarAngle = 0.02
    orbit.maxPolarAngle = Math.PI - 0.05
    orbit.autoRotate = autoRotate
    orbit.autoRotateSpeed = 0.65
    orbit.target.set(0, 0.08, 0)
    orbit.addEventListener('start', () => {
      isOrbitActive = true
      dampingCooldownFrames = 24
      camTween = null
      if (idleResumeTimer) {
        clearTimeout(idleResumeTimer)
        idleResumeTimer = null
      }
      if (orbit.autoRotate) {
        orbit.autoRotate = false
        autoRotate = false
      }
      requestRenderFrame()
    })
    orbit.addEventListener('change', () => {
      // Ignore change events triggered synchronously by our own controls.update() inside renderTick
      if (inRenderTick) return
      dampingCooldownFrames = Math.max(dampingCooldownFrames, 12)
      requestRenderFrame()
    })
    orbit.addEventListener('end', () => {
      isOrbitActive = false
      dampingCooldownFrames = 28
      requestRenderFrame()
      if (userPausedOrbit || isPlayingMotion) return
      if (idleResumeTimer) clearTimeout(idleResumeTimer)
      idleResumeTimer = setTimeout(() => {
        if (!userPausedOrbit && !isPlayingMotion && controls) {
          autoRotate = true
          controls.autoRotate = true
          requestRenderFrame()
        }
      }, 6000)
    })
    controls = orbit

    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    gltfLoaderInstance = loader

    let prevAspectBucket = w < h * 1.35 ? 'narrow' : 'wide'
    resizeObserver = new ResizeObserver(entries => {
      const entry = entries[0]
      if (!entry || !renderer || !camera) return
      const rw = Math.max(240, Math.floor(entry.contentRect.width))
      const rh = Math.max(240, Math.floor(entry.contentRect.height))
      camera.aspect = rw / rh
      camera.updateProjectionMatrix()
      renderer.setSize(rw, rh, false)
      requestRenderFrame()
      const nextBucket = rw < rh * 1.35 ? 'narrow' : 'wide'
      if (nextBucket !== prevAspectBucket && !isPlayingMotion) {
        prevAspectBucket = nextBucket
        moveToPreset(activePreset, true)
      }
    })
    resizeObserver.observe(stageEl)

    engineReady = true
    syncRenderLoop()
  })()

  return engineInitPromise
}

async function fetchRobotTemplate(id: RobotId): Promise<THREEType.Group> {
  const cached = modelTemplateCache.get(id)
  if (cached) return cached

  const existing = modelInflight.get(id)
  if (existing) return existing

  const promise = (async () => {
    const assetUrl = url(ROBOTS[id].glbPath)
    const resourcePath = assetUrl.slice(0, assetUrl.lastIndexOf('/') + 1)
    const [rawBuffer] = await Promise.all([
      fetch(assetUrl, { credentials: 'same-origin' }).then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${assetUrl}`)
        return res.arrayBuffer()
      }),
      ensureEngine(),
    ])
    if (!gltfLoaderInstance) throw new Error('3D loader unavailable')
    const gltf = await gltfLoaderInstance.parseAsync(rawBuffer, resourcePath)
    modelTemplateCache.set(id, gltf.scene)
    modelInflight.delete(id)
    return gltf.scene
  })().catch(err => {
    modelInflight.delete(id)
    throw err
  })

  modelInflight.set(id, promise)
  return promise
}

async function fetchMotionLibrary(id: AnimatableRobotId): Promise<MotionLibraryPayload> {
  const cached = motionLibCache.get(id)
  if (cached) return cached

  const existing = motionLibInflight.get(id)
  if (existing) return existing

  const pathStr = ROBOTS[id].motionPath
  if (!pathStr) throw new Error(`No motion library for ${id}`)

  const promise = (async () => {
    const res = await fetch(url(pathStr))
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const payload = (await res.json()) as MotionLibraryPayload
    motionLibCache.set(id, payload)
    motionLibInflight.delete(id)
    motionLibVersion += 1
    return payload
  })().catch(err => {
    motionLibInflight.delete(id)
    throw err
  })

  motionLibInflight.set(id, promise)
  return promise
}

function decodeClipInt16(clip: MotionClip): Int16Array {
  if (clip.decoded) return clip.decoded
  const bin = atob(clip.data)
  const byteLen = bin.length
  const bytes = new Uint8Array(byteLen)
  for (let i = 0; i < byteLen; i++) {
    bytes[i] = bin.charCodeAt(i)
  }
  const view = new DataView(bytes.buffer)
  const count = byteLen >> 1
  const out = new Int16Array(count)
  for (let i = 0; i < count; i++) {
    out[i] = view.getInt16(i * 2, true)
  }
  clip.decoded = out
  return out
}

function isExteriorMesh(obj: THREEType.Object3D): boolean {
  if (!(obj as THREEType.Mesh).isMesh) return false
  if (obj.name.startsWith('Ext_') || obj.name.startsWith('ExteriorShell')) return true
  let cur = obj.parent
  while (cur) {
    if (cur.name === 'ExteriorShell') return true
    cur = cur.parent
  }
  return false
}

function bindRobotRig(instance: THREEType.Group, id: RobotId): RobotRig | null {
  if (!THREE || id === 'v3') return null
  const T = THREE
  const root = instance.getObjectByName('RobotRoot')
  if (!root) return null

  if (id === 'v1') {
    const specs: Record<'FL' | 'FR' | 'RL' | 'RR', [number, number, number, number]> = {
      FL: [45, 0, 45, -1],
      FR: [135, 180, -45, 1],
      RL: [135, 180, 135, 1],
      RR: [45, 0, -135, -1],
    }
    const legs = {} as Record<'FL' | 'FR' | 'RL' | 'RR', V1LegRig>
    for (const leg of ['FL', 'FR', 'RL', 'RR'] as const) {
      const hip = instance.getObjectByName(`${leg}_Hip`)
      const knee = instance.getObjectByName(`${leg}_Knee`)
      if (!hip || !knee) return null
      const [standHip, standKnee, rzStand, kneeSign] = specs[leg]
      const rzRad = rzStand * DEG2RAD
      legs[leg] = {
        hip,
        knee,
        standHip,
        standKnee,
        kneeSign,
        kneeAxis: new T.Vector3(Math.cos(rzRad), 0, -Math.sin(rzRad)),
      }
    }
    return {
      kind: 'v1',
      root,
      restRootPos: root.position.clone(),
      legs,
    }
  }

  const legs = {} as Record<'FL' | 'FR' | 'RL' | 'RR', V2LegRig>
  for (const leg of ['FL', 'FR', 'RL', 'RR'] as const) {
    const shoulder = instance.getObjectByName(`${leg}_Shoulder`)
    const primary = instance.getObjectByName(`${leg}_Primary`)
    const input = instance.getObjectByName(`${leg}_Input`)
    const rod = instance.getObjectByName(`${leg}_Rod`)
    const foot = instance.getObjectByName(`${leg}_Foot`)
    if (!shoulder || !primary || !input || !rod || !foot) return null
    legs[leg] = {
      shoulder,
      primary,
      input,
      rod,
      foot,
      restRodPos: rod.position.clone(),
      restFootPos: foot.position.clone(),
      rollSign: leg === 'FL' || leg === 'RL' ? -1 : 1,
    }
  }
  return {
    kind: 'v2',
    root,
    restRootPos: root.position.clone(),
    legs,
  }
}

function resetRigToNeutral(rig: RobotRig | null | undefined) {
  if (!rig) return
  rig.root.position.copy(rig.restRootPos)
  rig.root.quaternion.identity()
  if (rig.kind === 'v1') {
    for (const leg of ['FL', 'FR', 'RL', 'RR'] as const) {
      rig.legs[leg].hip.quaternion.identity()
      rig.legs[leg].knee.quaternion.identity()
    }
  } else {
    for (const leg of ['FL', 'FR', 'RL', 'RR'] as const) {
      const l = rig.legs[leg]
      l.shoulder.quaternion.identity()
      l.primary.quaternion.identity()
      l.input.quaternion.identity()
      l.rod.position.copy(l.restRodPos)
      l.rod.quaternion.identity()
      l.foot.position.copy(l.restFootPos)
      l.foot.quaternion.identity()
    }
  }
}

function wrapTravelCoord(valMeters: number, halfSpan: number): number {
  const span = halfSpan * 2
  if (Math.abs(valMeters) <= halfSpan) return valMeters
  return ((((valMeters + halfSpan) % span) + span) % span) - halfSpan
}

function sampleClipAtTime(clip: MotionClip, stride: number, sampleFps: number, tSec: number, out: Float32Array) {
  const arr = decodeClipInt16(clip)
  const maxIdx = Math.max(0, clip.frames - 1)
  const fExact = Math.max(0, Math.min(maxIdx, tSec * sampleFps))
  const i0 = Math.min(maxIdx, Math.floor(fExact))
  const i1 = Math.min(maxIdx, i0 + 1)
  const frac = fExact - i0
  const base0 = i0 * stride
  const base1 = i1 * stride
  for (let c = 0; c < stride; c++) {
    const v0 = arr[base0 + c] ?? 0
    const v1 = arr[base1 + c] ?? v0
    out[c] = v0 + (v1 - v0) * frac
  }
}

function applySampleToRig(rig: RobotRig, ch: Float32Array, allowTravel: boolean, isLineup: boolean) {
  const dxMm = ch[0] * 0.2
  const dyMm = ch[1] * 0.2
  const dzMm = ch[2] * 0.2
  const rx = ch[3] * 0.001
  const ry = ch[4] * 0.001
  const rz = ch[5] * 0.001

  let tx = 0
  let tz = 0
  if (allowTravel) {
    const halfX = isLineup ? 0.09 : 0.42
    const halfZ = isLineup ? 0.36 : 0.42
    tx = wrapTravelCoord(dyMm * 0.001, halfX)
    tz = wrapTravelCoord(dxMm * 0.001, halfZ)
  }
  const ty = dzMm * 0.001

  rig.root.position.set(
    rig.restRootPos.x + tx,
    rig.restRootPos.y + ty,
    rig.restRootPos.z + tz,
  )
  rig.root.rotation.set(ry, rz, rx, 'YXZ')

  if (rig.kind === 'v1') {
    const order: Array<['FL' | 'FR' | 'RL' | 'RR', number]> = [
      ['FL', 6],
      ['FR', 8],
      ['RL', 10],
      ['RR', 12],
    ]
    for (const [legKey, base] of order) {
      const leg = rig.legs[legKey]
      const hipDeg = ch[base] * 0.1
      const kneeDeg = ch[base + 1] * 0.1
      leg.hip.rotation.set(0, (hipDeg - leg.standHip) * DEG2RAD, 0)
      leg.knee.quaternion.setFromAxisAngle(
        leg.kneeAxis,
        leg.kneeSign * (kneeDeg - leg.standKnee) * DEG2RAD,
      )
    }
    return
  }

  const order: Array<['FL' | 'FR' | 'RL' | 'RR', number]> = [
    ['FL', 6],
    ['FR', 9],
    ['RL', 12],
    ['RR', 15],
  ]
  for (const [legKey, base] of order) {
    const leg = rig.legs[legKey]
    const hDeg = ch[base] * 0.1
    const aDeg = ch[base + 1] * 0.1
    const tDeg = ch[base + 2] * 0.1

    leg.shoulder.rotation.set(0, 0, leg.rollSign * hDeg * DEG2RAD)

    const a = V2_A0 + aDeg * DEG2RAD
    const t = V2_T0 + tDeg * DEG2RAD
    const dx = 62.58781342006688 + 28 * Math.cos(a)
    const dz = 69.71182170125783 + 28 * Math.sin(a)
    const px = 50.08774121717073 + 16 * Math.cos(t)
    const pz = 81.2118481681196 + 16 * Math.sin(t)
    const wx = px - dx
    const wz = pz - dz
    const d = Math.max(1e-9, Math.hypot(wx, wz))
    const along = Math.min(37, Math.max(-37, (1369 - 961 + d * d) / (2 * d)))
    const height = Math.sqrt(Math.max(0, 1369 - along * along))
    const ex = dx + (along * wx - height * wz) / d
    const ez = dz + (along * wz + height * wx) / d
    const beta = Math.atan2(ez - dz, ex - dx)
    const phi = Math.atan2(ez - pz, ex - px)

    leg.primary.rotation.set(-(a - V2_A0), 0, 0)
    leg.input.rotation.set(-(t - V2_T0), 0, 0)
    leg.rod.position.set(
      leg.restRodPos.x,
      leg.restRodPos.y + 0.001 * (pz - V2_PZ0),
      leg.restRodPos.z + 0.001 * (px - V2_PX0),
    )
    leg.rod.rotation.set(-(phi - V2_PHI0), 0, 0)
    leg.foot.position.set(
      leg.restFootPos.x,
      leg.restFootPos.y + 0.001 * (dz - V2_DZ0),
      leg.restFootPos.z + 0.001 * (dx - V2_DX0),
    )
    leg.foot.rotation.set(-(beta - V2_BETA0), 0, 0)
  }
}

function updateSceneMotionPose(tSec: number) {
  if (!modelGroup || !activeClipId) return
  const isLineup = activeMode === 'lineup'

  for (const child of modelGroup.children) {
    const rId = child.userData.robotId as RobotId | undefined
    const rig = child.userData.rig as RobotRig | null | undefined
    if (!rig || !rId || rId === 'v3') continue

    let shouldAnimate = false
    if (!isLineup) {
      shouldAnimate = rId === activeMode
    } else if (lineupTarget === 'both') {
      shouldAnimate = true
    } else {
      shouldAnimate = rId === lineupTarget
    }

    if (!shouldAnimate) {
      resetRigToNeutral(rig)
      continue
    }

    const lib = motionLibCache.get(rId)
    if (!lib) continue
    let clip = lib.clips.find(c => c.id === activeClipId)
    if (!clip && rId === 'v1' && V2_TO_V1_FALLBACK[activeClipId]) {
      clip = lib.clips.find(c => c.id === V2_TO_V1_FALLBACK[activeClipId])
    }
    if (!clip) {
      resetRigToNeutral(rig)
      continue
    }

    const localT = loopMotion && clip.duration > 0 ? tSec % clip.duration : Math.min(tSec, clip.duration)
    sampleClipAtTime(clip, lib.stride, lib.sampleFps, localT, sampleScratch)
    applySampleToRig(rig, sampleScratch, !inPlaceMode, isLineup)
  }
}

function cloneWithIsolatedShellMaterials(source: THREEType.Group, id: RobotId): THREEType.Group {
  if (!THREE) return source
  const instance = source.clone(true)
  const extMeshes: THREEType.Mesh[] = []

  instance.traverse(obj => {
    const mesh = obj as THREEType.Mesh
    if (!mesh.isMesh || !mesh.material) return
    if (!isExteriorMesh(mesh)) return
    extMeshes.push(mesh)
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(m => {
        const c = m.clone()
        c.userData.__origOpacity = m.opacity
        c.userData.__origTransparent = m.transparent
        return c
      })
    } else {
      const c = mesh.material.clone()
      c.userData.__origOpacity = mesh.material.opacity
      c.userData.__origTransparent = mesh.material.transparent
      mesh.material = c
    }
  })

  // Ultra-cheap baked contact-shadow decal under feet (zero shadow-map GPU overhead)
  if (contactShadowGeo && contactShadowMat) {
    const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat)
    const [sx, sz] = id === 'v3' ? [0.46, 0.34] : id === 'v2' ? [0.28, 0.21] : [0.23, 0.2]
    shadow.scale.set(sx, 1, sz)
    shadow.position.y = 0.0008
    shadow.renderOrder = -1
    shadow.userData.isContactShadow = true
    instance.userData.contactShadowMesh = shadow
    instance.add(shadow)
  }

  instance.userData.robotId = id
  instance.userData.extMeshes = extMeshes
  instance.userData.rig = bindRobotRig(instance, id)
  instance.userData.explodeEntries = buildExplodeMap(THREE, instance, id)
  return instance
}

function disposeInstanceClones(group: THREEType.Group | null) {
  if (!group) return
  group.traverse(obj => {
    const mesh = obj as THREEType.Mesh
    if (!mesh.isMesh || !mesh.material) return
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of mats) {
      if (m?.userData && '__origOpacity' in m.userData) {
        m.dispose()
      }
    }
  })
}

function applyShellModeToScene() {
  if (!modelGroup || !THREE) return
  const T = THREE
  for (const robotInstance of modelGroup.children) {
    const extMeshes = (robotInstance.userData.extMeshes as THREEType.Mesh[] | undefined) ?? []
    for (const mesh of extMeshes) {
      if (shellMode === 'core') {
        mesh.visible = false
        continue
      }
      mesh.visible = true
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const m of mats) {
        if (shellMode === 'xray') {
          m.transparent = true
          m.opacity = 0.17
          m.depthWrite = false
          m.side = T.DoubleSide
        } else {
          m.transparent = Boolean(m.userData.__origTransparent)
          m.opacity = Number(m.userData.__origOpacity ?? 1)
          m.depthWrite = true
          m.side = T.FrontSide
        }
        m.needsUpdate = true
      }
    }
  }
}

function computeCameraFraming(
  mode: ViewerMode,
  preset: CameraPreset,
): { pos: THREEType.Vector3; target: THREEType.Vector3 } | null {
  if (!THREE || !modelGroup) return null
  const T = THREE
  // Measure only real robot geometry (exclude flat floor contact-shadow decals)
  const box = new T.Box3()
  modelGroup.updateMatrixWorld(true)
  modelGroup.traverse(obj => {
    const mesh = obj as THREEType.Mesh
    if (!mesh.isMesh || mesh.userData.isContactShadow) return
    box.expandByObject(mesh)
  })
  if (box.isEmpty()) {
    return {
      pos: new T.Vector3(0.24, 0.1, 0.3),
      target: new T.Vector3(0, 0.08, 0),
    }
  }

  const size = box.getSize(new T.Vector3())
  const center = box.getCenter(new T.Vector3())
  // Aim slightly above robot center so a low camera tilts gently upward into the hero silhouette
  const target = new T.Vector3(
    center.x,
    mode === 'lineup' ? center.y * 0.92 : center.y * 1.05,
    center.z,
  )
  const maxDim = Math.max(size.x, size.y, size.z)
  const aspect = Math.max(0.55, camera?.aspect || 1.6)
  const refAspect = mode === 'lineup' ? 1.55 : 1.15
  const aspectScale = Math.max(1, refAspect / aspect)
  const dist = (mode === 'lineup' ? maxDim * 0.98 : maxDim * 1.18) * aspectScale

  const pos = new T.Vector3()
  if (preset === 'front') {
    // Low hero face-on shot
    pos.set(target.x, Math.max(0.026, target.y - dist * 0.04), target.z + dist * 0.96)
  } else if (preset === 'side') {
    // Low eye-level mechanical profile
    pos.set(target.x + dist * 0.96, Math.max(0.026, target.y - dist * 0.03), target.z + 0.001)
  } else if (preset === 'rear') {
    // Low 3/4 rear mechanical shot
    pos.set(target.x - dist * 0.44, Math.max(0.032, target.y + dist * 0.04), target.z - dist * 0.88)
  } else if (preset === 'top') {
    pos.set(target.x, target.y + dist * 1.18, target.z + 0.04)
  } else {
    // Dramatic low-angle upward hero 3/4 reveal (45° left of prior angle, down near floor level)
    if (mode === 'lineup') {
      pos.set(target.x - dist * 0.46, Math.max(0.042, target.y - dist * 0.11), target.z + dist * 0.86)
    } else {
      pos.set(target.x - dist * 0.62, Math.max(0.024, target.y - dist * 0.09), target.z + dist * 0.78)
    }
  }

  return { pos, target }
}

function moveToPreset(preset: CameraPreset, immediate = false, heroReveal = false) {
  activePreset = preset
  if (!camera || !controls || !THREE) return
  const framing = computeCameraFraming(activeMode, preset)
  if (!framing) return

  if (heroReveal) {
    // Low-slung cinematic push-in sweep into the Hero 3/4 framing
    const revealOffset = framing.pos.clone().sub(framing.target)
    revealOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.22)
    revealOffset.multiplyScalar(1.2)
    const startPos = framing.target.clone().add(revealOffset)
    startPos.y = Math.max(0.028, framing.pos.y + revealOffset.length() * 0.05)
    camera.position.copy(startPos)
    controls.target.copy(framing.target)
    controls.update()
    camTween = {
      fromPos: startPos,
      toPos: framing.pos,
      fromTarget: framing.target.clone(),
      toTarget: framing.target,
      startMs: performance.now(),
      durationMs: 850,
    }
  } else if (immediate) {
    camTween = null
    camera.position.copy(framing.pos)
    controls.target.copy(framing.target)
    controls.update()
  } else {
    camTween = {
      fromPos: camera.position.clone(),
      toPos: framing.pos,
      fromTarget: controls.target.clone(),
      toTarget: framing.target,
      startMs: performance.now(),
      durationMs: 420,
    }
  }
  requestRenderFrame()
}

async function ensureMotionDataForCurrentContext() {
  if (!motionOpen) return
  motionError = ''
  const needed: AnimatableRobotId[] = []
  if (activeMode === 'v1') needed.push('v1')
  else if (activeMode === 'v2') needed.push('v2')
  else if (activeMode === 'lineup') {
    if (lineupTarget === 'both') needed.push('v2', 'v1')
    else needed.push(lineupTarget)
  }
  const missing = needed.filter(id => !motionLibCache.has(id))
  if (missing.length === 0) return

  motionLoading = true
  try {
    await Promise.all(missing.map(id => fetchMotionLibrary(id)))
  } catch (err) {
    console.error('Motion library load error:', err)
    motionError = 'Could not load motion library data.'
  } finally {
    motionLoading = false
  }
}

function resetPose() {
  isPlayingMotion = false
  activeClipId = ''
  playbackTimeSec = 0
  activeClipDurationSec = 0
  lastTickMs = 0
  if (!modelGroup) return
  for (const child of modelGroup.children) {
    resetRigToNeutral(child.userData.rig as RobotRig | null | undefined)
  }
  requestRenderFrame()
}

async function selectAndPlayClip(clip: MotionClip) {
  if (activeMode === 'lineup' && lineupTarget === 'both' && !motionLibCache.has('v1')) {
    await ensureMotionDataForCurrentContext()
  }
  activeClipId = clip.id
  loopMotion = clip.loop
  playbackTimeSec = 0
  activeClipDurationSec = clip.duration
  isPlayingMotion = true
  lastTickMs = performance.now()

  // Pause turntable auto-orbit and reassemble exploded parts so the gait reads clearly
  if (explodeTween || explodeTarget > 0 || explodeCurrent > 0.001) {
    explodeTween = null
    explodeTarget = 0
    explodeCurrent = 0
    applyExplodeToScene(0)
  }
  if (autoRotate && controls) {
    autoRotate = false
    controls.autoRotate = false
  }
  updateSceneMotionPose(0)
  requestRenderFrame()
}

function toggleMotionPlayPause() {
  if (!activeClipObj) {
    const first = filteredClips[0] || allClips[0]
    if (first) void selectAndPlayClip(first)
    return
  }
  if (!isPlayingMotion && playbackTimeSec >= activeClipDurationSec - 0.02) {
    playbackTimeSec = 0
  }
  isPlayingMotion = !isPlayingMotion
  lastTickMs = performance.now()
  requestRenderFrame()
}

function handleScrubInput(e: Event) {
  const val = Number((e.currentTarget as HTMLInputElement).value)
  playbackTimeSec = val
  isPlayingMotion = false
  updateSceneMotionPose(playbackTimeSec)
  requestRenderFrame()
}

async function toggleMotionDrawer() {
  motionOpen = !motionOpen
  if (motionOpen) {
    await ensureMotionDataForCurrentContext()
  }
}

async function setLineupTarget(next: LineupTarget) {
  lineupTarget = next
  resetPose()
  await ensureMotionDataForCurrentContext()
}

async function switchFromV3AndPreview(targetRobot: AnimatableRobotId) {
  motionOpen = true
  await activateMode(targetRobot)
  await ensureMotionDataForCurrentContext()
  const lib = motionLibCache.get(targetRobot)
  const defaultWalk = lib?.clips.find(c => c.id === 'walk' || c.id === 'walk_forward') ?? lib?.clips[0]
  if (defaultWalk) {
    await selectAndPlayClip(defaultWalk)
  }
}

async function activateMode(mode: ViewerMode, immediateCam = false) {
  const prevMode = activeMode
  activeMode = mode
  if (prevMode !== mode) {
    resetPose()
  }
  const token = ++requestToken
  isLoading = true
  loadError = ''

  try {
    if (mode === 'lineup') {
      loadProgressText = 'Loading V1, V2 & V3 1:1 scale lineup…'
      const [v1Tpl, v2Tpl, v3Tpl] = await Promise.all([
        fetchRobotTemplate('v1'),
        fetchRobotTemplate('v2'),
        fetchRobotTemplate('v3'),
        ensureEngine(),
      ])
      if (token !== requestToken || !modelGroup || !THREE) return

      disposeInstanceClones(modelGroup)
      modelGroup.clear()

      for (const [id, tpl] of [
        ['v1', v1Tpl],
        ['v2', v2Tpl],
        ['v3', v3Tpl],
      ] as const) {
        const inst = cloneWithIsolatedShellMaterials(tpl, id)
        inst.position.set(ROBOTS[id].lineupX, 0, 0)
        inst.userData.restX = ROBOTS[id].lineupX
        modelGroup.add(inst)
      }
    } else {
      loadProgressText = `Loading ${ROBOTS[mode].shortLabel} CAD assembly…`
      const [tpl] = await Promise.all([fetchRobotTemplate(mode), ensureEngine()])
      if (token !== requestToken || !modelGroup || !THREE) return

      disposeInstanceClones(modelGroup)
      modelGroup.clear()

      const inst = cloneWithIsolatedShellMaterials(tpl, mode)
      inst.position.set(0, 0, 0)
      inst.userData.restX = 0
      modelGroup.add(inst)
    }

    applyShellModeToScene()
    if (explodeCurrent > 0.001) {
      applyExplodeToScene(explodeCurrent)
    }
    if (controls) {
      controls.autoRotateSpeed = mode === 'lineup' ? 0.5 : 0.7
      if (!userPausedOrbit && !isPlayingMotion) {
        autoRotate = true
        controls.autoRotate = true
      }
    }
    moveToPreset(activePreset, false, immediateCam)
    requestRenderFrame()
    isLoading = false

    if (motionOpen) {
      void ensureMotionDataForCurrentContext()
    }
  } catch (err) {
    if (token !== requestToken) return
    console.error('RobotModelViewer load error:', err)
    loadError = 'Could not load 3D CAD model. Check WebGL support or reload.'
    isLoading = false
  }
}

function applyExplodeToScene(amount: number) {
  if (!modelGroup) return
  const clamped = Math.max(0, Math.min(1, amount))
  const isLineup = activeMode === 'lineup'
  for (const child of modelGroup.children) {
    const entries = child.userData.explodeEntries as ExplodeEntry[] | undefined
    if (entries) applyExplodeAmount(entries, clamped)

    const id = child.userData.robotId as RobotId | undefined
    const restX = Number(child.userData.restX ?? 0)
    // Lift exploded assemblies cleanly off the ground and widen Lineup spacing so parts never collide
    const liftY = id === 'v3' ? 0.095 : 0.052
    const spreadX = !isLineup
      ? 0
      : id === 'v1'
        ? -0.16
        : id === 'v3'
          ? 0.18
          : -0.02
    child.position.set(restX + spreadX * clamped, liftY * clamped, 0)
  }
  requestRenderFrame()
}

function toggleExplode() {
  if (explodeTarget > 0.05) {
    explodeTarget = 0
    explodeTween = {
      from: explodeCurrent,
      to: 0,
      startMs: performance.now(),
      durationMs: 1800,
    }
    requestRenderFrame()
    return
  }
  if (isPlayingMotion || activeClipId) {
    resetPose()
  }
  explodeTarget = 1
  explodeTween = {
    from: explodeCurrent,
    to: 1,
    startMs: performance.now(),
    durationMs: 2800,
  }
  requestRenderFrame()
}

function handleExplodeInput(e: Event) {
  const val = Number((e.currentTarget as HTMLInputElement).value) / 100
  if (val > 0 && (isPlayingMotion || activeClipId)) {
    resetPose()
  }
  explodeTween = null
  explodeTarget = Math.max(0, Math.min(1, val))
  explodeCurrent = explodeTarget
  applyExplodeToScene(explodeCurrent)
}

function setShellMode(next: ShellMode) {
  shellMode = next
  applyShellModeToScene()
  requestRenderFrame()
}

function toggleAutoRotate() {
  autoRotate = !autoRotate
  userPausedOrbit = !autoRotate
  if (idleResumeTimer) {
    clearTimeout(idleResumeTimer)
    idleResumeTimer = null
  }
  if (controls) {
    controls.autoRotate = autoRotate
  }
  requestRenderFrame()
}

function zoomBy(factor: number) {
  if (!camera || !controls || !THREE) return
  camTween = null
  const offset = camera.position.clone().sub(controls.target)
  const nextLen = Math.min(3.4, Math.max(0.15, offset.length() * factor))
  offset.setLength(nextLen)
  camera.position.copy(controls.target).add(offset)
  controls.update()
  requestRenderFrame()
}

function armWheelZoom() {
  if (isTouchDevice) return
  wheelZoomArmed = true
  if (controls) controls.enableZoom = true
}

function disarmWheelZoom() {
  if (isTouchDevice) return
  wheelZoomArmed = false
  if (controls) controls.enableZoom = false
}

function toggleTouchInteractive() {
  touchInteractive = !touchInteractive
  if (controls) {
    controls.enableZoom = true
  }
}

function renderTick(now: number) {
  rafId = 0
  if (!engineReady || !isInViewport || document.hidden || !renderer || !scene || !camera || !controls) {
    return
  }

  inRenderTick = true
  try {
    const isExploding = Boolean(explodeTween) || Math.abs(explodeTarget - explodeCurrent) > 0.0005
    const isHighRateActive = Boolean(
      isPlayingMotion || isExploding || camTween || isOrbitActive || dampingCooldownFrames > 0,
    )

    // Gentle 30 FPS cap during idle turntable orbit to keep mobile & SBC GPUs cool
    if (!isHighRateActive && autoRotate && !needsRender && now - lastRenderMs < 33) {
      if (!rafId) rafId = requestAnimationFrame(renderTick)
      return
    }

    const dt = lastTickMs > 0 ? Math.min(0.1, (now - lastTickMs) * 0.001) : 0
    lastTickMs = now

    if (isPlayingMotion && activeClipId && activeClipDurationSec > 0) {
      const nextT = playbackTimeSec + dt * playbackSpeed
      if (nextT >= activeClipDurationSec) {
        if (loopMotion) {
          playbackTimeSec = nextT % activeClipDurationSec
        } else {
          playbackTimeSec = activeClipDurationSec
          isPlayingMotion = false
        }
      } else {
        playbackTimeSec = nextT
      }
      updateSceneMotionPose(playbackTimeSec)
    }

    if (isExploding) {
      if (explodeTween) {
        const tRaw = Math.min(1, Math.max(0, (now - explodeTween.startMs) / explodeTween.durationMs))
        // Smooth cubic ease-in-out for a slow, deliberate industrial assembly reveal
        const ease = tRaw < 0.5 ? 4 * tRaw * tRaw * tRaw : 1 - Math.pow(-2 * tRaw + 2, 3) / 2
        explodeCurrent = explodeTween.from + (explodeTween.to - explodeTween.from) * ease
        if (tRaw >= 1) {
          explodeCurrent = explodeTween.to
          explodeTween = null
        }
      } else {
        const alpha = 1 - Math.exp(-12 * Math.max(dt, 0.016))
        explodeCurrent += (explodeTarget - explodeCurrent) * alpha
        if (Math.abs(explodeTarget - explodeCurrent) <= 0.001) {
          explodeCurrent = explodeTarget
        }
      }
      applyExplodeToScene(explodeCurrent)
    }

    if (camTween) {
      const tRaw = (now - camTween.startMs) / camTween.durationMs
      if (tRaw >= 1) {
        camera.position.copy(camTween.toPos)
        controls.target.copy(camTween.toTarget)
        camTween = null
      } else {
        const ease = 1 - Math.pow(1 - tRaw, 3)
        camera.position.lerpVectors(camTween.fromPos, camTween.toPos, ease)
        controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, ease)
      }
    }

    const controlsChanged = controls.update()
    if (dampingCooldownFrames > 0) dampingCooldownFrames -= 1

    // Smoothly fade away the 3D background environment during Explode + cut away floor when below ground
    const showFloor = camera.position.y >= 0.014
    const stageFade = Math.max(0, 1 - explodeCurrent * 1.45)
    applyStageFade(stageGroup, stageFade, showFloor)

    if (scene.background instanceof THREE.Color && stageBgBaseColor && explodeVoidColor) {
      const bgBlend = Math.min(1, explodeCurrent * 1.25)
      scene.background.copy(stageBgBaseColor).lerp(explodeVoidColor, bgBlend)
      scene.environmentIntensity = stageEnvBaseIntensity + 0.16 * bgBlend
    }
    if (contactShadowMat) {
      contactShadowMat.opacity = stageFade
    }
    if (modelGroup) {
      for (const inst of modelGroup.children) {
        const shadowMesh = inst.userData.contactShadowMesh as THREEType.Mesh | undefined
        if (shadowMesh) shadowMesh.visible = showFloor && stageFade > 0.01
      }
    }

    renderer.render(scene, camera)
    lastRenderMs = now
    needsRender = false

    const stillAnimating = Boolean(
      autoRotate ||
        isPlayingMotion ||
        explodeTween ||
        Math.abs(explodeTarget - explodeCurrent) > 0.0005 ||
        camTween ||
        isOrbitActive ||
        dampingCooldownFrames > 0 ||
        controlsChanged,
    )

    if (stillAnimating && !rafId) {
      rafId = requestAnimationFrame(renderTick)
    }
  } finally {
    inRenderTick = false
  }
}

function syncRenderLoop() {
  if (!engineReady) return
  if (isInViewport && !document.hidden) {
    if (!rafId && !inRenderTick) {
      lastTickMs = performance.now()
      rafId = requestAnimationFrame(renderTick)
    }
  } else if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function handleVisibilityChange() {
  syncRenderLoop()
}

onMount(() => {
  if (typeof window === 'undefined' || !rootEl) return
  isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints ?? 0) > 0
  document.addEventListener('visibilitychange', handleVisibilityChange)

  if (eager) {
    isInViewport = true
    void activateMode(activeMode, true)
  }

  intersectionObserver = new IntersectionObserver(
    entries => {
      const entry = entries[0]
      if (!entry) return
      isInViewport = entry.isIntersecting
      if (!isInViewport && touchInteractive) {
        touchInteractive = false
      }
      if (isInViewport && !engineInitPromise) {
        void activateMode(activeMode, true)
      }
      syncRenderLoop()
    },
    { rootMargin: '260px 0px' },
  )
  intersectionObserver.observe(rootEl)

  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})

onDestroy(() => {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = 0
  intersectionObserver?.disconnect()
  resizeObserver?.disconnect()
  controls?.dispose()

  disposeInstanceClones(modelGroup)
  for (const tpl of modelTemplateCache.values()) {
    tpl.traverse(obj => {
      const mesh = obj as THREEType.Mesh
      if (!mesh.isMesh) return
      mesh.geometry?.dispose?.()
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const m of mats) {
        if (!m) continue
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && 'isTexture' in val && val.isTexture) {
            val.dispose()
          }
        }
        m.dispose?.()
      }
    })
  }
  modelTemplateCache.clear()

  if (idleResumeTimer) clearTimeout(idleResumeTimer)
  disposeStageGroup(stageGroup)
  stageGroup = null

  contactShadowGeo?.dispose()
  contactShadowMat?.dispose()
  contactShadowTex?.dispose()
  envRT?.dispose()
  renderer?.dispose()
})
</script>

<section
  bind:this={rootEl}
  class="robot-viewer not-prose"
  class:is-compact={compact}
  class:is-hero-embed={heroEmbed}
  class:has-motion-open={motionOpen}
  aria-label="Interactive 3D Ainekio CAD model viewer"
  data-robot-viewer
>
  <!-- Top Control Bar -->
  <div class="rv-topbar">
    <div class="rv-title-block">
      <span class="rv-eyebrow">Interactive 3D Studio · {STAGE_ENVIRONMENTS[activeEnv].label}</span>
      {#if activeMode === 'lineup'}
        <h3 class="rv-heading">1:1 True-Scale Lineup: V1 · V2 · V3</h3>
      {:else if currentMeta}
        <h3 class="rv-heading">{currentMeta.title}</h3>
      {/if}
    </div>

    <div class="rv-topbar-actions">
      {#if allowModelSwitch}
        <div class="rv-segmented" role="tablist" aria-label="Select robot generation">
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'v1'}
            class:is-active={activeMode === 'v1'}
            on:click={() => void activateMode('v1')}
          >
            V1
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'v2'}
            class:is-active={activeMode === 'v2'}
            on:click={() => void activateMode('v2')}
          >
            V2
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'v3'}
            class:is-active={activeMode === 'v3'}
            on:click={() => void activateMode('v3')}
          >
            V3
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'lineup'}
            class:is-active={activeMode === 'lineup'}
            on:click={() => void activateMode('lineup')}
          >
            1:1 Lineup
          </button>
        </div>
      {:else}
        <div class="rv-segmented" role="group" aria-label="Compare scale">
          <button
            type="button"
            class:is-active={activeMode === initialModel}
            on:click={() => void activateMode(initialModel)}
          >
            {ROBOTS[initialModel === 'lineup' ? 'v2' : initialModel].shortLabel}
          </button>
          <button
            type="button"
            class:is-active={activeMode === 'lineup'}
            on:click={() => void activateMode('lineup')}
          >
            Compare 1:1 Lineup
          </button>
        </div>
      {/if}

      <button
        type="button"
        class="rv-motion-toggle"
        class:is-open={motionOpen}
        class:is-playing={isPlayingMotion}
        aria-expanded={motionOpen}
        on:click={() => void toggleMotionDrawer()}
      >
        <span class="rv-motion-dot" aria-hidden="true"></span>
        {#if activeClipObj && isPlayingMotion}
          <span>Playing: {activeClipObj.label}</span>
        {:else if activeMode === 'v3'}
          <span>Motions &amp; Gaits</span>
        {:else if activeMode === 'v1'}
          <span>Motions &amp; Gaits (38)</span>
        {:else}
          <span>Motions &amp; Gaits (47)</span>
        {/if}
        <span class="rv-chevron" aria-hidden="true">{motionOpen ? '▾' : '▸'}</span>
      </button>
    </div>
  </div>

  <!-- Split Workspace: 3D WebGL Viewport + Expandable Motion & Gait Side Menu -->
  <div class="rv-workspace" class:is-drawer-open={motionOpen}>
    <div class="rv-viewport-wrap">
      <div
        bind:this={stageEl}
        class="rv-stage"
        on:pointerdown={armWheelZoom}
        on:pointerleave={disarmWheelZoom}
      >
        <canvas
          bind:this={canvasEl}
          class="rv-canvas"
          class:is-touch-interactive={touchInteractive}
          class:is-scroll-passthrough={isTouchDevice && !touchInteractive}
        ></canvas>

        <!-- Shell / Cutaway & Exploded Assembly Overlay (Top-Left) -->
        <div class="rv-hud-top-left" role="group" aria-label="Shell cutaway and exploded view">
          <button
            type="button"
            class="rv-chip"
            class:is-active={shellMode === 'full'}
            on:click={() => setShellMode('full')}
          >
            Full Shell
          </button>
          <button
            type="button"
            class="rv-chip"
            class:is-active={shellMode === 'xray'}
            on:click={() => setShellMode('xray')}
          >
            X-Ray
          </button>
          <button
            type="button"
            class="rv-chip"
            class:is-active={shellMode === 'core'}
            on:click={() => setShellMode('core')}
          >
            Bare Core
          </button>
          <span class="rv-hud-sep" aria-hidden="true"></span>
          <button
            type="button"
            class="rv-chip"
            class:is-active={explodeTarget > 0.05}
            aria-pressed={explodeTarget > 0.05}
            on:click={toggleExplode}
            title="Expand robot parts outward to inspect internals"
          >
            {explodeTarget > 0.05 ? 'Assemble' : 'Explode'}
          </button>
          {#if explodeTarget > 0 || explodeCurrent > 0.01}
            <label class="rv-explode-slider" aria-label="Exploded view separation">
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={Math.round(explodeCurrent * 100)}
                on:input={handleExplodeInput}
              />
              <span>{Math.round(explodeCurrent * 100)}%</span>
            </label>
          {/if}
        </div>

        <!-- Mobile Scroll-Safe 3D Touch Toggle Pill -->
        {#if isTouchDevice && !isLoading && !loadError}
          <button
            type="button"
            class="rv-touch-toggle"
            class:is-active={touchInteractive}
            on:click={toggleTouchInteractive}
          >
            {touchInteractive ? 'Done 3D · Resume Page Scroll' : 'Tap to Orbit & Pinch-Zoom 3D'}
          </button>
        {/if}

        <!-- 3D Environment Switcher (Bottom-Left) -->
        {#if !isLoading && !loadError}
          <div class="rv-env-bar" role="group" aria-label="3D stage environment">
            <span class="rv-env-label">Stage</span>
            {#each Object.values(STAGE_ENVIRONMENTS) as envItem (envItem.id)}
              <button
                type="button"
                class="rv-chip"
                class:is-active={activeEnv === envItem.id}
                on:click={() => void setEnvironment(envItem.id)}
              >
                {envItem.label}
              </button>
            {/each}
            {#if envLoading}
              <span class="rv-env-loading" aria-live="polite">Loading…</span>
            {/if}
          </div>
        {/if}

        <!-- Interaction Hint (Desktop Bottom-Right) -->
        <div class="rv-hint" aria-hidden="true">
          Drag to orbit · Right-drag to pan · {wheelZoomArmed ? 'Scroll to zoom' : 'Click canvas to scroll-zoom'}
        </div>

        <!-- Loading / Error Overlay -->
        {#if isLoading}
          <div class="rv-overlay" role="status" aria-live="polite">
            <span class="rv-spinner" aria-hidden="true"></span>
            <span>{loadProgressText}</span>
          </div>
        {:else if loadError}
          <div class="rv-overlay is-error" role="alert">
            <span>{loadError}</span>
          </div>
        {/if}
      </div>

      <!-- Camera Presets & Zoom -->
      <div class="rv-camera-bar" role="group" aria-label="Camera views">
        <button
          type="button"
          class="rv-chip"
          class:is-active={activePreset === 'three-quarter'}
          on:click={() => moveToPreset('three-quarter')}
          title="Three-quarter view"
        >
          3/4
        </button>
        <button
          type="button"
          class="rv-chip"
          class:is-active={activePreset === 'front'}
          on:click={() => moveToPreset('front')}
          title="Front elevation"
        >
          Front
        </button>
        <button
          type="button"
          class="rv-chip"
          class:is-active={activePreset === 'side'}
          on:click={() => moveToPreset('side')}
          title="Right-side profile"
        >
          Side
        </button>
        <button
          type="button"
          class="rv-chip"
          class:is-active={activePreset === 'rear'}
          on:click={() => moveToPreset('rear')}
          title="Rear three-quarter view"
        >
          Rear
        </button>
        <button
          type="button"
          class="rv-chip"
          class:is-active={activePreset === 'top'}
          on:click={() => moveToPreset('top')}
          title="Top-down deck layout"
        >
          Top
        </button>
        <button
          type="button"
          class="rv-chip"
          class:is-active={autoRotate}
          on:click={toggleAutoRotate}
          title="Toggle turntable rotation"
        >
          {autoRotate ? 'Pause' : 'Orbit'}
        </button>
        <button
          type="button"
          class="rv-chip rv-zoom-btn"
          on:click={() => zoomBy(0.8)}
          aria-label="Zoom in"
          title="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          class="rv-chip rv-zoom-btn"
          on:click={() => zoomBy(1.25)}
          aria-label="Zoom out"
          title="Zoom out"
        >
          −
        </button>
      </div>
    </div>

    <!-- Expandable Motion, Emote & Gait Side Menu -->
    {#if motionOpen}
      <aside class="rv-motion-drawer" aria-label="Motion, gait, and emote playback menu">
        <div class="rv-md-header">
          <div>
            <span class="rv-md-eyebrow">
              {#if activeMode === 'v1'}
                V1 · 8-DOF Spider Kinematics
              {:else if activeMode === 'v2'}
                V2 · 12-DOF 4-Bar Kinematics
              {:else if activeMode === 'lineup'}
                1:1 Lineup Motion Bench
              {:else}
                V3 · 12-DOF Option A-1 + Ankles
              {/if}
            </span>
            <h4 class="rv-md-title">
              {#if activeMode === 'v3'}
                Live in 3D Simulator
              {:else}
                Gaits, Poses &amp; Emotes
              {/if}
            </h4>
          </div>
          <button
            type="button"
            class="rv-md-close"
            aria-label="Collapse motion menu"
            title="Collapse menu"
            on:click={() => {
              motionOpen = false
            }}
          >
            ✕
          </button>
        </div>

        {#if activeMode === 'v3'}
          <div class="rv-md-v3-notice">
            <span class="rv-md-v3-badge">Trained &amp; Playable in MuJoCo</span>
            <p>
              <strong>Ainekio V3 "Killdozer"</strong> now runs trained <code>v3-microduck-p4</code> neural walking (0.31&nbsp;m/s trot, &le;&nbsp;0.27&deg; ankle level error), 8 <code>neural_pose_v3</code> postures, and its panoramic Cyclops optic live in <strong>simulator.ainek.io</strong> (physical print pending).
            </p>
            <div class="rv-md-v3-actions">
              <a
                class="rv-md-cta"
                href="https://simulator.ainek.io/#model=v3"
                target="_blank"
                rel="noopener noreferrer"
              >
                Drive V3 Killdozer Live in Simulator →
              </a>
              {#if allowModelSwitch}
                <button
                  type="button"
                  class="rv-md-cta is-secondary"
                  on:click={() => void switchFromV3AndPreview('v2')}
                >
                  Walk &amp; Emote on V2 (47 clips) →
                </button>
                <button
                  type="button"
                  class="rv-md-cta is-secondary"
                  on:click={() => void switchFromV3AndPreview('v1')}
                >
                  Walk &amp; Emote on V1 (38 clips) →
                </button>
              {/if}
            </div>
          </div>
        {:else}
          {#if activeMode === 'lineup'}
            <div class="rv-md-lineup-target" role="group" aria-label="Choose robot to animate in lineup">
              <span class="rv-md-sublabel">Animate:</span>
              <button
                type="button"
                class:is-active={lineupTarget === 'v2'}
                on:click={() => void setLineupTarget('v2')}
              >
                V2
              </button>
              <button
                type="button"
                class:is-active={lineupTarget === 'v1'}
                on:click={() => void setLineupTarget('v1')}
              >
                V1
              </button>
              <button
                type="button"
                class:is-active={lineupTarget === 'both'}
                on:click={() => void setLineupTarget('both')}
              >
                V1 + V2
              </button>
            </div>
          {/if}

          <!-- Transport & Bench Controls -->
          <div class="rv-md-transport">
            <div class="rv-md-transport-top">
              <button
                type="button"
                class="rv-md-play-btn"
                class:is-playing={isPlayingMotion}
                disabled={motionLoading || allClips.length === 0}
                on:click={toggleMotionPlayPause}
              >
                {isPlayingMotion ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                type="button"
                class="rv-md-util-btn"
                disabled={!activeClipId}
                on:click={resetPose}
                title="Stop motion and return to neutral CAD stance"
              >
                Reset Stance
              </button>
              <button
                type="button"
                class="rv-md-util-btn"
                class:is-active={loopMotion}
                on:click={() => {
                  loopMotion = !loopMotion
                }}
                title="Loop active clip"
              >
                Loop
              </button>
              <button
                type="button"
                class="rv-md-util-btn"
                class:is-active={!inPlaceMode}
                on:click={() => {
                  inPlaceMode = !inPlaceMode
                  if (activeClipId) updateSceneMotionPose(playbackTimeSec)
                }}
                title="Toggle between centered in-place motion and floor travel across the grid"
              >
                {inPlaceMode ? 'In-Place' : 'Floor Travel'}
              </button>
            </div>

            {#if activeClipObj}
              <div class="rv-md-scrubber-row">
                <input
                  type="range"
                  class="rv-md-scrubber"
                  min="0"
                  max={Math.max(0.05, activeClipDurationSec)}
                  step="0.02"
                  value={playbackTimeSec}
                  aria-label="Motion timeline scrubber"
                  on:input={handleScrubInput}
                />
                <span class="rv-md-time">
                  {playbackTimeSec.toFixed(1)}s / {activeClipDurationSec.toFixed(1)}s
                </span>
              </div>
            {/if}

            <div class="rv-md-speed-row">
              <span class="rv-md-sublabel">Speed:</span>
              {#each [0.5, 1, 2] as spd}
                <button
                  type="button"
                  class="rv-md-speed-chip"
                  class:is-active={playbackSpeed === spd}
                  on:click={() => {
                    playbackSpeed = spd
                  }}
                >
                  {spd}×
                </button>
              {/each}
            </div>
          </div>

          <!-- Category Filter Tabs + Search -->
          <div class="rv-md-filters">
            <div class="rv-md-tabs" role="tablist" aria-label="Motion categories">
              <button
                type="button"
                role="tab"
                aria-selected={motionCategory === 'featured'}
                class:is-active={motionCategory === 'featured' && !motionQuery}
                on:click={() => {
                  motionCategory = 'featured'
                  motionQuery = ''
                }}
              >
                Featured
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={motionCategory === 'gaits'}
                class:is-active={motionCategory === 'gaits' && !motionQuery}
                on:click={() => {
                  motionCategory = 'gaits'
                  motionQuery = ''
                }}
              >
                Gaits ({gaitCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={motionCategory === 'emotes'}
                class:is-active={motionCategory === 'emotes' && !motionQuery}
                on:click={() => {
                  motionCategory = 'emotes'
                  motionQuery = ''
                }}
              >
                Emotes ({emoteCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={motionCategory === 'poses'}
                class:is-active={motionCategory === 'poses' && !motionQuery}
                on:click={() => {
                  motionCategory = 'poses'
                  motionQuery = ''
                }}
              >
                Poses ({poseCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={motionCategory === 'all'}
                class:is-active={motionCategory === 'all' && !motionQuery}
                on:click={() => {
                  motionCategory = 'all'
                  motionQuery = ''
                }}
              >
                All ({allClips.length})
              </button>
            </div>

            <input
              type="search"
              class="rv-md-search"
              placeholder="Filter motions (walk, wave, crab, dance…)"
              bind:value={motionQuery}
              aria-label="Filter motions"
            />
          </div>

          <!-- Clip Grid -->
          <div class="rv-md-list">
            {#if motionLoading}
              <div class="rv-md-status">
                <span class="rv-spinner" aria-hidden="true"></span>
                <span>Loading Blender motion curves…</span>
              </div>
            {:else if motionError}
              <div class="rv-md-status is-error">{motionError}</div>
            {:else if filteredClips.length === 0}
              <div class="rv-md-status">No matching motions found.</div>
            {:else}
              <div class="rv-md-grid">
                {#each filteredClips as clip (clip.id)}
                  <button
                    type="button"
                    class="rv-clip-btn"
                    class:is-selected={activeClipId === clip.id}
                    on:click={() => void selectAndPlayClip(clip)}
                  >
                    <span class="rv-clip-name">
                      {#if activeClipId === clip.id && isPlayingMotion}
                        <span class="rv-clip-live" aria-hidden="true">▶</span>
                      {/if}
                      {clip.label}
                    </span>
                    <span class="rv-clip-meta">
                      {clip.duration.toFixed(1)}s{clip.loop ? ' · ↻' : ''}
                    </span>
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        {/if}
      </aside>
    {/if}
  </div>

  <!-- Bottom Telemetry & Spec Strip -->
  <div class="rv-footer">
    {#if activeMode === 'lineup'}
      <div class="rv-specs">
        <div>
          <span class="rv-spec-label">V1 Envelope</span>
          <span class="rv-spec-val">{ROBOTS.v1.envelope}</span>
        </div>
        <div>
          <span class="rv-spec-label">V2 Envelope (Active)</span>
          <span class="rv-spec-val">{ROBOTS.v2.envelope} · 650 g</span>
        </div>
        <div>
          <span class="rv-spec-label">V3 Envelope (CAD)</span>
          <span class="rv-spec-val">{ROBOTS.v3.envelope}</span>
        </div>
      </div>
      <div class="rv-links">
        {#if pageGeneration !== 'v1'}<a href={url('/posts/ainekio-v1/')}>V1 →</a>{/if}
        {#if pageGeneration !== 'v2'}<a href={url('/posts/ainekio-v2/')}>V2 →</a>{/if}
        {#if pageGeneration !== 'v3'}<a href={url('/posts/ainekio-v3-preview/')}>V3 →</a>{/if}
      </div>
    {:else if currentMeta}
      <div class="rv-specs">
        <div>
          <span class="rv-spec-label">CAD Envelope (L × W × H)</span>
          <span class="rv-spec-val">{currentMeta.envelope}</span>
        </div>
        <div>
          <span class="rv-spec-label">Actuation</span>
          <span class="rv-spec-val">{currentMeta.actuators}</span>
        </div>
        <div>
          <span class="rv-spec-label">Compute &amp; Face</span>
          <span class="rv-spec-val">{currentMeta.compute}</span>
        </div>
      </div>
      {#if allowModelSwitch}
        <div class="rv-links">
          {#if pageGeneration === currentMeta.id}
            <button
              type="button"
              class="rv-link-btn"
              on:click={() => void activateMode('lineup')}
            >
              Compare in 1:1 Lineup →
            </button>
          {:else}
            <a href={url(currentMeta.guideHref)}>{currentMeta.guideLabel} →</a>
          {/if}
        </div>
      {/if}
    {/if}
  </div>

  {#if caption}
    <p class="rv-caption">{caption}</p>
  {/if}
</section>

<style>
  .robot-viewer {
    margin: 1.25rem 0;
    border-radius: var(--radius-card, 0.3125rem);
    overflow: hidden;
    background: #060b10;
    border: 1px solid var(--hairline-accent, rgb(255 255 255 / 0.1));
    color: #e2e8f0;
  }

  .robot-viewer.is-hero-embed {
    margin: 0;
    border-radius: 0;
    border-left: 0;
    border-right: 0;
    border-bottom: 0;
    border-top: 1px solid var(--hairline, rgb(255 255 255 / 0.08));
    box-shadow: none;
  }

  .rv-topbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
    padding: 0.72rem 1rem;
    background: linear-gradient(180deg, rgb(9 15 21 / 0.96), rgb(6 10 14 / 0.98));
    border-bottom: 1px solid var(--hairline, rgb(255 255 255 / 0.08));
  }

  .rv-eyebrow {
    display: block;
    font-family: var(--font-mono-tech, ui-monospace, monospace);
    font-size: 0.64rem;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--primary, #22d3ee);
  }

  .rv-heading {
    margin: 0.14rem 0 0;
    font-size: 0.94rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.25;
    color: #f1f5f9;
  }

  .rv-topbar-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  .rv-segmented {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.18rem;
    padding: 0.18rem;
    border-radius: var(--radius-control, 0.25rem);
    background: rgb(3 7 11 / 0.85);
    border: 1px solid var(--hairline, rgb(255 255 255 / 0.08));
  }

  .rv-segmented button {
    padding: 0.32rem 0.68rem;
    border-radius: 3px;
    font-size: 0.76rem;
    font-weight: 500;
    color: rgb(203 213 225 / 0.72);
    background: transparent;
    border: 0;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
    white-space: nowrap;
  }

  .rv-segmented button:hover {
    color: #f1f5f9;
    background: rgb(255 255 255 / 0.05);
  }

  .rv-segmented button.is-active {
    color: var(--primary, #22d3ee);
    font-weight: 600;
    background: color-mix(in srgb, var(--primary, #22d3ee) 14%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary, #22d3ee) 28%, transparent);
  }

  .rv-motion-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    padding: 0.42rem 0.74rem;
    border-radius: var(--radius-control, 0.25rem);
    font-size: 0.76rem;
    font-weight: 600;
    color: #e2e8f0;
    background: rgb(5 10 15 / 0.9);
    border: 1px solid var(--hairline-accent, rgb(255 255 255 / 0.14));
    cursor: pointer;
    transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    white-space: nowrap;
  }

  .rv-motion-toggle:hover {
    background: color-mix(in srgb, var(--primary, #22d3ee) 10%, rgb(5 10 15));
    border-color: var(--primary, #22d3ee);
    color: #ffffff;
  }

  .rv-motion-toggle.is-open {
    background: color-mix(in srgb, var(--primary, #22d3ee) 14%, transparent);
    border-color: var(--primary, #22d3ee);
    color: var(--primary, #22d3ee);
  }

  .rv-motion-toggle.is-playing {
    border-color: rgb(52 211 153 / 0.65);
    color: #a7f3d0;
  }

  .rv-motion-dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 2px;
    background: var(--primary, #22d3ee);
    flex-shrink: 0;
  }

  .rv-motion-toggle.is-playing .rv-motion-dot {
    background: #34d399;
    box-shadow: 0 0 8px rgb(52 211 153 / 0.85);
  }

  .rv-chevron {
    font-size: 0.72rem;
    opacity: 0.85;
  }

  .rv-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .rv-workspace.is-drawer-open {
    grid-template-columns: minmax(0, 1fr) 316px;
  }

  .rv-viewport-wrap {
    position: relative;
    min-width: 0;
  }

  .rv-stage {
    position: relative;
    width: 100%;
    height: clamp(340px, 50vw, 500px);
    background: radial-gradient(circle at 50% 42%, #0e1f29 0%, #070f14 74%);
    user-select: none;
  }

  .robot-viewer.is-compact .rv-stage {
    height: clamp(320px, 44vw, 440px);
  }

  .rv-canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
    touch-action: none;
  }

  .rv-canvas.is-scroll-passthrough {
    touch-action: pan-y !important;
    pointer-events: none;
    cursor: default;
  }

  @media (pointer: coarse) {
    .rv-canvas:not(.is-touch-interactive) {
      touch-action: pan-y;
      pointer-events: none;
    }
  }

  .rv-canvas:active {
    cursor: grabbing;
  }

  .rv-hud-top-left,
  .rv-camera-bar {
    position: absolute;
    top: 0.65rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    z-index: 3;
  }

  .rv-hud-top-left {
    left: 0.7rem;
  }

  .rv-camera-bar {
    right: 0.7rem;
    justify-content: flex-end;
  }

  .rv-touch-toggle {
    position: absolute;
    left: 50%;
    bottom: 0.65rem;
    transform: translateX(-50%);
    min-height: 2.25rem;
    padding: 0.4rem 0.9rem;
    border-radius: 999px;
    font-size: 0.76rem;
    font-weight: 750;
    letter-spacing: 0.02em;
    white-space: nowrap;
    color: #e0f2fe;
    background: rgb(8 20 28 / 0.86);
    backdrop-filter: blur(8px);
    border: 1px solid rgb(56 189 248 / 0.55);
    box-shadow: 0 4px 14px rgb(0 0 0 / 0.35);
    cursor: pointer;
    z-index: 3;
  }

  .rv-touch-toggle.is-active {
    color: #061015;
    background: #38bdf8;
    border-color: #7dd3fc;
  }

  .rv-chip {
    padding: 0.27rem 0.54rem;
    border-radius: var(--radius-control, 0.25rem);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.01em;
    color: rgb(203 213 225 / 0.8);
    background: rgb(6 11 15 / 0.86);
    border: 1px solid rgb(255 255 255 / 0.11);
    cursor: pointer;
    transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
  }

  .rv-chip:hover {
    color: #f8fafc;
    border-color: var(--hairline-accent, rgb(255 255 255 / 0.25));
    background: rgb(11 20 27 / 0.94);
  }

  .rv-chip.is-active {
    color: var(--primary, #22d3ee);
    font-weight: 600;
    border-color: color-mix(in srgb, var(--primary, #22d3ee) 42%, transparent);
    background: color-mix(in srgb, var(--primary, #22d3ee) 14%, rgb(6 11 15 / 0.92));
  }

  .rv-hud-sep {
    width: 1px;
    height: 1.2rem;
    align-self: center;
    margin: 0 0.1rem;
    background: rgb(255 255 255 / 0.12);
  }

  .rv-explode-slider {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.22rem 0.52rem;
    border-radius: var(--radius-control, 0.25rem);
    background: rgb(6 11 15 / 0.9);
    border: 1px solid color-mix(in srgb, var(--primary, #22d3ee) 32%, transparent);
    font-family: var(--font-mono-tech, ui-monospace, monospace);
    font-size: 0.68rem;
    color: var(--primary, #22d3ee);
  }

  .rv-explode-slider input[type='range'] {
    width: 5.5rem;
    height: 4px;
    accent-color: var(--primary, #22d3ee);
    cursor: pointer;
  }

  .rv-zoom-btn {
    padding: 0.27rem 0.5rem;
    font-family: var(--font-mono-tech, ui-monospace, monospace);
    font-size: 0.82rem;
    line-height: 1;
  }

  .rv-env-bar {
    position: absolute;
    left: 0.7rem;
    bottom: 0.6rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.28rem;
    z-index: 3;
  }

  .rv-env-label {
    font-family: var(--font-mono-tech, ui-monospace, monospace);
    font-size: 0.64rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: rgb(148 163 184 / 0.8);
    padding: 0.24rem 0.4rem;
    border-radius: var(--radius-control, 0.25rem);
    background: rgb(6 11 15 / 0.82);
    border: 1px solid rgb(255 255 255 / 0.08);
  }

  .rv-env-loading {
    font-family: var(--font-mono-tech, ui-monospace, monospace);
    font-size: 0.66rem;
    color: var(--primary, #22d3ee);
    padding: 0 0.3rem;
  }

  .rv-hint {
    position: absolute;
    right: 0.7rem;
    bottom: 0.6rem;
    padding: 0.24rem 0.52rem;
    border-radius: var(--radius-control, 0.25rem);
    background: rgb(6 11 15 / 0.78);
    border: 1px solid rgb(255 255 255 / 0.07);
    font-family: var(--font-mono-tech, ui-monospace, monospace);
    font-size: 0.65rem;
    color: rgb(148 163 184 / 0.78);
    pointer-events: none;
    z-index: 2;
  }

  .rv-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    background: rgb(7 15 20 / 0.74);
    backdrop-filter: blur(4px);
    font-size: 0.84rem;
    font-weight: 650;
    color: #e2e8f0;
    z-index: 4;
  }

  .rv-overlay.is-error {
    color: #fca5a5;
  }

  .rv-spinner {
    width: 1.05rem;
    height: 1.05rem;
    border-radius: 999px;
    border: 2px solid rgb(56 189 248 / 0.25);
    border-top-color: #38bdf8;
    animation: rv-spin 0.75s linear infinite;
    flex-shrink: 0;
  }

  @keyframes rv-spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* Expandable Side Menu Styles */
  .rv-motion-drawer {
    display: flex;
    flex-direction: column;
    height: clamp(340px, 50vw, 500px);
    background: #08131a;
    border-left: 1px solid rgb(255 255 255 / 0.1);
    overflow: hidden;
  }

  .robot-viewer.is-compact .rv-motion-drawer {
    height: clamp(320px, 44vw, 440px);
  }

  .rv-md-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.68rem 0.8rem;
    background: #0b1922;
    border-bottom: 1px solid rgb(255 255 255 / 0.08);
    flex-shrink: 0;
  }

  .rv-md-eyebrow {
    display: block;
    font-size: 0.62rem;
    font-weight: 750;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: #38bdf8;
  }

  .rv-md-title {
    margin: 0.08rem 0 0;
    font-size: 0.88rem;
    font-weight: 750;
    color: #f8fafc;
  }

  .rv-md-close {
    width: 1.85rem;
    height: 1.85rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 0.38rem;
    font-size: 0.8rem;
    color: #94a3b8;
    background: rgb(255 255 255 / 0.05);
    border: 1px solid rgb(255 255 255 / 0.1);
    cursor: pointer;
    flex-shrink: 0;
  }

  .rv-md-close:hover {
    color: #ffffff;
    background: rgb(255 255 255 / 0.12);
  }

  .rv-md-v3-notice {
    padding: 0.95rem 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    font-size: 0.8rem;
    line-height: 1.5;
    color: #cbd5e1;
  }

  .rv-md-v3-notice p {
    margin: 0;
  }

  .rv-md-v3-badge {
    align-self: flex-start;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    font-size: 0.66rem;
    font-weight: 750;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #fde68a;
    background: rgb(245 158 11 / 0.16);
    border: 1px solid rgb(251 191 36 / 0.45);
  }

  .rv-md-v3-actions {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin-top: 0.2rem;
  }

  .rv-md-cta {
    display: block;
    box-sizing: border-box;
    padding: 0.52rem 0.75rem;
    border-radius: 0.45rem;
    font-size: 0.76rem;
    font-weight: 750;
    text-align: left;
    text-decoration: none;
    color: #061015;
    background: #38bdf8;
    border: 0;
    cursor: pointer;
    transition: opacity 0.15s ease;
  }

  .rv-md-cta.is-secondary {
    color: #e0f2fe;
    background: rgb(56 189 248 / 0.14);
    border: 1px solid rgb(56 189 248 / 0.42);
  }

  .rv-md-cta:hover {
    opacity: 0.92;
  }

  .rv-md-lineup-target {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.45rem 0.75rem;
    background: #060e14;
    border-bottom: 1px solid rgb(255 255 255 / 0.07);
    flex-shrink: 0;
  }

  .rv-md-sublabel {
    font-size: 0.68rem;
    font-weight: 700;
    color: #94a3b8;
    margin-right: 0.15rem;
  }

  .rv-md-lineup-target button,
  .rv-md-speed-chip {
    padding: 0.22rem 0.52rem;
    border-radius: 0.34rem;
    font-size: 0.7rem;
    font-weight: 700;
    color: #cbd5e1;
    background: rgb(255 255 255 / 0.05);
    border: 1px solid rgb(255 255 255 / 0.1);
    cursor: pointer;
  }

  .rv-md-lineup-target button.is-active,
  .rv-md-speed-chip.is-active {
    color: #061015;
    background: #38bdf8;
    border-color: #38bdf8;
  }

  .rv-md-transport {
    padding: 0.55rem 0.75rem;
    background: #09151d;
    border-bottom: 1px solid rgb(255 255 255 / 0.08);
    display: flex;
    flex-direction: column;
    gap: 0.42rem;
    flex-shrink: 0;
  }

  .rv-md-transport-top {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .rv-md-play-btn {
    padding: 0.32rem 0.65rem;
    border-radius: 0.38rem;
    font-size: 0.73rem;
    font-weight: 750;
    color: #05130d;
    background: #34d399;
    border: 0;
    cursor: pointer;
  }

  .rv-md-play-btn.is-playing {
    color: #061015;
    background: #fbbf24;
  }

  .rv-md-play-btn:disabled,
  .rv-md-util-btn:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .rv-md-util-btn {
    padding: 0.3rem 0.5rem;
    border-radius: 0.38rem;
    font-size: 0.7rem;
    font-weight: 700;
    color: #cbd5e1;
    background: rgb(255 255 255 / 0.05);
    border: 1px solid rgb(255 255 255 / 0.12);
    cursor: pointer;
  }

  .rv-md-util-btn.is-active {
    color: #fde68a;
    border-color: rgb(251 191 36 / 0.6);
    background: rgb(245 158 11 / 0.16);
  }

  .rv-md-scrubber-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .rv-md-scrubber {
    flex: 1;
    min-width: 0;
    accent-color: #38bdf8;
    height: 4px;
    cursor: pointer;
  }

  .rv-md-time {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.66rem;
    color: #94a3b8;
    white-space: nowrap;
  }

  .rv-md-speed-row {
    display: flex;
    align-items: center;
    gap: 0.28rem;
  }

  .rv-md-filters {
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid rgb(255 255 255 / 0.08);
    display: flex;
    flex-direction: column;
    gap: 0.42rem;
    flex-shrink: 0;
  }

  .rv-md-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.24rem;
  }

  .rv-md-tabs button {
    padding: 0.24rem 0.46rem;
    border-radius: 0.34rem;
    font-size: 0.68rem;
    font-weight: 700;
    color: #94a3b8;
    background: rgb(255 255 255 / 0.04);
    border: 1px solid transparent;
    cursor: pointer;
  }

  .rv-md-tabs button:hover {
    color: #f1f5f9;
  }

  .rv-md-tabs button.is-active {
    color: #7dd3fc;
    background: rgb(56 189 248 / 0.14);
    border-color: rgb(56 189 248 / 0.45);
  }

  .rv-md-search {
    width: 100%;
    padding: 0.34rem 0.55rem;
    border-radius: 0.38rem;
    font-size: 0.74rem;
    color: #f1f5f9;
    background: #050b0f;
    border: 1px solid rgb(255 255 255 / 0.13);
    outline: none;
  }

  .rv-md-search:focus {
    border-color: #38bdf8;
  }

  .rv-md-list {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0.55rem 0.75rem 0.75rem;
  }

  .rv-md-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1.5rem 0.5rem;
    font-size: 0.76rem;
    color: #94a3b8;
    text-align: center;
  }

  .rv-md-status.is-error {
    color: #fca5a5;
  }

  .rv-md-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.35rem;
  }

  .rv-clip-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.14rem;
    min-height: 2.55rem;
    padding: 0.38rem 0.5rem;
    border-radius: 0.42rem;
    text-align: left;
    color: #e2e8f0;
    background: rgb(255 255 255 / 0.04);
    border: 1px solid rgb(255 255 255 / 0.09);
    cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .rv-clip-btn:hover {
    background: rgb(56 189 248 / 0.1);
    border-color: rgb(56 189 248 / 0.42);
  }

  .rv-clip-btn.is-selected {
    background: rgb(52 211 153 / 0.15);
    border-color: rgb(52 211 153 / 0.65);
    color: #ecfdf5;
  }

  .rv-clip-name {
    font-size: 0.73rem;
    font-weight: 700;
    line-height: 1.2;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .rv-clip-live {
    font-size: 0.62rem;
    color: #34d399;
  }

  .rv-clip-meta {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.62rem;
    color: #94a3b8;
  }

  .rv-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1.2rem;
    padding: 0.72rem 1rem;
    background: #091319;
    border-top: 1px solid rgb(255 255 255 / 0.08);
  }

  .rv-specs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem 1.35rem;
  }

  .rv-spec-label {
    display: block;
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
  }

  .rv-spec-val {
    display: block;
    font-size: 0.8rem;
    font-weight: 650;
    color: #e2e8f0;
  }

  .rv-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    font-size: 0.82rem;
    font-weight: 700;
  }

  .rv-links a,
  .rv-link-btn {
    color: #38bdf8;
    text-decoration: none;
    white-space: nowrap;
    background: transparent;
    border: 0;
    padding: 0;
    font: inherit;
    cursor: pointer;
  }

  .rv-links a:hover,
  .rv-link-btn:hover {
    text-decoration: underline;
  }

  .rv-caption {
    margin: 0;
    padding: 0.55rem 1rem 0.7rem;
    background: #070f14;
    border-top: 1px solid rgb(255 255 255 / 0.06);
    font-size: 0.78rem;
    line-height: 1.45;
    color: #94a3b8;
  }

  @media (max-width: 860px) {
    .rv-workspace.is-drawer-open {
      grid-template-columns: minmax(0, 1fr);
    }
    .rv-motion-drawer {
      height: auto;
      max-height: 360px;
      border-left: 0;
      border-top: 1px solid rgb(255 255 255 / 0.1);
    }
    .robot-viewer.is-compact .rv-motion-drawer {
      height: auto;
      max-height: 350px;
    }
  }

  @media (max-width: 680px) {
    .rv-topbar {
      padding: 0.7rem 0.85rem;
    }
    .rv-topbar-actions {
      width: 100%;
    }
    .rv-segmented {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .rv-segmented button {
      min-height: 2.25rem;
      padding: 0.38rem 0.35rem;
      font-size: 0.78rem;
      text-align: center;
    }
    .rv-motion-toggle {
      width: 100%;
      min-height: 2.35rem;
      justify-content: center;
    }
    .rv-hud-top-left {
      top: 0.55rem;
      left: 0.55rem;
      right: 0.55rem;
    }
    .rv-chip {
      min-height: 2.25rem;
      padding: 0.36rem 0.68rem;
      font-size: 0.76rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .rv-zoom-btn {
      display: none;
    }
    .rv-camera-bar {
      position: static;
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 0.3rem;
      padding: 0.48rem 0.65rem;
      background: #081218;
      border-top: 1px solid rgb(255 255 255 / 0.08);
    }
    .rv-camera-bar .rv-chip {
      padding: 0.36rem 0.2rem;
      font-size: 0.73rem;
      min-width: 0;
    }
    .rv-md-play-btn,
    .rv-md-util-btn,
    .rv-md-tabs button,
    .rv-md-speed-chip {
      min-height: 2.1rem;
    }
    .rv-hint,
    .rv-lineup-legend {
      display: none;
    }
  }
</style>
