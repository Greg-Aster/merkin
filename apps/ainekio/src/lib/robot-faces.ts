import type * as THREEType from 'three'

export type RobotDisplayModelId = 'v1' | 'v2' | 'v3'

type EyeShape =
  | 'DOT'
  | 'CHEER'
  | 'SAD'
  | 'SLANT'
  | 'RING'
  | 'FLAT'
  | 'HEART'
  | 'STAR'
  | 'CHEVRON'
  | 'CROSS'
  | 'SPIRAL'

type AnimKind =
  | 'STILL'
  | 'BREATHE'
  | 'BLINK'
  | 'BOB'
  | 'SPEAK'
  | 'PULSE'
  | 'TILT'
  | 'LOOK'
  | 'SWAY'
  | 'WINK'
  | 'THINK'
  | 'INQUIRE'
  | 'ATTEND'

type AccentKind =
  | 'NONE'
  | 'SMILE'
  | 'TEAR'
  | 'FROWN'
  | 'OOH'
  | 'SLEEP'
  | 'QUESTION'
  | 'ELLIPSIS'
  | 'FLAT_MOUTH'
  | 'SPEED'
  | 'BUBBLES'
  | 'NOTES'
  | 'BLUSH'
  | 'SWEAT'
  | 'ZIGZAG'

type FaceColorKey =
  | 'CYAN'
  | 'BLUE'
  | 'RED'
  | 'GOLD'
  | 'INDIGO'
  | 'PINK'
  | 'VIOLET'
  | 'TEAL'

interface FaceRecipe {
  readonly name: string
  readonly left: EyeShape
  readonly right: EyeShape
  readonly color: FaceColorKey
  readonly anim: AnimKind
  readonly accent: AccentKind
  readonly gazeX: number
  readonly gazeY: number
  readonly periodMs: number
}

const FACE_COLORS: Record<FaceColorKey, [number, number, number]> = {
  CYAN: [0x20, 0xcf, 0xff],
  BLUE: [0x46, 0x9a, 0xff],
  RED: [0xff, 0x47, 0x5d],
  GOLD: [0xff, 0xcd, 0x48],
  INDIGO: [0x82, 0x86, 0xff],
  PINK: [0xff, 0x70, 0xbf],
  VIOLET: [0xc8, 0x8b, 0xff],
  TEAL: [0x33, 0xef, 0xcb],
}

// Authoritative expression catalog matching Slave/software/faces/faces.def
const FACE_RECIPES: readonly FaceRecipe[] = [
  {
    name: 'default',
    left: 'DOT',
    right: 'DOT',
    color: 'CYAN',
    anim: 'BREATHE',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 5200,
  },
  {
    name: 'idle_blink',
    left: 'DOT',
    right: 'DOT',
    color: 'CYAN',
    anim: 'BLINK',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 450,
  },
  {
    name: 'happy',
    left: 'CHEER',
    right: 'CHEER',
    color: 'CYAN',
    anim: 'BOB',
    accent: 'SMILE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1800,
  },
  {
    name: 'talk_happy',
    left: 'CHEER',
    right: 'CHEER',
    color: 'CYAN',
    anim: 'SPEAK',
    accent: 'SMILE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 900,
  },
  {
    name: 'sad',
    left: 'SAD',
    right: 'SAD',
    color: 'BLUE',
    anim: 'BREATHE',
    accent: 'TEAR',
    gazeX: 0,
    gazeY: 5,
    periodMs: 4200,
  },
  {
    name: 'angry',
    left: 'SLANT',
    right: 'SLANT',
    color: 'RED',
    anim: 'PULSE',
    accent: 'FROWN',
    gazeX: 0,
    gazeY: -2,
    periodMs: 1600,
  },
  {
    name: 'surprised',
    left: 'RING',
    right: 'RING',
    color: 'GOLD',
    anim: 'PULSE',
    accent: 'OOH',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1600,
  },
  {
    name: 'sleepy',
    left: 'FLAT',
    right: 'FLAT',
    color: 'INDIGO',
    anim: 'BREATHE',
    accent: 'SLEEP',
    gazeX: 0,
    gazeY: 8,
    periodMs: 4500,
  },
  {
    name: 'love',
    left: 'HEART',
    right: 'HEART',
    color: 'PINK',
    anim: 'PULSE',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1500,
  },
  {
    name: 'excited',
    left: 'STAR',
    right: 'STAR',
    color: 'GOLD',
    anim: 'BOB',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 900,
  },
  {
    name: 'confused',
    left: 'DOT',
    right: 'FLAT',
    color: 'VIOLET',
    anim: 'INQUIRE',
    accent: 'QUESTION',
    gazeX: 0,
    gazeY: 0,
    periodMs: 4200,
  },
  {
    name: 'thinking',
    left: 'FLAT',
    right: 'DOT',
    color: 'CYAN',
    anim: 'THINK',
    accent: 'ELLIPSIS',
    gazeX: 6,
    gazeY: -6,
    periodMs: 7200,
  },
  {
    name: 'bored',
    left: 'FLAT',
    right: 'FLAT',
    color: 'BLUE',
    anim: 'LOOK',
    accent: 'FLAT_MOUTH',
    gazeX: 0,
    gazeY: 1,
    periodMs: 4200,
  },
  {
    name: 'listening',
    left: 'RING',
    right: 'DOT',
    color: 'CYAN',
    anim: 'ATTEND',
    accent: 'ELLIPSIS',
    gazeX: 0,
    gazeY: -2,
    periodMs: 2400,
  },
  {
    name: 'walk',
    left: 'DOT',
    right: 'DOT',
    color: 'CYAN',
    anim: 'BOB',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1100,
  },
  {
    name: 'walk_slow',
    left: 'DOT',
    right: 'DOT',
    color: 'CYAN',
    anim: 'BOB',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 4,
    periodMs: 2100,
  },
  {
    name: 'run',
    left: 'CHEVRON',
    right: 'CHEVRON',
    color: 'CYAN',
    anim: 'BOB',
    accent: 'SPEED',
    gazeX: 0,
    gazeY: -3,
    periodMs: 620,
  },
  {
    name: 'crawl',
    left: 'FLAT',
    right: 'FLAT',
    color: 'TEAL',
    anim: 'LOOK',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 7,
    periodMs: 2400,
  },
  {
    name: 'crab',
    left: 'DOT',
    right: 'CHEVRON',
    color: 'TEAL',
    anim: 'SWAY',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1400,
  },
  {
    name: 'rest',
    left: 'FLAT',
    right: 'FLAT',
    color: 'INDIGO',
    anim: 'BREATHE',
    accent: 'SLEEP',
    gazeX: 0,
    gazeY: 9,
    periodMs: 5200,
  },
  {
    name: 'lay_down',
    left: 'FLAT',
    right: 'FLAT',
    color: 'INDIGO',
    anim: 'BREATHE',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 10,
    periodMs: 4400,
  },
  {
    name: 'crouch',
    left: 'DOT',
    right: 'DOT',
    color: 'TEAL',
    anim: 'BREATHE',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 12,
    periodMs: 2800,
  },
  {
    name: 'sit',
    left: 'FLAT',
    right: 'DOT',
    color: 'CYAN',
    anim: 'LOOK',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 4,
    periodMs: 3800,
  },
  {
    name: 'swim',
    left: 'CHEER',
    right: 'CHEER',
    color: 'TEAL',
    anim: 'SWAY',
    accent: 'BUBBLES',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1700,
  },
  {
    name: 'dance',
    left: 'STAR',
    right: 'CHEER',
    color: 'PINK',
    anim: 'SWAY',
    accent: 'NOTES',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1200,
  },
  {
    name: 'wave',
    left: 'CHEER',
    right: 'DOT',
    color: 'CYAN',
    anim: 'WINK',
    accent: 'SMILE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1800,
  },
  {
    name: 'point',
    left: 'DOT',
    right: 'CHEVRON',
    color: 'CYAN',
    anim: 'LOOK',
    accent: 'NONE',
    gazeX: 9,
    gazeY: -5,
    periodMs: 2400,
  },
  {
    name: 'cute',
    left: 'CHEER',
    right: 'CHEER',
    color: 'PINK',
    anim: 'TILT',
    accent: 'BLUSH',
    gazeX: 0,
    gazeY: 1,
    periodMs: 2400,
  },
  {
    name: 'pushup',
    left: 'CHEVRON',
    right: 'CHEVRON',
    color: 'TEAL',
    anim: 'BOB',
    accent: 'SWEAT',
    gazeX: 0,
    gazeY: 2,
    periodMs: 1700,
  },
  {
    name: 'freaky',
    left: 'SPIRAL',
    right: 'CROSS',
    color: 'VIOLET',
    anim: 'TILT',
    accent: 'ZIGZAG',
    gazeX: 0,
    gazeY: 0,
    periodMs: 800,
  },
  {
    name: 'bow',
    left: 'CHEER',
    right: 'CHEER',
    color: 'CYAN',
    anim: 'BREATHE',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 8,
    periodMs: 3200,
  },
  {
    name: 'worm',
    left: 'CHEVRON',
    right: 'CHEER',
    color: 'TEAL',
    anim: 'SWAY',
    accent: 'ZIGZAG',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1400,
  },
  {
    name: 'shake',
    left: 'CROSS',
    right: 'CROSS',
    color: 'GOLD',
    anim: 'SWAY',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 750,
  },
  {
    name: 'shrug',
    left: 'FLAT',
    right: 'DOT',
    color: 'VIOLET',
    anim: 'TILT',
    accent: 'FLAT_MOUTH',
    gazeX: 0,
    gazeY: 0,
    periodMs: 2000,
  },
  {
    name: 'nod',
    left: 'CHEER',
    right: 'CHEER',
    color: 'CYAN',
    anim: 'BOB',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 3,
    periodMs: 1500,
  },
  {
    name: 'celebrate',
    left: 'STAR',
    right: 'STAR',
    color: 'GOLD',
    anim: 'BOB',
    accent: 'NONE',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1000,
  },
  {
    name: 'stretch',
    left: 'CHEVRON',
    right: 'CHEVRON',
    color: 'TEAL',
    anim: 'BREATHE',
    accent: 'OOH',
    gazeX: 0,
    gazeY: -4,
    periodMs: 3200,
  },
  {
    name: 'macarena',
    left: 'CHEER',
    right: 'STAR',
    color: 'VIOLET',
    anim: 'SWAY',
    accent: 'NOTES',
    gazeX: 0,
    gazeY: 0,
    periodMs: 1100,
  },
  {
    name: 'salsa',
    left: 'STAR',
    right: 'CHEER',
    color: 'GOLD',
    anim: 'SWAY',
    accent: 'NOTES',
    gazeX: 0,
    gazeY: 0,
    periodMs: 900,
  },
  {
    name: 'curious',
    left: 'RING',
    right: 'DOT',
    color: 'CYAN',
    anim: 'INQUIRE',
    accent: 'QUESTION',
    gazeX: 3,
    gazeY: -3,
    periodMs: 4800,
  },
  {
    name: 'turn_left_90',
    left: 'DOT',
    right: 'CHEVRON',
    color: 'CYAN',
    anim: 'LOOK',
    accent: 'NONE',
    gazeX: -15,
    gazeY: 0,
    periodMs: 2200,
  },
  {
    name: 'turn_right_90',
    left: 'CHEVRON',
    right: 'DOT',
    color: 'CYAN',
    anim: 'LOOK',
    accent: 'NONE',
    gazeX: 15,
    gazeY: 0,
    periodMs: 2200,
  },
  {
    name: 'upright',
    left: 'STAR',
    right: 'RING',
    color: 'GOLD',
    anim: 'BREATHE',
    accent: 'NONE',
    gazeX: 0,
    gazeY: -9,
    periodMs: 2000,
  },
]

export interface FaceRecipeMeta {
  readonly name: string
  readonly left: EyeShape
  readonly right: EyeShape
  readonly color: FaceColorKey
  readonly anim: AnimKind
  readonly accent: AccentKind
  readonly periodMs: number
}

export const ROBOT_FACE_CATALOG: readonly FaceRecipeMeta[] = FACE_RECIPES.map(
  ({ name, left, right, color, anim, accent, periodMs }) => ({
    name,
    left,
    right,
    color,
    anim,
    accent,
    periodMs,
  }),
)

const FACE_BY_NAME = new Map<string, FaceRecipe>(
  FACE_RECIPES.map(f => [f.name, f]),
)

const AMBIENT_FACE_POOL: readonly string[] = [
  'default',
  'happy',
  'curious',
  'thinking',
  'wave',
  'love',
  'excited',
  'surprised',
  'cute',
  'listening',
  'confused',
  'sleepy',
  'dance',
  'angry',
  'bored',
  'shrug',
  'freaky',
  'celebrate',
  'talk_happy',
]

const MOTION_TO_FACE_ALIAS: Record<string, string> = {
  walk_forward: 'walk',
  walk_fast: 'run',
  walk_arc_left: 'walk',
  walk_backward: 'walk_slow',
  strafe_left: 'crab',
  strafe_right: 'crab',
  crawl_forward: 'crawl',
  crab_right: 'crab',
  turn_left: 'turn_left_90',
  turn_right: 'turn_right_90',
  lay: 'lay_down',
  wave_fr: 'wave',
  wave_fl: 'wave',
  sad_motion: 'sad',
  surprised_motion: 'surprised',
  stand: 'default',
  idle: 'default',
  neutral: 'default',
}

export function resolveMotionFaceName(clipId: string): string | null {
  if (!clipId) return null
  if (FACE_BY_NAME.has(clipId)) return clipId
  const mapped = MOTION_TO_FACE_ALIAS[clipId]
  if (mapped && FACE_BY_NAME.has(mapped)) return mapped
  return null
}

const LCD_W = 320
const LCD_H = 170
const ILI_W = 320
const ILI_H = 240
const ILI_Y_OFF = 35 // (240 - 170) / 2 matching display_ili9341.c
const OLED_W = 128
const OLED_H = 64
const OLED_SCALE_OUT = 2 // 256x128 texture for crisp 128x64 OLED subpixel matrix

const SCALE_X = 1.5
const SCALE_Y = 1.0
const OFFSET_Y = 10

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const ease = (t: number) => {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}
const smoothstep = (a: number, b: number, x: number) => ease((x - a) / (b - a))
const blinkCurve = (t: number, start: number, end: number) =>
  t <= start || t >= end
    ? 1
    : ease(Math.abs((2 * (t - start)) / (end - start) - 1))

// Precompute the two swept concept side-light ribbon polygons from tools/bake_lights.py
function buildRibbonPolygon(
  pts: Array<[number, number]>,
  startW: number,
  endW: number,
): Array<[number, number]> {
  const p = pts.map(
    ([x, y]) => [x - 5, 85 + (y - 80) * SCALE_Y] as [number, number],
  )
  const left: Array<[number, number]> = []
  const right: Array<[number, number]> = []
  for (let i = 0; i <= 32; i++) {
    const t = i / 32
    const u = 1 - t
    const x =
      u * u * u * p[0][0] +
      3 * u * u * t * p[1][0] +
      3 * u * t * t * p[2][0] +
      t * t * t * p[3][0]
    const y =
      u * u * u * p[0][1] +
      3 * u * u * t * p[1][1] +
      3 * u * t * t * p[2][1] +
      t * t * t * p[3][1]
    const dx =
      3 * u * u * (p[1][0] - p[0][0]) +
      6 * u * t * (p[2][0] - p[1][0]) +
      3 * t * t * (p[3][0] - p[2][0])
    const dy =
      3 * u * u * (p[1][1] - p[0][1]) +
      6 * u * t * (p[2][1] - p[1][1]) +
      3 * t * t * (p[3][1] - p[2][1])
    const r = (startW + (endW - startW) * t) * 0.5
    const len = Math.max(1e-6, Math.hypot(dx, dy))
    const nx = (-dy / len) * r
    const ny = (dx / len) * r
    left.push([x + nx, y + ny])
    right.push([x - nx, y - ny])
  }
  return left.concat(right.reverse())
}

const MAIN_RIBBON_POLY = buildRibbonPolygon(
  [
    [47, 48],
    [34, 75],
    [38, 99],
    [64, 115],
  ],
  10.2,
  9.0,
)
const OUTER_RIBBON_POLY = buildRibbonPolygon(
  [
    [33, 44],
    [27, 54],
    [27, 65],
    [30, 73],
  ],
  3.84,
  2.16,
)

function thoughtGesture(t: number): {
  dx: number
  dy: number
  tilt: number
  rightOpen: number
} {
  const keys: ReadonlyArray<[number, number, number, number, number]> = [
    [0, 0, 0, 0, 1],
    [0.12, 6, -5, -2, 1],
    [0.28, 6, -5, -2, 1],
    [0.42, -12, -2, 3, 1],
    [0.53, -12, -2, 3, 1],
    [0.61, -9, 0, 4, 0.4],
    [0.68, -9, 0, 4, 0.4],
    [0.78, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
  ]
  for (let i = 1; i < keys.length; i++) {
    if (t > keys[i][0]) continue
    const a = keys[i - 1]
    const b = keys[i]
    const u = ease((t - a[0]) / (b[0] - a[0]))
    return {
      dx: a[1] + (b[1] - a[1]) * u,
      dy: a[2] + (b[2] - a[2]) * u,
      tilt: a[3] + (b[3] - a[3]) * u,
      rightOpen: a[4] + (b[4] - a[4]) * u,
    }
  }
  return { dx: 0, dy: 0, tilt: 0, rightOpen: 1 }
}

function mapWideX(x: number): number {
  return LCD_W * 0.5 + (x - LCD_W * 0.5) * SCALE_X
}

function mapWideY(y: number): number {
  return LCD_H * 0.5 + (y - LCD_H * 0.5) * SCALE_Y + OFFSET_Y
}

function rgbaStr(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp01(alpha).toFixed(3)})`
}

function coreRgbStr(rgb: [number, number, number], light: number): string {
  const r = Math.min(255, Math.round((rgb[0] * 0.22 + 242) * light))
  const g = Math.min(255, Math.round((rgb[1] * 0.22 + 246) * light))
  const b = Math.min(255, Math.round((rgb[2] * 0.22 + 250) * light))
  return `rgb(${r},${g},${b})`
}

function drawGlowingPath(
  ctx: CanvasRenderingContext2D,
  rgb: [number, number, number],
  light: number,
  haloWidth: number,
  strokeWidthPx: number,
  tracePath: () => void,
) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Outer soft colored neon halo + saturated color body
  ctx.shadowColor = rgbaStr(rgb, 0.85 * light)
  ctx.shadowBlur = haloWidth * 1.15
  ctx.strokeStyle = rgbaStr(rgb, 0.96 * light)
  ctx.lineWidth = strokeWidthPx
  ctx.beginPath()
  tracePath()
  ctx.stroke()

  // Crisp luminous white-tinted core matching face.c shade()
  ctx.shadowBlur = 0
  ctx.strokeStyle = coreRgbStr(rgb, light)
  ctx.lineWidth = Math.max(1.2, strokeWidthPx * 0.52)
  ctx.beginPath()
  tracePath()
  ctx.stroke()
  ctx.restore()
}

function drawSideRibbon(
  ctx: CanvasRenderingContext2D,
  rgb: [number, number, number],
  light: number,
  haloWidth: number,
  dx: number,
  dy: number,
  mirror: boolean,
) {
  const shiftX = mirror ? -dx : dx
  const shiftY = dy + OFFSET_Y
  for (const poly of [MAIN_RIBBON_POLY, OUTER_RIBBON_POLY]) {
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i < poly.length; i++) {
      const px = mirror ? LCD_W - poly[i][0] + shiftX : poly[i][0] + shiftX
      const py = poly[i][1] + shiftY
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.shadowColor = rgbaStr(rgb, 0.85 * light)
    ctx.shadowBlur = haloWidth * 1.1
    ctx.fillStyle = rgbaStr(rgb, 0.94 * light)
    ctx.fill()

    ctx.shadowBlur = 0
    ctx.fillStyle = coreRgbStr(rgb, light)
    ctx.fill()
    ctx.restore()
  }
}

function renderDualEyeLcd(
  ctx: CanvasRenderingContext2D,
  f: FaceRecipe,
  elapsedMs: number,
) {
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#03060b'
  ctx.fillRect(0, 0, LCD_W, LCD_H)
  ctx.globalCompositeOperation = 'lighter'

  const t = (elapsedMs % f.periodMs) / f.periodMs
  const tau = Math.PI * 2
  const wave = Math.sin(tau * t)
  const haloCycles = f.anim === 'THINK' ? 2 : 1
  const haloPhase = tau * t * haloCycles
  const pulseL = f.anim === 'STILL' ? 0.35 : 0.5 + 0.5 * Math.cos(haloPhase)
  const pulseR =
    f.anim === 'THINK'
      ? 0.5 + 0.5 * Math.cos(haloPhase - Math.PI * 0.5)
      : pulseL
  const haloWLeft = 12 + 4 * pulseL
  const haloWRight = 12 + 4 * pulseR

  let gx = f.gazeX
  let gy = f.gazeY
  let tilt = 0
  let open = 1
  let rightOpen = 1
  let light = 1

  if (f.anim === 'BOB') gy += 3 * wave
  if (f.anim === 'SWAY') gx += 7 * wave
  if (f.anim === 'LOOK') gx += 4 * wave
  if (f.anim === 'TILT') tilt = 5 * wave
  if (f.anim === 'BREATHE' || f.anim === 'PULSE') {
    light = 0.92 + 0.08 * Math.cos(tau * t)
  }
  if (f.anim === 'BLINK') {
    open = Math.abs(2 * t - 1)
  } else if (f.anim === 'BREATHE' && t > 0.89 && t < 0.96) {
    open = Math.abs((t - 0.925) / 0.035)
  }
  rightOpen = open
  if (f.anim === 'WINK' && t > 0.3 && t < 0.6) {
    rightOpen = Math.abs((t - 0.45) / 0.15)
  }
  if (f.anim === 'THINK') {
    const th = thoughtGesture(t)
    gx += th.dx
    gy += th.dy
    tilt = th.tilt
    open = blinkCurve(t, 0.84, 0.89)
    rightOpen = open * th.rightOpen
    light = 0.94 + 0.06 * Math.cos(4 * Math.PI * t)
  } else if (f.anim === 'INQUIRE') {
    const lean =
      t < 0.22
        ? ease(t / 0.22)
        : t < 0.5
          ? 1
          : t < 0.76
            ? 1 - ease((t - 0.5) / 0.26)
            : 0
    gx += 5 * lean
    gy -= 2 * lean
    tilt = 5 * lean
    const bl = blinkCurve(t, 0.84, 0.9)
    open = (1 + 0.12 * lean) * bl
    rightOpen = bl
  } else if (f.anim === 'ATTEND') {
    gy -= 1.5 * (1 - Math.cos(tau * t))
    open = 1 + 0.08 * wave
    rightOpen = 1
    light = 0.88 + 0.12 * Math.cos(tau * t)
  }

  const rgb = FACE_COLORS[f.color]
  const sideGazeX = gx * 0.3125
  const sideGazeY = gy * 0.25 * SCALE_Y
  drawSideRibbon(ctx, rgb, light, haloWLeft, sideGazeX, sideGazeY, false)
  drawSideRibbon(ctx, rgb, light, haloWRight, sideGazeX, sideGazeY, true)

  const lineW = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    w: number,
    colRgb: [number, number, number],
    hw: number,
    lt: number,
  ) => {
    const sx0 = mapWideX(ax)
    const sy0 = mapWideY(ay)
    const sx1 = mapWideX(bx)
    const sy1 = mapWideY(by)
    drawGlowingPath(ctx, colRgb, lt, hw, w * SCALE_X, () => {
      ctx.moveTo(sx0, sy0)
      ctx.lineTo(sx1 + 0.01, sy1)
    })
  }

  const dotW = (
    x: number,
    y: number,
    r: number,
    colRgb: [number, number, number],
    hw: number,
    lt: number,
  ) => lineW(x, y, x, y, 2 * r, colRgb, hw, lt)

  const arcW = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    a0: number,
    a1: number,
    w: number,
    colRgb: [number, number, number],
    hw: number,
    lt: number,
  ) => {
    drawGlowingPath(ctx, colRgb, lt, hw, w * SCALE_X, () => {
      const steps = 22
      for (let i = 0; i <= steps; i++) {
        const a = a0 + ((a1 - a0) * i) / steps
        const px = mapWideX(cx + rx * Math.cos(a))
        const py = mapWideY(cy + ry * Math.sin(a))
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
    })
  }

  const drawEye = (
    type: EyeShape,
    x: number,
    y: number,
    side: number,
    op: number,
    hw: number,
  ) => {
    if (op < 0.15) {
      lineW(x - 9, y, x + 9, y, 3, rgb, hw, light)
      return
    }
    switch (type) {
      case 'DOT':
        dotW(x, y, 5.2 * op, rgb, hw, light)
        break
      case 'FLAT':
        lineW(x - 12, y, x + 12, y, 4, rgb, hw, light)
        break
      case 'CHEER':
        arcW(x, y + 6, 15, 15 * op, Math.PI, tau, 4, rgb, hw, light)
        break
      case 'SAD':
        arcW(
          x,
          y + 14,
          16,
          16 * op,
          Math.PI * 1.12,
          Math.PI * 1.88,
          3.8,
          rgb,
          hw,
          light,
        )
        dotW(x, y + 5, 3, rgb, hw, light)
        break
      case 'SLANT':
        lineW(x - 15, y - 7 * side, x + 15, y + 7 * side, 5, rgb, hw, light)
        lineW(x - 10, y + 8, x + 10, y + 8, 3, rgb, hw, light)
        break
      case 'RING':
        arcW(x, y, 12, 16 * op, 0, tau, 3.8, rgb, hw, light)
        break
      case 'CHEVRON':
        drawGlowingPath(ctx, rgb, light, hw, 4 * SCALE_X, () => {
          ctx.moveTo(mapWideX(x - 12 * side), mapWideY(y - 12 * op))
          ctx.lineTo(mapWideX(x + 5 * side), mapWideY(y))
          ctx.lineTo(mapWideX(x - 12 * side), mapWideY(y + 12 * op))
        })
        break
      case 'CROSS':
        lineW(x - 10, y - 11 * op, x + 10, y + 11 * op, 4, rgb, hw, light)
        lineW(x + 10, y - 11 * op, x - 10, y + 11 * op, 4, rgb, hw, light)
        break
      case 'HEART':
        drawGlowingPath(ctx, rgb, light, hw, 4 * SCALE_X, () => {
          for (let i = 0; i <= 48; i++) {
            const a = (tau * i) / 48
            const st = Math.sin(a)
            const nx = mapWideX(x + 15 * st * st * st)
            const ny = mapWideY(
              y -
                (13 * Math.cos(a) -
                  5 * Math.cos(2 * a) -
                  2 * Math.cos(3 * a) -
                  Math.cos(4 * a)) *
                  op,
            )
            if (i === 0) ctx.moveTo(nx, ny)
            else ctx.lineTo(nx, ny)
          }
        })
        break
      case 'STAR':
        drawGlowingPath(ctx, rgb, light, hw, 3.5 * SCALE_X, () => {
          for (let i = 0; i <= 10; i++) {
            const a = -Math.PI * 0.5 + (Math.PI * i) / 5
            const r = i % 2 ? 7 : 18
            const nx = mapWideX(x + r * Math.cos(a))
            const ny = mapWideY(y + r * Math.sin(a) * op)
            if (i === 0) ctx.moveTo(nx, ny)
            else ctx.lineTo(nx, ny)
          }
        })
        break
      case 'SPIRAL':
        drawGlowingPath(ctx, rgb, light, hw, 3 * SCALE_X, () => {
          for (let i = 0; i <= 48; i++) {
            const a = (i * Math.PI) / 12
            const r = i * 0.3
            const nx = mapWideX(x + r * Math.cos(a))
            const ny = mapWideY(y + r * Math.sin(a) * op)
            if (i === 0) ctx.moveTo(nx, ny)
            else ctx.lineTo(nx, ny)
          }
        })
        break
    }
  }

  drawEye(f.left, 108 + gx, 83 + gy - tilt, 1, open, haloWLeft)
  drawEye(f.right, 212 + gx, 83 + gy + tilt, -1, rightOpen, haloWRight)

  const accRgb = FACE_COLORS[f.color === 'CYAN' ? 'TEAL' : f.color]
  const accHw = haloWLeft * 0.75
  switch (f.accent) {
    case 'NONE':
      break
    case 'SMILE':
      arcW(160, 111, 16, 10, 0.15, Math.PI - 0.15, 2.5, accRgb, accHw, light)
      break
    case 'FROWN':
      arcW(160, 126, 14, 8, Math.PI, tau, 2.5, accRgb, accHw, light)
      break
    case 'FLAT_MOUTH':
      lineW(150, 120, 170, 120, 2.5, accRgb, accHw, light)
      break
    case 'OOH':
      arcW(160, 120, 6, 9, 0, tau, 2.5, accRgb, accHw, light)
      break
    case 'TEAR':
      dotW(229, 103 + 15 * t, 3.5, FACE_COLORS.CYAN, accHw, light)
      lineW(
        229,
        99 + 15 * t,
        229,
        103 + 15 * t,
        3,
        FACE_COLORS.CYAN,
        accHw,
        light,
      )
      break
    case 'SWEAT':
      dotW(240, 53 + 8 * t, 3, FACE_COLORS.BLUE, accHw, light)
      break
    case 'SLEEP': {
      const y1 = 114 - 3 * wave
      lineW(155, y1, 166, y1, 2, accRgb, accHw, light)
      lineW(166, y1, 155, y1 + 10, 2, accRgb, accHw, light)
      lineW(155, y1 + 10, 166, y1 + 10, 2, accRgb, accHw, light)
      const l2 = 0.45 + 0.25 * (1 - Math.cos(tau * t))
      const y2 = 102 - 3 * Math.sin(tau * t + Math.PI * 0.5)
      lineW(178, y2, 184, y2, 1.5, accRgb, accHw, l2)
      lineW(184, y2, 178, y2 + 6, 1.5, accRgb, accHw, l2)
      lineW(178, y2 + 6, 184, y2 + 6, 1.5, accRgb, accHw, l2)
      break
    }
    case 'QUESTION': {
      const qy = f.anim === 'INQUIRE' ? -2 * wave : 0
      arcW(161, 49 + qy, 7, 6, Math.PI, tau + 0.7, 2.5, accRgb, accHw, light)
      lineW(166, 53 + qy, 160, 59 + qy, 2.5, accRgb, accHw, light)
      dotW(160, 68 + qy, 1.6, accRgb, accHw, light)
      break
    }
    case 'ELLIPSIS': {
      const cycles = f.anim === 'THINK' ? 4 : f.anim === 'ATTEND' ? 2 : 1
      for (let i = 0; i < 3; i++) {
        const p = 0.5 + 0.5 * Math.cos(tau * (t * cycles - i / 3))
        dotW(
          146 + i * 14,
          122 - 2 * p,
          2 + 1.2 * p,
          accRgb,
          accHw,
          0.3 + 0.7 * p,
        )
      }
      break
    }
    case 'SPEED':
      for (let i = 0; i < 2; i++) {
        lineW(
          97,
          58 + i * 6,
          110 + 4 * wave,
          58 + i * 6,
          2,
          accRgb,
          accHw,
          light,
        )
        lineW(
          210 - 4 * wave,
          58 + i * 6,
          223,
          58 + i * 6,
          2,
          accRgb,
          accHw,
          light,
        )
      }
      break
    case 'BUBBLES':
      for (let i = 0; i < 3; i++) {
        arcW(
          151 + i * 12,
          123 - ((t + i * 0.3) % 1) * 30,
          3 + i,
          3 + i,
          0,
          tau,
          1.5,
          accRgb,
          accHw,
          light,
        )
      }
      break
    case 'NOTES': {
      const ny = 2 * wave
      const nx = 2 * Math.cos(tau * t)
      dotW(153 + nx, 126 + ny, 3, accRgb, accHw, light)
      lineW(156 + nx, 126 + ny, 156 + nx, 110 + ny, 2, accRgb, accHw, light)
      lineW(156 + nx, 110 + ny, 171 + nx, 106 + ny, 2, accRgb, accHw, light)
      lineW(171 + nx, 106 + ny, 171 + nx, 122 + ny, 2, accRgb, accHw, light)
      dotW(168 + nx, 122 + ny, 3, accRgb, accHw, light)
      break
    }
    case 'BLUSH':
      for (let i = 0; i < 3; i++) {
        lineW(
          91 + i * 6,
          111,
          88 + i * 6,
          118,
          2,
          FACE_COLORS.PINK,
          accHw,
          light,
        )
        lineW(
          219 + i * 6,
          111,
          216 + i * 6,
          118,
          2,
          FACE_COLORS.PINK,
          accHw,
          light,
        )
      }
      break
    case 'ZIGZAG':
      for (let i = 0; i < 4; i++) {
        lineW(
          143 + i * 9,
          121 + (i % 2) * 5,
          152 + i * 9,
          126 - (i % 2) * 5,
          2.5,
          accRgb,
          accHw,
          light,
        )
      }
      break
  }

  if (f.anim === 'SPEAK') {
    for (let i = 0; i < 5; i++) {
      const h = 2 + 6 * Math.abs(Math.sin((elapsedMs % 1500) * 0.025 + i * 0.8))
      lineW(144 + i * 8, 128 - h, 144 + i * 8, 128 + h, 3, rgb, 5, light)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
}

/**
 * Renders V1's real-life 0.96" SSD1306 128x64 monochrome cyan 1-bit OLED
 * using the exact [0..320) x [12..172) -> 128x64 crop & threshold from tools/derive_v1_oled.py.
 */
function renderV1OledFromLcd(
  lcdCtx: CanvasRenderingContext2D,
  oledCtx: CanvasRenderingContext2D,
  oledOutImg: ImageData,
) {
  const src = lcdCtx.getImageData(0, 0, LCD_W, LCD_H).data
  const dst = oledOutImg.data
  const outW = OLED_W * OLED_SCALE_OUT
  const outH = OLED_H * OLED_SCALE_OUT

  // Clear to deep SSD1306 OLED glass black (#03070c)
  for (let i = 0; i < dst.length; i += 4) {
    dst[i] = 3
    dst[i + 1] = 7
    dst[i + 2] = 12
    dst[i + 3] = 255
  }

  for (let oy = 0; oy < OLED_H; oy++) {
    const sy = Math.min(
      LCD_H - 1,
      Math.max(0, Math.round(12 + oy * 2.5 + 1.25)),
    )
    for (let ox = 0; ox < OLED_W; ox++) {
      const sx = Math.min(LCD_W - 1, Math.max(0, Math.round(ox * 2.5 + 1.25)))
      const idx = (sy * LCD_W + sx) * 4
      const r = src[idx]
      const g = src[idx + 1]
      const b = src[idx + 2]
      const mx = Math.max(r, g, b)
      const mn = Math.min(r, g, b)
      const score = mx * 0.65 + mn * 0.85
      if (score >= 120) {
        // Crisp 2x2 OLED pixel block with subtle cyan phosphor glow on the bottom/right subpixel
        const px0 = ox * OLED_SCALE_OUT
        const py0 = oy * OLED_SCALE_OUT
        for (let dy = 0; dy < OLED_SCALE_OUT; dy++) {
          for (let dx = 0; dx < OLED_SCALE_OUT; dx++) {
            const di = ((py0 + dy) * outW + (px0 + dx)) * 4
            const sub = dx === 1 && dy === 1 ? 0.78 : 1.0
            dst[di] = Math.round(48 * sub)
            dst[di + 1] = Math.round(236 * sub)
            dst[di + 2] = Math.round(255 * sub)
            dst[di + 3] = 255
          }
        }
      }
    }
  }
  oledCtx.putImageData(oledOutImg, 0, 0)
}

function cyclopsIdleGlance(u: number): {
  panX: number
  panY: number
  lookX: number
  lookY: number
  dial: number
  focusDr: number
  open: number
} {
  const keys: ReadonlyArray<
    [number, number, number, number, number, number, number]
  > = [
    [0.0, 0, 0, 0, 0, 0.0, 0],
    [0.14, 0, 0, 0, 0, 0.02, 0],
    [0.185, 34, -4, 11, -2.5, 0.26, 2.8],
    [0.255, 34, -4, 11, -2.5, 0.26, -1.6],
    [0.31, 32, -2.5, 9, -1.5, 0.2, 1.8],
    [0.365, 0, 0, 0, 0, 0.0, 0],
    [0.485, 0, 0, 0, 0, -0.02, 0],
    [0.53, -36, 3, -12, 2.0, -0.3, 2.5],
    [0.605, -36, 3, -12, 2.0, -0.3, -1.5],
    [0.64, -31, -6.5, -9, -4.5, -0.18, 3.0],
    [0.69, -31, -6.5, -9, -4.5, -0.18, 1.0],
    [0.745, 0, 0, 0, 0, 0.0, 0],
    [0.805, 14, -7.5, 5.5, -4.0, 0.14, 2.0],
    [0.855, 14, -7.5, 5.5, -4.0, 0.14, 0.5],
    [0.9, 0, 0, 0, 0, 0.0, 0],
    [1.0, 0, 0, 0, 0, 0.0, 0],
  ]
  let panX = 0
  let panY = 0
  let lookX = 0
  let lookY = 0
  let dial = 0
  let focusDr = 0
  for (let i = 1; i < keys.length; i++) {
    if (u > keys[i][0]) continue
    const a = keys[i - 1]
    const b = keys[i]
    const s = ease((u - a[0]) / (b[0] - a[0]))
    panX = a[1] + (b[1] - a[1]) * s
    panY = a[2] + (b[2] - a[2]) * s
    lookX = a[3] + (b[3] - a[3]) * s
    lookY = a[4] + (b[4] - a[4]) * s
    dial = a[5] + (b[5] - a[5]) * s
    focusDr = a[6] + (b[6] - a[6]) * s
    break
  }
  const open = Math.min(blinkCurve(u, 0.325, 0.36), blinkCurve(u, 0.93, 0.962))
  return { panX, panY, lookX, lookY, dial, focusDr, open }
}

/**
 * Renders V3's real-life 2.8" ILI9341 (320x240, centered 320x170 at y=35..205)
 * Panoramic Cyclops Optic matching Slave/software/faces/face_cyclops.c.
 */
function renderV3Cyclops(
  ctx: CanvasRenderingContext2D,
  f: FaceRecipe,
  elapsedMs: number,
) {
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#020408'
  ctx.fillRect(0, 0, ILI_W, ILI_H)

  ctx.save()
  ctx.beginPath()
  ctx.rect(2, ILI_Y_OFF + 2, LCD_W - 4, LCD_H - 4)
  ctx.clip()
  ctx.translate(0, ILI_Y_OFF)

  const tau = Math.PI * 2
  const t = (elapsedMs % f.periodMs) / f.periodMs
  const wave = Math.sin(tau * t)
  const cwave = Math.cos(tau * t)
  const speaking = f.anim === 'SPEAK'
  const rgb = FACE_COLORS[f.color]

  let light = 1.0
  let pulse = f.anim === 'STILL' ? 0.35 : 0.5 + 0.5 * cwave

  type PupilMode =
    | 'NORMAL'
    | 'TARGET'
    | 'RING'
    | 'HEART'
    | 'STAR'
    | 'SPIRAL'
    | 'CROSS'
  type LidMode =
    | 'OPEN'
    | 'HAPPY'
    | 'ANGRY'
    | 'SAD'
    | 'SLEEPY'
    | 'BORED'
    | 'CURIOUS'

  let pmode: PupilMode = 'NORMAL'
  let lmode: LidMode = 'OPEN'
  let pupilR = 25.0
  let eyeScale = 1.0
  let dialAngle = 0.04 * wave
  let arcSpread = 0.0
  let panX = f.gazeX * 2.2
  let panY = f.gazeY * 0.7
  let lookX = f.gazeX * 0.85
  let lookY = f.gazeY * 0.55
  let open = 1.0
  let browTilt = 0.0

  if (f.left === 'HEART' || f.right === 'HEART') {
    pmode = 'HEART'
    pupilR = 28 + 2.5 * cwave
    const uLove = (elapsedMs % 6400) / 6400
    panX += 16 * Math.sin(tau * uLove)
    panY += 4.5 * Math.sin(2 * tau * uLove)
    lookX += 5 * Math.sin(tau * uLove)
  } else if (f.left === 'STAR' || f.right === 'STAR') {
    pmode = 'STAR'
    pupilR = 29 + 2 * wave
    dialAngle = tau * t * 0.25
    arcSpread = 3.5 * (0.5 + 0.5 * cwave)
    const uExc = (elapsedMs % 3600) / 3600
    panX += 20 * Math.sin(tau * uExc)
    lookX += 6 * Math.sin(tau * uExc)
  } else if (f.left === 'SPIRAL' || f.right === 'SPIRAL') {
    pmode = 'SPIRAL'
    pupilR = 26
    dialAngle = tau * t
    const uFrk = (elapsedMs % 3200) / 3200
    panX += 26 * Math.sin(tau * uFrk)
    panY += 6 * Math.sin(3 * tau * uFrk)
  } else if (f.left === 'CROSS' || f.right === 'CROSS') {
    pmode = 'CROSS'
    pupilR = 24
    light = f.anim === 'STILL' ? 0.72 : 0.9
  } else if (f.left === 'SLANT' || f.right === 'SLANT') {
    pmode = 'TARGET'
    lmode = 'ANGRY'
    pupilR = 14.5 + 1.5 * cwave
    lookY += 7
    dialAngle = 0.08 * Math.sin(tau * t * 2)
    arcSpread = -3 + 2.5 * cwave
    const snap = Math.sin(tau * ((elapsedMs % 4800) / 4800))
    panX += 9 * snap * snap * snap
    lookX += 5 * snap
  } else if (f.left === 'RING' && f.right === 'RING') {
    pmode = 'RING'
    eyeScale = 1.05 + 0.025 * cwave
    pupilR = 14 + 5 * ease(0.5 + 0.5 * cwave)
    arcSpread = 5.5 + 2.5 * cwave
    dialAngle = -0.18 * wave
    const uSurp = (elapsedMs % 4000) / 4000
    panX += 12 * Math.sin(tau * uSurp)
    lookX += 6 * Math.sin(2 * tau * uSurp)
  } else if (f.left === 'RING' || f.right === 'RING') {
    pmode = 'RING'
    if (f.anim === 'ATTEND') {
      pupilR = 27 + 2 * wave
      dialAngle = 0.3 * wave
      arcSpread = 2 + 3 * (0.5 + 0.5 * cwave)
    } else {
      lmode = 'CURIOUS'
      browTilt = 1
      pupilR = 23 + 6 * Math.sin(tau * t)
      dialAngle = 0.35 * Math.sin(tau * t) + 0.12 * Math.sin(tau * t * 2)
    }
  } else if (f.left === 'CHEER' || f.right === 'CHEER') {
    lmode = 'HAPPY'
    pupilR = 28
    lookY -= 6
    arcSpread = 2 + 2 * (0.5 + 0.5 * wave)
    const uHap = (elapsedMs % 5400) / 5400
    panX += 15 * Math.sin(tau * uHap)
    lookX += 5 * Math.sin(tau * uHap)
  } else if (f.left === 'SAD' || f.right === 'SAD') {
    lmode = 'SAD'
    pupilR = 22
    light = 0.85
    arcSpread = -2.5
    panY += 5
    panX += 10 * wave
  } else if (f.left === 'FLAT' && f.right === 'FLAT') {
    if (f.accent === 'SLEEP' || f.color === 'INDIGO') {
      lmode = 'SLEEPY'
      pupilR = 19
      light = 0.68
      arcSpread = -4
      panY += 5
      panX += 6 * wave
    } else {
      lmode = 'BORED'
      pupilR = 21
      light = 0.84
    }
  } else if (f.left === 'FLAT' || f.right === 'FLAT') {
    lmode = 'CURIOUS'
    browTilt = f.left === 'FLAT' ? -1 : 1
    pupilR = 23
  } else if (f.left === 'CHEVRON' || f.right === 'CHEVRON') {
    pmode = 'TARGET'
    pupilR = 18
    arcSpread = 3
  }

  if (f.anim === 'BOB') {
    panY += 4.5 * wave
    lookY += 2 * wave
    if (f.left === 'DOT' && f.right === 'DOT') {
      const uWalk = (elapsedMs % 6000) / 6000
      panX += 18 * Math.sin(tau * uWalk)
      lookX += 7 * Math.sin(tau * uWalk)
    }
  } else if (f.anim === 'SWAY') {
    panX += 26 * wave
    lookX += 9 * wave
  } else if (f.anim === 'LOOK') {
    const sweep = f.gazeX !== 0 ? 10 : 32
    panX += sweep * wave
    lookX += 10 * wave
    dialAngle += 0.22 * wave
  } else if (f.anim === 'TILT') {
    panX += 18 * wave
    panY += 3.5 * cwave
    lookX += 6 * wave
    browTilt = wave
  } else if (f.anim === 'BREATHE' || f.anim === 'PULSE') {
    light *= 0.9 + 0.1 * cwave
    pupilR += 1.2 * cwave
    if (
      f.anim === 'BREATHE' &&
      lmode === 'OPEN' &&
      pmode === 'NORMAL' &&
      f.gazeX === 0 &&
      f.gazeY === 0
    ) {
      const g = cyclopsIdleGlance((elapsedMs % 16000) / 16000)
      panX += g.panX
      panY += g.panY
      lookX += g.lookX
      lookY += g.lookY
      dialAngle += g.dial
      pupilR += g.focusDr
      open *= g.open
    } else if (f.anim === 'BREATHE' && t > 0.89 && t < 0.96) {
      open = Math.abs((t - 0.925) / 0.035)
    }
  }

  if (f.anim === 'BLINK') open = Math.abs(2 * t - 1)
  else if (f.anim === 'WINK' && t > 0.28 && t < 0.62) {
    open = 0.14 + 0.86 * Math.abs((t - 0.45) / 0.17)
  }

  if (f.anim === 'THINK') {
    const th = thoughtGesture(t)
    panX += th.dx * 2.5
    panY += th.dy * 1.1
    lookX += th.dx * 0.85
    lookY += th.dy * 0.55
    browTilt = th.tilt * 0.25
    open = blinkCurve(t, 0.84, 0.89) * (0.72 + 0.28 * th.rightOpen)
    dialAngle = tau * t * 0.5
  } else if (f.anim === 'INQUIRE') {
    const lean =
      t < 0.22
        ? ease(t / 0.22)
        : t < 0.5
          ? 1
          : t < 0.76
            ? 1 - ease((t - 0.5) / 0.26)
            : 0
    const side = f.left === 'FLAT' ? -1 : 1
    panX += 26 * side * lean
    panY -= 5 * lean
    lookX += 9 * side * lean
    lookY -= 3 * lean
    browTilt = (browTilt >= 0 ? 1 : -1) * (0.4 + 0.85 * lean)
    pupilR += 3.5 * lean
    open = blinkCurve(t, 0.84, 0.9)
  } else if (f.anim === 'ATTEND') {
    panY -= 3 * (1 - cwave)
    light *= 0.9 + 0.1 * cwave
  }

  const talkPhase = (elapsedMs % 1500) * 0.022
  const talkPulse = speaking ? 0.5 + 0.5 * Math.abs(Math.sin(talkPhase)) : 0
  if (speaking) {
    pulse = 0.55 + 0.45 * talkPulse
    arcSpread += 3.5 * talkPulse
    pupilR += 2.2 * talkPulse
  }

  panX = Math.max(-38, Math.min(38, panX))
  panY = Math.max(-10, Math.min(10, panY))
  const rOuter = 61 * eyeScale
  const maxLook = Math.max(4, (rOuter - pupilR - 9) * 0.82)
  const lookLen = Math.hypot(lookX, lookY)
  if (lookLen > maxLook) {
    lookX *= maxLook / lookLen
    lookY *= maxLook / lookLen
  }

  const cx = 160
  const cy = 85
  const ox = cx + panX
  const oy = cy + panY
  const px = ox + lookX
  const py = oy + lookY
  const ax = cx + panX * 0.72
  const ay = cy + panY * 0.72
  const haloW = 10.5 + 3.5 * pulse

  // 0. Fixed panoramic viewport reference ticks at far left/right
  ctx.globalCompositeOperation = 'lighter'
  for (const xBase of [10, LCD_W - 18]) {
    drawGlowingPath(ctx, rgb, light * 0.35, 4, 1.4, () => {
      ctx.moveTo(xBase, cy)
      ctx.lineTo(xBase + 8, cy)
      ctx.moveTo(xBase + 1, cy - 28)
      ctx.lineTo(xBase + 5, cy - 28)
      ctx.moveTo(xBase + 1, cy + 28)
      ctx.lineTo(xBase + 5, cy + 28)
    })
  }

  // 1. Twin concentric flanking radar/parenthesis arcs with gimbal parallax
  for (const sideSign of [-1, 1]) {
    const lead = clamp01((panX * sideSign) / 38)
    const trail = clamp01((-panX * sideSign) / 38)
    const rIn =
      84.5 +
      arcSpread -
      4 * lead +
      3.5 * trail +
      (speaking ? 1.8 * talkPulse : 0)
    const rOut =
      101 +
      arcSpread * 1.25 -
      6 * lead +
      3 * trail +
      (speaking ? 3.2 * talkPulse : 0)
    const sideGain = 1 + 0.14 * lead - 0.14 * trail
    const baseAng = sideSign > 0 ? 0 : Math.PI
    const inLim = 0.62 + 0.05 * lead
    const outLim = 0.44 + 0.04 * lead

    drawGlowingPath(ctx, rgb, light * sideGain, haloW, 4.6, () => {
      ctx.arc(ax, ay, rIn, baseAng - inLim, baseAng + inLim)
    })
    drawGlowingPath(
      ctx,
      rgb,
      light * 0.86 * sideGain,
      haloW * 0.85,
      2.8,
      () => {
        ctx.arc(ax, ay, rOut, baseAng - outLim, baseAng + outLim)
      },
    )
    // Outer horizontal reticle tick
    drawGlowingPath(ctx, rgb, light * 0.45, 4.5, 1.5, () => {
      ctx.moveTo(ax + sideSign * (rOut + 8), ay)
      ctx.lineTo(ax + sideSign * (rOut + 24), ay)
    })
  }

  // 2. Central Cyclops Eyeball clipped to mechanical eyelid / brow shutters
  const traceEyelidAperture = () => {
    ctx.beginPath()
    const steps = 36
    const halfOpenH = (rOuter + 6) * open
    for (let i = 0; i <= steps; i++) {
      const nx = -1 + (2 * i) / steps
      const x = ox + nx * (rOuter + 4)
      let yTop = oy - rOuter - 12
      if (lmode === 'ANGRY') yTop = oy - 6 - 30 * Math.abs(nx)
      else if (lmode === 'SAD') yTop = oy - 44 + 28 * Math.abs(nx)
      else if (lmode === 'SLEEPY') yTop = oy - 4 + 5 * nx * nx
      else if (lmode === 'BORED') yTop = oy - 13
      else if (lmode === 'CURIOUS') yTop = oy - 40 + 16 * nx * browTilt
      if (open < 0.999) yTop = Math.max(yTop, oy - halfOpenH)
      if (i === 0) ctx.moveTo(x, yTop)
      else ctx.lineTo(x, yTop)
    }
    for (let i = steps; i >= 0; i--) {
      const nx = -1 + (2 * i) / steps
      const x = ox + nx * (rOuter + 4)
      let yBot = oy + rOuter + 12
      if (lmode === 'HAPPY') yBot = oy + rOuter * (0.14 + 0.62 * nx * nx)
      else if (lmode === 'SLEEPY') yBot = oy + rOuter * 0.72
      if (open < 0.999) yBot = Math.min(yBot, oy + halfOpenH)
      ctx.lineTo(x, yBot)
    }
    ctx.closePath()
  }

  ctx.save()
  traceEyelidAperture()
  ctx.clip()

  // Ambient iris radial glow + 24 radial iris fibers
  const irisGrad = ctx.createRadialGradient(
    px,
    py,
    pupilR * 0.85,
    ox,
    oy,
    rOuter,
  )
  irisGrad.addColorStop(0, rgbaStr(rgb, 0.58 * light))
  irisGrad.addColorStop(0.55, rgbaStr(rgb, 0.28 * light))
  irisGrad.addColorStop(1, rgbaStr(rgb, 0.06 * light))
  ctx.fillStyle = irisGrad
  ctx.beginPath()
  ctx.arc(ox, oy, rOuter, 0, tau)
  ctx.fill()

  if (pmode !== 'SPIRAL') {
    ctx.strokeStyle = rgbaStr(rgb, 0.28 * light)
    ctx.lineWidth = 1.6
    ctx.beginPath()
    for (let s = 0; s < 24; s++) {
      const a = (s * tau) / 24 + dialAngle * 0.5
      ctx.moveTo(
        px + Math.cos(a) * (pupilR + 2),
        py + Math.sin(a) * (pupilR + 2),
      )
      ctx.lineTo(
        ox + Math.cos(a) * (rOuter - 6),
        oy + Math.sin(a) * (rOuter - 6),
      )
    }
    ctx.stroke()

    // 24 mechanical aperture dial ticks inside outer iris ring
    drawGlowingPath(ctx, rgb, light * 0.9, 5, 2.1, () => {
      for (let s = 0; s < 24; s++) {
        const a = (s * tau) / 24 + dialAngle
        ctx.moveTo(
          ox + Math.cos(a) * (rOuter - 12),
          oy + Math.sin(a) * (rOuter - 12),
        )
        ctx.lineTo(
          ox + Math.cos(a) * (rOuter - 5.2),
          oy + Math.sin(a) * (rOuter - 5.2),
        )
      }
    })
  }

  if (pmode === 'RING') {
    const focusR =
      pupilR +
      6 +
      (rOuter - pupilR - 14) *
        (f.anim === 'ATTEND' ? t : 0.5 + 0.5 * Math.sin(tau * t))
    drawGlowingPath(ctx, rgb, light * 0.72, 6, 2.2, () => {
      ctx.arc(px, py, focusR, 0, tau)
    })
  }

  if (pmode === 'TARGET') {
    drawGlowingPath(ctx, rgb, light * 0.78, 4.5, 2.0, () => {
      ctx.moveTo(px - (rOuter - 15), py)
      ctx.lineTo(px - (pupilR + 3), py)
      ctx.moveTo(px + (pupilR + 3), py)
      ctx.lineTo(px + (rOuter - 15), py)
      ctx.moveTo(px, py - (rOuter - 15))
      ctx.lineTo(px, py - (pupilR + 3))
      ctx.moveTo(px, py + (pupilR + 3))
      ctx.lineTo(px, py + (rOuter - 15))
    })
  }

  // Dark glossy pupil cavity
  if (pmode !== 'SPIRAL') {
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#03060c'
    ctx.beginPath()
    ctx.arc(px, py, pupilR, 0, tau)
    ctx.fill()
    ctx.globalCompositeOperation = 'lighter'
  }

  // Pupil shape / rim + dual specular lens glints
  if (pmode === 'HEART') {
    drawGlowingPath(ctx, rgb, light, 8, 3.6, () => {
      const sc = pupilR * 0.062
      for (let i = 0; i <= 48; i++) {
        const a = (tau * i) / 48
        const st = Math.sin(a)
        const hx = px + 15 * st * st * st * sc
        const hy =
          py -
          (13 * Math.cos(a) -
            5 * Math.cos(2 * a) -
            2 * Math.cos(3 * a) -
            Math.cos(4 * a)) *
            sc
        if (i === 0) ctx.moveTo(hx, hy)
        else ctx.lineTo(hx, hy)
      }
    })
  } else if (pmode === 'STAR') {
    drawGlowingPath(ctx, rgb, light, 8, 3.4, () => {
      const rot = 0.45 * wave - Math.PI * 0.5
      for (let i = 0; i <= 10; i++) {
        const a = rot + (Math.PI * i) / 5
        const r = i % 2 ? pupilR * 0.46 : pupilR * 1.06
        const sx = px + Math.cos(a) * r
        const sy = py + Math.sin(a) * r
        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      }
    })
  } else if (pmode === 'CROSS') {
    const s = pupilR * 0.72
    drawGlowingPath(ctx, rgb, light, 7, 4.2, () => {
      ctx.moveTo(px - s, py - s)
      ctx.lineTo(px + s, py + s)
      ctx.moveTo(px + s, py - s)
      ctx.lineTo(px - s, py + s)
    })
  } else if (pmode === 'SPIRAL') {
    drawGlowingPath(ctx, rgb, light, 6, 3.0, () => {
      for (let arm = 0; arm < 2; arm++) {
        for (let i = 0; i <= 54; i++) {
          const r = (i / 54) * (rOuter - 4)
          const a = r * 0.22 - tau * t + arm * Math.PI
          const sx = px + Math.cos(a) * r
          const sy = py + Math.sin(a) * r
          if (i === 0) ctx.moveTo(sx, sy)
          else ctx.lineTo(sx, sy)
        }
      }
    })
  } else {
    drawGlowingPath(ctx, rgb, light, haloW * 0.95, 3.6, () => {
      ctx.arc(px, py, pupilR, 0, tau)
    })
    // Dual crisp specular lens glints
    ctx.fillStyle = `rgba(235, 250, 255, ${(0.92 * light).toFixed(2)})`
    ctx.beginPath()
    ctx.arc(
      px - 0.38 * pupilR,
      py - 0.34 * pupilR,
      Math.max(2.5, 0.25 * pupilR),
      0,
      tau,
    )
    ctx.arc(
      px + 0.34 * pupilR,
      py + 0.34 * pupilR,
      Math.max(1.5, 0.11 * pupilR),
      0,
      tau,
    )
    ctx.fill()
  }

  // Luminous outer iris ring
  drawGlowingPath(ctx, rgb, light, haloW, 3.9, () => {
    ctx.arc(ox, oy, rOuter, 0, tau)
  })
  ctx.restore()

  // Draw glowing mechanical eyelid shutter line when partially closed or shaped
  if (lmode !== 'OPEN' || open < 0.96) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(ox, oy, rOuter + 2, 0, tau)
    ctx.clip()
    const halfOpenH = (rOuter + 6) * open
    if (lmode !== 'HAPPY' || open < 0.96) {
      drawGlowingPath(ctx, rgb, light * 0.92, haloW * 0.7, 3.0, () => {
        for (let i = 0; i <= 28; i++) {
          const nx = -1 + (2 * i) / 28
          const x = ox + nx * (rOuter + 3)
          let yTop = oy - rOuter - 12
          if (lmode === 'ANGRY') yTop = oy - 6 - 30 * Math.abs(nx)
          else if (lmode === 'SAD') yTop = oy - 44 + 28 * Math.abs(nx)
          else if (lmode === 'SLEEPY') yTop = oy - 4 + 5 * nx * nx
          else if (lmode === 'BORED') yTop = oy - 13
          else if (lmode === 'CURIOUS') yTop = oy - 40 + 16 * nx * browTilt
          if (open < 0.999) yTop = Math.max(yTop, oy - halfOpenH)
          if (i === 0) ctx.moveTo(x, yTop)
          else ctx.lineTo(x, yTop)
        }
      })
    }
    if (lmode === 'HAPPY' || lmode === 'SLEEPY' || open < 0.96) {
      drawGlowingPath(ctx, rgb, light * 0.92, haloW * 0.7, 3.0, () => {
        for (let i = 0; i <= 28; i++) {
          const nx = -1 + (2 * i) / 28
          const x = ox + nx * (rOuter + 3)
          let yBot = oy + rOuter + 12
          if (lmode === 'HAPPY') yBot = oy + rOuter * (0.14 + 0.62 * nx * nx)
          else if (lmode === 'SLEEPY') yBot = oy + rOuter * 0.72
          if (open < 0.999) yBot = Math.min(yBot, oy + halfOpenH)
          if (i === 0) ctx.moveTo(x, yBot)
          else ctx.lineTo(x, yBot)
        }
      })
    }
    ctx.restore()
  }

  // 3. Flank accents (question mark, sleep Zzz, notes, ellipsis, blush, tear)
  const accRgb = FACE_COLORS[f.color === 'CYAN' ? 'TEAL' : f.color]
  const openSideX = panX > 10 ? 46 : 262
  if (f.accent === 'SLEEP') {
    const zx = 252
    const zy = 34 - 4 * wave
    drawGlowingPath(ctx, accRgb, 0.88, 5, 2.5, () => {
      ctx.moveTo(zx, zy)
      ctx.lineTo(zx + 12, zy)
      ctx.lineTo(zx, zy + 11)
      ctx.lineTo(zx + 12, zy + 11)
    })
  } else if (f.accent === 'QUESTION') {
    const qy = f.anim === 'INQUIRE' ? -2.5 * wave : 0
    drawGlowingPath(ctx, accRgb, 0.95, 5.5, 2.8, () => {
      ctx.arc(openSideX, 34 + qy, 7, Math.PI, tau + 0.7)
      ctx.lineTo(openSideX, 45 + qy)
    })
    drawGlowingPath(ctx, accRgb, 0.95, 5, 3.4, () => {
      ctx.moveTo(openSideX, 54 + qy)
      ctx.lineTo(openSideX + 0.01, 54 + qy)
    })
  } else if (f.accent === 'ELLIPSIS') {
    const ex0 = panX > 10 ? 32 : 248
    const cycles = f.anim === 'THINK' ? 4 : f.anim === 'ATTEND' ? 2 : 1
    for (let i = 0; i < 3; i++) {
      const ep = 0.5 + 0.5 * Math.cos(tau * (t * cycles - i / 3))
      drawGlowingPath(ctx, accRgb, 0.35 + 0.65 * ep, 5, 3.5 + 2 * ep, () => {
        ctx.moveTo(ex0 + i * 13, 136 - 2.5 * ep)
        ctx.lineTo(ex0 + i * 13 + 0.01, 136 - 2.5 * ep)
      })
    }
  } else if (f.accent === 'BLUSH') {
    drawGlowingPath(ctx, FACE_COLORS.PINK, 0.85, 5, 2.4, () => {
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(ox - 92 + i * 8, 128)
        ctx.lineTo(ox - 96 + i * 8, 137)
        ctx.moveTo(ox + 76 + i * 8, 128)
        ctx.lineTo(ox + 72 + i * 8, 137)
      }
    })
  } else if (f.accent === 'NOTES') {
    const nxb = openSideX - 8 + 2.5 * cwave
    const nyb = 3 * wave
    drawGlowingPath(ctx, accRgb, 0.92, 5, 2.4, () => {
      ctx.moveTo(nxb + 3, 44 + nyb)
      ctx.lineTo(nxb + 3, 26 + nyb)
      ctx.lineTo(nxb + 18, 22 + nyb)
      ctx.lineTo(nxb + 18, 40 + nyb)
    })
  } else if (f.accent === 'TEAR') {
    const tx = ox + 42
    const ty = oy + 36 + 24 * t
    drawGlowingPath(ctx, FACE_COLORS.CYAN, 0.95, 6, 5.5, () => {
      ctx.moveTo(tx, ty - 5)
      ctx.lineTo(tx, ty)
    })
  }

  // Subtle horizontal TFT scanline sheen matching face_cyclops.c
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = 'rgba(0, 0, 0, 0.09)'
  for (let y = 0; y < LCD_H; y += 2) {
    ctx.fillRect(0, y, LCD_W, 1)
  }

  ctx.restore()
}

export interface RobotFaceSuite {
  bindInstance: (
    instance: THREEType.Group,
    modelId: RobotDisplayModelId,
  ) => void
  tick: (
    nowMs: number,
    motionFaceByRobot: Partial<Record<RobotDisplayModelId, string | null>>,
  ) => boolean
  dispose: () => void
}

interface SingleFaceChannel {
  readonly modelId: RobotDisplayModelId
  readonly canvas: HTMLCanvasElement
  readonly ctx: CanvasRenderingContext2D | null
  readonly scratchCanvas?: HTMLCanvasElement
  readonly scratchCtx?: CanvasRenderingContext2D | null
  readonly oledImg?: ImageData
  readonly texture: THREEType.CanvasTexture
  readonly mat: THREEType.MeshBasicMaterial
  ambientFace: string
  ambientSwitchAtMs: number
  ambientStartMs: number
  bag: string[]
  lastPaintedMs: number
}

function drawNextAmbientFace(bag: string[], current: string): string {
  // Interleave occasional calm default/blink beats so random expressions feel natural
  if (current !== 'default' && Math.random() < 0.28) {
    return 'default'
  }
  if (bag.length === 0) {
    bag.push(...AMBIENT_FACE_POOL)
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = bag[i]
      bag[i] = bag[j]
      bag[j] = tmp
    }
  }
  if (bag.length > 1 && bag[bag.length - 1] === current) {
    const last = bag.length - 1
    const tmp = bag[last]
    bag[last] = bag[0]
    bag[0] = tmp
  }
  return bag.pop() ?? 'default'
}

export function createRobotFaceSuite(
  T: typeof THREEType,
): RobotFaceSuite | null {
  if (typeof document === 'undefined') return null

  const makeChannel = (
    modelId: RobotDisplayModelId,
    initialDelayMs: number,
  ): SingleFaceChannel => {
    const canvas = document.createElement('canvas')
    let scratchCanvas: HTMLCanvasElement | undefined
    let scratchCtx: CanvasRenderingContext2D | null | undefined
    let oledImg: ImageData | undefined

    if (modelId === 'v1') {
      canvas.width = OLED_W * OLED_SCALE_OUT
      canvas.height = OLED_H * OLED_SCALE_OUT
      scratchCanvas = document.createElement('canvas')
      scratchCanvas.width = LCD_W
      scratchCanvas.height = LCD_H
      scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true })
    } else if (modelId === 'v2') {
      canvas.width = LCD_W
      canvas.height = LCD_H
    } else {
      canvas.width = ILI_W
      canvas.height = ILI_H
    }

    const ctx = canvas.getContext('2d')
    if (modelId === 'v1' && ctx) {
      oledImg = ctx.createImageData(canvas.width, canvas.height)
    }

    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.flipY = false
    if (modelId === 'v1') {
      texture.magFilter = T.NearestFilter
      texture.minFilter = T.LinearFilter
    } else {
      texture.magFilter = T.LinearFilter
      texture.minFilter = T.LinearFilter
    }

    const mat = new T.MeshBasicMaterial({
      map: texture,
      toneMapped: false,
      side: T.DoubleSide,
    })

    const now = typeof performance !== 'undefined' ? performance.now() : 0
    return {
      modelId,
      canvas,
      ctx,
      scratchCanvas,
      scratchCtx,
      oledImg,
      texture,
      mat,
      ambientFace: 'default',
      ambientSwitchAtMs: now + initialDelayMs,
      ambientStartMs: now,
      bag: [],
      lastPaintedMs: -1000,
    }
  }

  // Stagger initial expression switches across V1, V2, and V3 so all 3 robots feel independently alive
  const channels: Record<RobotDisplayModelId, SingleFaceChannel> = {
    v1: makeChannel('v1', 3400),
    v2: makeChannel('v2', 5200),
    v3: makeChannel('v3', 2400),
  }

  const paintChannel = (
    ch: SingleFaceChannel,
    faceName: string,
    elapsedMs: number,
  ) => {
    if (!ch.ctx) return
    const recipe = FACE_BY_NAME.get(faceName) ?? FACE_RECIPES[0]
    if (ch.modelId === 'v1') {
      if (!ch.scratchCtx || !ch.oledImg) return
      renderDualEyeLcd(ch.scratchCtx, recipe, elapsedMs)
      renderV1OledFromLcd(ch.scratchCtx, ch.ctx, ch.oledImg)
    } else if (ch.modelId === 'v2') {
      renderDualEyeLcd(ch.ctx, recipe, elapsedMs)
    } else {
      renderV3Cyclops(ch.ctx, recipe, elapsedMs)
    }
    ch.texture.needsUpdate = true
  }

  // Paint calm hero resting faces immediately for frame 0
  paintChannel(channels.v1, 'default', 0)
  paintChannel(channels.v2, 'default', 0)
  paintChannel(channels.v3, 'default', 0)

  return {
    bindInstance(instance, modelId) {
      const ch = channels[modelId]
      instance.traverse(obj => {
        const mesh = obj as THREEType.Mesh
        if (!mesh.isMesh || !mesh.material) return

        if (modelId === 'v1' || modelId === 'v2') {
          const singleMat = Array.isArray(mesh.material) ? null : mesh.material
          const isFaceQuad =
            mesh.name === 'Int_Tex_RobotRoot_00' ||
            mesh.name === 'V1_FaceDisplay' ||
            singleMat?.name === 'Mat_Tex_000'
          if (!isFaceQuad) return

          // Normalize V2 visor quad UVs ([0.016..0.893]) to exact [0..1]x[0..1] once per cloned mesh
          if (modelId === 'v2' && !mesh.geometry.userData.__faceUvNormalized) {
            const g = mesh.geometry.clone()
            const uv = g.getAttribute('uv')
            if (uv && uv.count === 4) {
              for (let i = 0; i < 4; i++) {
                uv.setXY(
                  i,
                  uv.getX(i) < 0.45 ? 0 : 1,
                  uv.getY(i) < 0.45 ? 0 : 1,
                )
              }
              uv.needsUpdate = true
            }
            g.userData.__faceUvNormalized = true
            g.userData.__ownedClone = true
            mesh.geometry = g
          }
          mesh.material = ch.mat
          return
        }

        // V3: bind ONLY Mat_Tex_000 sub-mesh/slot so cast bezel & PCB materials stay untouched
        if (Array.isArray(mesh.material)) {
          if (mesh.material.some(m => m?.name === 'Mat_Tex_000')) {
            mesh.material = mesh.material.map(m =>
              m?.name === 'Mat_Tex_000' ? ch.mat : m,
            )
          }
        } else if (
          mesh.material.name === 'Mat_Tex_000' ||
          mesh.name === 'V3_FaceDisplay'
        ) {
          mesh.material = ch.mat
        }
      })
    },

    tick(nowMs, motionFaceByRobot) {
      let updated = false
      for (const id of ['v1', 'v2', 'v3'] as const) {
        const ch = channels[id]
        // Hardware-matched ~15 FPS (66 ms) update cadence keeps mobile CPU/GPU load negligible
        if (nowMs - ch.lastPaintedMs < 66) continue

        if (nowMs >= ch.ambientSwitchAtMs) {
          ch.ambientFace = drawNextAmbientFace(ch.bag, ch.ambientFace)
          ch.ambientStartMs = nowMs
          const holdMs =
            ch.ambientFace === 'default'
              ? 4600 + Math.random() * 3400
              : 3800 + Math.random() * 4400
          ch.ambientSwitchAtMs = nowMs + holdMs
        }

        const motionFace = motionFaceByRobot[id]
        const activeFace = motionFace || ch.ambientFace
        const elapsed = motionFace
          ? Math.max(0, nowMs)
          : Math.max(0, nowMs - ch.ambientStartMs)

        paintChannel(ch, activeFace, elapsed)
        ch.lastPaintedMs = nowMs
        updated = true
      }
      return updated
    },

    dispose() {
      for (const id of ['v1', 'v2', 'v3'] as const) {
        channels[id].texture.dispose()
        channels[id].mat.dispose()
      }
    },
  }
}

export interface RobotFacePreviewRenderer {
  paint: (modelId: RobotDisplayModelId, faceName: string, elapsedMs: number) => void
}

/**
 * Pure 2D canvas renderer backed by the same firmware-matched expression recipes
 * used on the 3D robot models, without importing Three.js.
 */
export function createRobotFacePreview(
  canvas: HTMLCanvasElement,
): RobotFacePreviewRenderer | null {
  if (typeof document === 'undefined') return null
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const scratchCanvas = document.createElement('canvas')
  scratchCanvas.width = LCD_W
  scratchCanvas.height = LCD_H
  const scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true })
  let oledImg: ImageData | null = null

  return {
    paint(modelId, faceName, elapsedMs) {
      const targetW =
        modelId === 'v1' ? OLED_W * OLED_SCALE_OUT : modelId === 'v2' ? LCD_W : ILI_W
      const targetH =
        modelId === 'v1' ? OLED_H * OLED_SCALE_OUT : modelId === 'v2' ? LCD_H : ILI_H

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
        oledImg = modelId === 'v1' ? ctx.createImageData(targetW, targetH) : null
      } else if (modelId === 'v1' && !oledImg) {
        oledImg = ctx.createImageData(targetW, targetH)
      }

      const recipe = FACE_BY_NAME.get(faceName) ?? FACE_RECIPES[0]
      if (modelId === 'v1') {
        if (!scratchCtx || !oledImg) return
        renderDualEyeLcd(scratchCtx, recipe, elapsedMs)
        renderV1OledFromLcd(scratchCtx, ctx, oledImg)
      } else if (modelId === 'v2') {
        renderDualEyeLcd(ctx, recipe, elapsedMs)
      } else {
        renderV3Cyclops(ctx, recipe, elapsedMs)
      }
    },
  }
}
