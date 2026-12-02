/**
 * Generate authoritative 3D Studio motion libraries (`ainekio-v{1,2,3}-motions.json`)
 * directly from the live 500 Hz MuJoCo WASM + ESP32-P4 Firmware WASM + Neural Gait &
 * Neural Pose policies in `/home/greggles/Ainekio/apps/simulator`.
 *
 * Usage:
 *   cd /home/greggles/Merkin/apps/ainekio && npx tsx scripts/generate-studio-motions.ts
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as THREE from 'three'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const SIM_PUBLIC_DIR = '/home/greggles/Ainekio/apps/simulator/public'
const SIM_WORKER_PATH =
  '/home/greggles/Ainekio/apps/simulator/src/sim/mujocoWorker.ts'
const OUT_MODELS_DIR = path.resolve(__dirname, '../public/models')

// Read exact V2 RobotRoot rest translation from the studio GLB so ty aligns 1:1 with virtualRobotRig.ts
function readGlbRootY(glbFile: string, nodeName: string): number {
  const buf = fs.readFileSync(glbFile)
  const jsonLen = buf.readUInt32LE(12)
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as {
    nodes?: Array<{ name?: string; translation?: [number, number, number] }>
  }
  const node = gltf.nodes?.find(n => n.name === nodeName)
  return node?.translation?.[1] ?? 0
}

const V1_REST_ROOT_Y = readGlbRootY(
  path.join(OUT_MODELS_DIR, 'ainekio-v1.glb'),
  'RobotRoot',
)
const V2_REST_ROOT_Y = readGlbRootY(
  path.join(OUT_MODELS_DIR, 'ainekio-v2.glb'),
  'RobotRoot',
)
const V3_REST_ROOT_Y = readGlbRootY(
  path.join(OUT_MODELS_DIR, 'ainekio-v3.glb'),
  'V3_RobotRoot',
)
const V2_GLB_BASE_HEIGHT_M = 0.065

interface WorkerState {
  simTimeS: number
  rootPosMj: [number, number, number]
  rootQuatMjWxyz: [number, number, number, number]
  jointsDeg: number[]
  face: { name: string }
  neural?: {
    activeRole: string
    activeMotionId?: string
  }
}

interface MotionClipOut {
  id: string
  label: string
  category: 'gaits' | 'poses' | 'emotes'
  featured: boolean
  loop: boolean
  duration: number
  frames: number
  data: string
}

// Minimal Web Worker global shim driving mujocoWorker.ts synchronously at 50 Hz
let workerMsgListener: ((event: { data: unknown }) => void) | null = null
let stepControlFrameFn: (() => void) | null = null
let lastState: WorkerState | null = null
let readyResolved = false
let robotReadyModel: string | null = null
let workerError: string | null = null

const origSetInterval = globalThis.setInterval
;(globalThis as Record<string, unknown>).setInterval = ((
  fn: () => void,
  ms?: number,
) => {
  if (ms === 20 && !stepControlFrameFn) {
    stepControlFrameFn = fn
    return 1 as unknown as ReturnType<typeof setInterval>
  }
  return origSetInterval(fn, ms)
}) as typeof setInterval

const g = globalThis as Record<string, unknown>
g.window = globalThis
g.self = globalThis
g.location = {
  href: pathToFileURL(path.join(SIM_PUBLIC_DIR, 'sim/mujocoWorker.js')).href,
}
g.addEventListener = (
  type: string,
  fn: (event: { data: unknown }) => void,
) => {
  if (type === 'message') workerMsgListener = fn
}
g.postMessage = (msg: Record<string, unknown>) => {
  if (msg.type === 'state') {
    lastState = msg.state as WorkerState
  } else if (msg.type === 'ready') {
    readyResolved = true
  } else if (msg.type === 'robot-ready') {
    robotReadyModel = String(msg.robotModel)
  } else if (msg.type === 'error') {
    workerError = String(msg.message)
  }
}

const origFetch = globalThis.fetch
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const urlStr =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : input.url
  if (urlStr.startsWith('file://')) {
    const cleanUrl = urlStr.split('?')[0] ?? urlStr
    const filePath = fileURLToPath(cleanUrl)
    const bytes = fs.readFileSync(filePath)
    const contentType = filePath.endsWith('.wasm')
      ? 'application/wasm'
      : filePath.endsWith('.json')
        ? 'application/json'
        : 'application/octet-stream'
    return new Response(bytes, {
      status: 200,
      headers: { 'Content-Type': contentType },
    })
  }
  return origFetch(input, init)
}) as typeof fetch

function sendToWorker(msg: Record<string, unknown>) {
  if (!workerMsgListener) throw new Error('Worker listener not attached')
  workerMsgListener({ data: msg })
}

function stepFrames(count50Hz: number): WorkerState[] {
  if (!stepControlFrameFn) throw new Error('stepControlFrame not captured')
  const captured: WorkerState[] = []
  for (let i = 0; i < count50Hz; i++) {
    lastState = null
    stepControlFrameFn()
    if (workerError) throw new Error(`Worker error: ${workerError}`)
    if (lastState) captured.push(lastState)
  }
  return captured
}

async function waitUntil(pred: () => boolean, timeoutMs = 15000) {
  const t0 = Date.now()
  while (!pred()) {
    if (workerError) throw new Error(`Worker error: ${workerError}`)
    if (Date.now() - t0 > timeoutMs) throw new Error('Timed out waiting for worker')
    await new Promise(r => setTimeout(r, 15))
  }
}

const tmpQuat = new THREE.Quaternion()
const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ')

function clampInt16(val: number): number {
  return Math.max(-32768, Math.min(32767, Math.round(val)))
}

function packFramesToClip(
  robot: 'v1' | 'v2' | 'v3',
  states50Hz: WorkerState[],
  meta: Omit<MotionClipOut, 'duration' | 'frames' | 'data'>,
): MotionClipOut {
  // Subsample 50 Hz -> 25 Hz (every 2nd control frame, always keeping final frame if needed)
  const sampled: WorkerState[] = []
  for (let i = 0; i < states50Hz.length; i += 2) {
    sampled.push(states50Hz[i]!)
  }
  if (sampled.length < 2 && states50Hz.length > 0) {
    sampled.push(states50Hz[states50Hz.length - 1]!)
  }

  const stride = robot === 'v1' ? 14 : 18
  const out = new Int16Array(sampled.length * stride)

  const originX = sampled[0]!.rootPosMj[0]
  const originY = sampled[0]!.rootPosMj[1]
  // Align initial yaw to 0 rad so every clip begins facing straight +Z in the studio
  const [w0, x0, y0, z0] = sampled[0]!.rootQuatMjWxyz
  tmpQuat.set(y0, z0, x0, w0)
  tmpEuler.setFromQuaternion(tmpQuat, 'YXZ')
  const yaw0 = tmpEuler.y
  const invYawQuat = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    -yaw0,
  )
  const cosY = Math.cos(-yaw0)
  const sinY = Math.sin(-yaw0)

  let prevYaw = 0
  for (let f = 0; f < sampled.length; f++) {
    const st = sampled[f]!
    const base = f * stride

    // Horizontal displacement rotated into initial heading frame (MuJoCo +X fwd -> dx, +Y left -> dy)
    const rawDxM = st.rootPosMj[0] - originX
    const rawDyM = st.rootPosMj[1] - originY
    const relFwdMm = (rawDxM * cosY - rawDyM * sinY) * 1000
    const relLatMm = (rawDxM * sinY + rawDyM * cosY) * 1000
    const mz = st.rootPosMj[2]

    let tyMeters = 0
    if (robot === 'v2') {
      tyMeters = mz - V2_GLB_BASE_HEIGHT_M - V2_REST_ROOT_Y
    } else if (robot === 'v1') {
      tyMeters = mz - V1_REST_ROOT_Y
    } else {
      tyMeters = mz - V3_REST_ROOT_Y
    }

    const [qw, qx, qy, qz] = st.rootQuatMjWxyz
    tmpQuat.set(qy, qz, qx, qw)
    tmpQuat.premultiply(invYawQuat)
    tmpEuler.setFromQuaternion(tmpQuat, 'YXZ')

    let yawUnwrapped = tmpEuler.y
    while (yawUnwrapped - prevYaw > Math.PI) yawUnwrapped -= Math.PI * 2
    while (yawUnwrapped - prevYaw < -Math.PI) yawUnwrapped += Math.PI * 2
    prevYaw = yawUnwrapped

    out[base + 0] = clampInt16(relFwdMm / 0.2)
    out[base + 1] = clampInt16(relLatMm / 0.2)
    out[base + 2] = clampInt16((tyMeters * 1000) / 0.2)
    out[base + 3] = clampInt16(tmpEuler.z * 1000) // rx (roll around +Z)
    out[base + 4] = clampInt16(tmpEuler.x * 1000) // ry (pitch around +X)
    out[base + 5] = clampInt16(yawUnwrapped * 1000) // rz (continuous unwrapped yaw around +Y)

    if (robot === 'v1') {
      // MuJoCo V1 jointsDeg: [0:FR_Hip, 1:RR_Hip, 2:FL_Hip, 3:RL_Hip, 4:RR_Knee, 5:FR_Knee, 6:FL_Knee, 7:RL_Knee]
      // Studio V1 channels (0.1 deg): [6:FL_Hip, 7:FL_Knee, 8:FR_Hip, 9:FR_Knee, 10:RL_Hip, 11:RL_Knee, 12:RR_Hip, 13:RR_Knee]
      const j = st.jointsDeg
      const flHip = 45 - (j[2] ?? 0)
      const flKnee = j[6] ?? 0
      const frHip = 135 + (j[0] ?? 0)
      const frKnee = 180 - (j[5] ?? 0)
      const rlHip = 135 - (j[3] ?? 0)
      const rlKnee = 180 - (j[7] ?? 0)
      const rrHip = 45 + (j[1] ?? 0)
      const rrKnee = j[4] ?? 0

      out[base + 6] = clampInt16(flHip * 10)
      out[base + 7] = clampInt16(flKnee * 10)
      out[base + 8] = clampInt16(frHip * 10)
      out[base + 9] = clampInt16(frKnee * 10)
      out[base + 10] = clampInt16(rlHip * 10)
      out[base + 11] = clampInt16(rlKnee * 10)
      out[base + 12] = clampInt16(rrHip * 10)
      out[base + 13] = clampInt16(rrKnee * 10)
    } else {
      // Both V2 and V3 store 12 MuJoCo joint angles [RL(0..2), RR(3..5), FL(6..8), FR(9..11)] in 0.1 deg units
      for (let k = 0; k < 12; k++) {
        out[base + 6 + k] = clampInt16((st.jointsDeg[k] ?? 0) * 10)
      }
    }
  }

  const sampleFps = 25
  const duration = Math.round(((sampled.length - 1) / sampleFps) * 100) / 100
  const bytes = Buffer.from(out.buffer, out.byteOffset, out.byteLength)
  return {
    ...meta,
    duration,
    frames: sampled.length,
    data: bytes.toString('base64'),
  }
}

interface GaitSpec {
  id: string
  label: string
  forward: number
  lateral: number
  turn: number
  speed: number
  featured: boolean
  warmupSec: number
  recordSec: number
}

const GAIT_SPECS_V2: GaitSpec[] = [
  { id: 'walk', label: 'Neural Walk Forward', forward: 100, lateral: 0, turn: 0, speed: 100, featured: true, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'walk_fast', label: 'Neural Brisk Trot', forward: 100, lateral: 0, turn: 0, speed: 135, featured: true, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'walk_backward', label: 'Neural Walk Reverse', forward: -100, lateral: 0, turn: 0, speed: 100, featured: false, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'strafe_left', label: 'Neural Strafe Left', forward: 0, lateral: 100, turn: 0, speed: 100, featured: true, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'strafe_right', label: 'Neural Strafe Right', forward: 0, lateral: -100, turn: 0, speed: 100, featured: false, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'turn_left', label: 'Neural Turn Left', forward: 0, lateral: 0, turn: 100, speed: 100, featured: true, warmupSec: 1.0, recordSec: 5.2 },
  { id: 'turn_right', label: 'Neural Turn Right', forward: 0, lateral: 0, turn: -100, speed: 100, featured: false, warmupSec: 1.0, recordSec: 5.2 },
  { id: 'walk_arc_left', label: 'Curved Walk Left', forward: 85, lateral: 0, turn: 65, speed: 100, featured: false, warmupSec: 1.0, recordSec: 5.2 },
]

const GAIT_SPECS_V1_V3: GaitSpec[] = [
  { id: 'walk_forward', label: 'Neural Walk Forward', forward: 100, lateral: 0, turn: 0, speed: 100, featured: true, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'walk_fast', label: 'Neural Brisk Trot', forward: 100, lateral: 0, turn: 0, speed: 130, featured: true, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'walk_backward', label: 'Neural Walk Reverse', forward: -100, lateral: 0, turn: 0, speed: 100, featured: false, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'strafe_left', label: 'Neural Strafe Left', forward: 0, lateral: 100, turn: 0, speed: 100, featured: true, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'strafe_right', label: 'Neural Strafe Right', forward: 0, lateral: -100, turn: 0, speed: 100, featured: false, warmupSec: 1.2, recordSec: 4.8 },
  { id: 'turn_left', label: 'Neural Turn Left', forward: 0, lateral: 0, turn: 100, speed: 100, featured: true, warmupSec: 1.0, recordSec: 5.2 },
  { id: 'turn_right', label: 'Neural Turn Right', forward: 0, lateral: 0, turn: -100, speed: 100, featured: false, warmupSec: 1.0, recordSec: 5.2 },
  { id: 'walk_arc_left', label: 'Curved Walk Left', forward: 85, lateral: 0, turn: 65, speed: 100, featured: false, warmupSec: 1.0, recordSec: 5.2 },
]

const V2_POSE_META: Array<{
  id: string
  label: string
  category: 'poses' | 'emotes'
  featured: boolean
  loop: boolean
}> = [
  { id: 'stand', label: 'Stand (Calibrated)', category: 'poses', featured: false, loop: false },
  { id: 'sit', label: 'Sit', category: 'poses', featured: true, loop: false },
  { id: 'lay', label: 'Lay Down', category: 'poses', featured: true, loop: false },
  { id: 'crouch', label: 'Crouch', category: 'poses', featured: false, loop: false },
  { id: 'wave', label: 'Wave', category: 'emotes', featured: true, loop: true },
  { id: 'bow', label: 'Bow', category: 'emotes', featured: true, loop: true },
  { id: 'dance', label: 'Dance', category: 'emotes', featured: true, loop: true },
  { id: 'celebrate', label: 'Celebrate', category: 'emotes', featured: true, loop: true },
  { id: 'cute', label: 'Cute Tilt', category: 'emotes', featured: true, loop: true },
  { id: 'pushup', label: 'Push-Up', category: 'emotes', featured: true, loop: true },
  { id: 'stretch', label: 'Stretch', category: 'emotes', featured: true, loop: true },
  { id: 'shake', label: 'Shake', category: 'emotes', featured: false, loop: true },
  { id: 'nod', label: 'Nod', category: 'emotes', featured: false, loop: true },
  { id: 'point', label: 'Point', category: 'emotes', featured: true, loop: true },
]

const V1_V3_POSE_META: Array<{
  id: string
  label: string
  category: 'poses' | 'emotes'
  featured: boolean
  loop: boolean
  holdSec: number
  returnToStand: boolean
}> = [
  { id: 'stand', label: 'Stand (Calibrated)', category: 'poses', featured: false, loop: false, holdSec: 1.0, returnToStand: false },
  { id: 'sit', label: 'Sit', category: 'poses', featured: true, loop: false, holdSec: 2.2, returnToStand: false },
  { id: 'lay_down', label: 'Lay Down', category: 'poses', featured: true, loop: false, holdSec: 2.2, returnToStand: false },
  { id: 'crouch', label: 'Crouch', category: 'poses', featured: true, loop: false, holdSec: 2.0, returnToStand: false },
  { id: 'wave_fr', label: 'Wave Right', category: 'emotes', featured: true, loop: true, holdSec: 3.5, returnToStand: true },
  { id: 'wave_fl', label: 'Wave Left', category: 'emotes', featured: true, loop: true, holdSec: 3.5, returnToStand: true },
  { id: 'bow', label: 'Bow', category: 'emotes', featured: true, loop: true, holdSec: 2.4, returnToStand: true },
  { id: 'stretch', label: 'Stretch', category: 'emotes', featured: true, loop: true, holdSec: 2.6, returnToStand: true },
]

async function switchRobot(model: 'v1' | 'v2' | 'v3', spawnZ: number) {
  robotReadyModel = null
  sendToWorker({
    type: 'set-robot',
    robotModel: model,
    obstaclesMj: [],
    spawnMj: [0, 0, spawnZ],
    collidersMj: [],
    useDefaultFloorPlane: true,
    dynamicProps: [],
  })
  await waitUntil(() => robotReadyModel === model)
}

function resetAndSettle(spawnZ: number, settleFrames = 40) {
  sendToWorker({ type: 'reset-pose', spawnMj: [0, 0, spawnZ] })
  if (settleFrames > 0) stepFrames(settleFrames)
}

async function warmupPosePolicy(firstMotionId: string, spawnZ: number) {
  resetAndSettle(spawnZ, 25)
  sendToWorker({ type: 'neural-pose', motionId: firstMotionId })
  // Allow async lazy .bin fetch to resolve in microtask queue
  await new Promise(r => setTimeout(r, 80))
  stepFrames(10)
}

async function main() {
  await import(pathToFileURL(SIM_WORKER_PATH).href)

  const baseFileUrl = pathToFileURL(SIM_PUBLIC_DIR).href
  sendToWorker({
    type: 'init',
    baseUrl: baseFileUrl,
    obstaclesMj: [],
    spawnMj: [0, 0, 0.066],
    collidersMj: [],
    useDefaultFloorPlane: true,
    dynamicProps: [],
  })
  await waitUntil(() => readyResolved)
  console.log('Initialized 500 Hz MuJoCo + Firmware + Neural runtime.')

  // --- 1. GENERATE V2 ("Kanzagroth" Study A: microduck-v20-studya-p4 + neural-pose-v9-studya) ---
  await warmupPosePolicy('stand', 0.066)
  const v2Clips: MotionClipOut[] = []

  for (const g of GAIT_SPECS_V2) {
    resetAndSettle(0.066, 45)
    sendToWorker({
      type: 'neural-walk',
      forward: g.forward,
      lateral: g.lateral,
      turn: g.turn,
      speed: g.speed,
    })
    stepFrames(Math.round(g.warmupSec * 50))
    const recorded = stepFrames(Math.round(g.recordSec * 50))
    v2Clips.push(
      packFramesToClip('v2', recorded, {
        id: g.id,
        label: g.label,
        category: 'gaits',
        featured: g.featured,
        loop: true,
      }),
    )
  }

  for (const p of V2_POSE_META) {
    resetAndSettle(0.066, 45)
    sendToWorker({ type: 'neural-pose', motionId: p.id })
    const recorded: WorkerState[] = []
    const maxSteps = 50 * 18 // 18s ceiling
    for (let s = 0; s < maxSteps; s++) {
      const [st] = stepFrames(1)
      if (st) recorded.push(st)
      if (s > 10 && st?.neural?.activeRole === 'idle') {
        recorded.push(...stepFrames(18)) // 0.36s calm settle hold
        break
      }
    }
    v2Clips.push(
      packFramesToClip('v2', recorded, {
        id: p.id,
        label: p.label,
        category: p.category,
        featured: p.featured,
        loop: p.loop,
      }),
    )
  }

  const v2Payload = {
    robot: 'v2',
    version: 3,
    policyGait: 'microduck-v20-studya-p4',
    policyPose: 'neural-pose-v9-studya',
    sampleFps: 25,
    stride: 18,
    clips: v2Clips,
  }
  const v2Path = path.join(OUT_MODELS_DIR, 'ainekio-v2-motions.json')
  fs.writeFileSync(v2Path, JSON.stringify(v2Payload))
  console.log(
    `Wrote ${v2Path} (${v2Clips.length} clips, ${(fs.statSync(v2Path).size / 1024).toFixed(1)} KB)`,
  )

  // --- 2. GENERATE V1 (8-Servo Clock-Spring: v1-microduck-p4 + neural_pose_v1) ---
  await switchRobot('v1', 0.058)
  await warmupPosePolicy('stand', 0.058)
  const v1Clips: MotionClipOut[] = []

  for (const g of GAIT_SPECS_V1_V3) {
    resetAndSettle(0.058, 40)
    sendToWorker({
      type: 'neural-walk',
      forward: g.forward,
      lateral: g.lateral,
      turn: g.turn,
      speed: g.speed,
    })
    stepFrames(Math.round(g.warmupSec * 50))
    const recorded = stepFrames(Math.round(g.recordSec * 50))
    v1Clips.push(
      packFramesToClip('v1', recorded, {
        id: g.id,
        label: g.label,
        category: 'gaits',
        featured: g.featured,
        loop: true,
      }),
    )
  }

  for (const p of V1_V3_POSE_META) {
    resetAndSettle(0.058, 40)
    sendToWorker({ type: 'neural-pose', motionId: p.id })
    const recorded = stepFrames(Math.round(p.holdSec * 50))
    if (p.returnToStand) {
      sendToWorker({ type: 'neural-pose', motionId: 'stand' })
      recorded.push(...stepFrames(60)) // 1.2s smooth neural recovery to stand
    }
    v1Clips.push(
      packFramesToClip('v1', recorded, {
        id: p.id,
        label: p.label,
        category: p.category,
        featured: p.featured,
        loop: p.loop,
      }),
    )
  }

  const v1Payload = {
    robot: 'v1',
    version: 3,
    policyGait: 'v1-microduck-p4',
    policyPose: 'neural_pose_v1',
    sampleFps: 25,
    stride: 14,
    clips: v1Clips,
  }
  const v1Path = path.join(OUT_MODELS_DIR, 'ainekio-v1-motions.json')
  fs.writeFileSync(v1Path, JSON.stringify(v1Payload))
  console.log(
    `Wrote ${v1Path} (${v1Clips.length} clips, ${(fs.statSync(v1Path).size / 1024).toFixed(1)} KB)`,
  )

  // --- 3. GENERATE V3 ("Killdozer" Option A-1 + Crawler Ankles: v3-microduck-p4 + neural_pose_v3) ---
  await switchRobot('v3', 0.182)
  await warmupPosePolicy('stand', 0.182)
  const v3Clips: MotionClipOut[] = []

  for (const g of GAIT_SPECS_V1_V3) {
    resetAndSettle(0.182, 45)
    sendToWorker({
      type: 'neural-walk',
      forward: g.forward,
      lateral: g.lateral,
      turn: g.turn,
      speed: g.speed,
    })
    stepFrames(Math.round(g.warmupSec * 50))
    const recorded = stepFrames(Math.round(g.recordSec * 50))
    v3Clips.push(
      packFramesToClip('v3', recorded, {
        id: g.id,
        label: g.label,
        category: 'gaits',
        featured: g.featured,
        loop: true,
      }),
    )
  }

  for (const p of V1_V3_POSE_META) {
    resetAndSettle(0.182, 45)
    sendToWorker({ type: 'neural-pose', motionId: p.id })
    const recorded = stepFrames(Math.round(p.holdSec * 50))
    if (p.returnToStand) {
      sendToWorker({ type: 'neural-pose', motionId: 'stand' })
      recorded.push(...stepFrames(65)) // 1.3s smooth neural recovery to stand
    }
    v3Clips.push(
      packFramesToClip('v3', recorded, {
        id: p.id,
        label: p.label,
        category: p.category,
        featured: p.featured,
        loop: p.loop,
      }),
    )
  }

  const v3Payload = {
    robot: 'v3',
    version: 3,
    policyGait: 'v3-microduck-p4',
    policyPose: 'neural_pose_v3',
    sampleFps: 25,
    stride: 18,
    clips: v3Clips,
  }
  const v3Path = path.join(OUT_MODELS_DIR, 'ainekio-v3-motions.json')
  fs.writeFileSync(v3Path, JSON.stringify(v3Payload))
  console.log(
    `Wrote ${v3Path} (${v3Clips.length} clips, ${(fs.statSync(v3Path).size / 1024).toFixed(1)} KB)`,
  )

  process.exit(0)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
