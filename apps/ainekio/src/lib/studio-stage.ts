import type * as THREEType from 'three'

export type StageEnvironmentId = 'factory' | 'lab' | 'astral' | 'yggdrasil'

export interface StageEnvironmentMeta {
  id: StageEnvironmentId
  label: string
  levelPath?: string
  bgHex: string
  fogHex: string
  fogNear?: number
  fogFar?: number
  fogDensity?: number
  cameraFar: number
  envIntensity: number
}

export const STAGE_ENVIRONMENTS: Record<StageEnvironmentId, StageEnvironmentMeta> = {
  factory: {
    id: 'factory',
    label: 'Factory Bay',
    bgHex: '#090f15',
    fogHex: '#090f15',
    fogNear: 2.8,
    fogFar: 10.8,
    cameraFar: 24,
    envIntensity: 0.68,
  },
  lab: {
    id: 'lab',
    label: 'Robotics Lab',
    levelPath: '/levels/v2-lab.level.json',
    bgHex: '#101a2c',
    fogHex: '#142238',
    fogDensity: 0.018,
    cameraFar: 85,
    envIntensity: 0.62,
  },
  astral: {
    id: 'astral',
    label: 'Astral House',
    levelPath: '/levels/sci-fi-room.level.json',
    bgHex: '#0d1026',
    fogHex: '#1b1f42',
    fogDensity: 0.014,
    cameraFar: 100,
    envIntensity: 0.58,
  },
  yggdrasil: {
    id: 'yggdrasil',
    label: 'Yggdrasil',
    levelPath: '/levels/yggdrasil.level.json',
    bgHex: '#0b1626',
    fogHex: '#132845',
    fogDensity: 0.014,
    cameraFar: 110,
    envIntensity: 0.6,
  },
}

interface LevelPrimitiveSpec {
  id: string
  shape: string
  pos: [number, number, number]
  quat?: [number, number, number, number]
  scale?: [number, number, number]
  args: number[]
  color?: string
  metalness?: number
  roughness?: number
  emissive?: string
  emissiveIntensity?: number
  flatShading?: boolean
  opacity?: number
}

interface LevelLightSpec {
  id: string
  color: string
  intensity: number
  distance?: number
  pos: [number, number, number]
}

interface LevelWaterSpec {
  y: number
  size: number
  color: string
  opacity?: number
}

export interface SimulatorLevelPayload {
  id: string
  name: string
  backgroundHex?: string
  fogHex?: string
  fogDensity?: number
  useDefaultFloorPlane?: boolean
  primitives?: LevelPrimitiveSpec[]
  lights?: LevelLightSpec[]
  water?: LevelWaterSpec | null
}

export interface ExplodeEntry {
  obj: THREEType.Object3D
  restPos: THREEType.Vector3
  offset: THREEType.Vector3
}

/**
 * Builds a lightweight procedural industrial factory light-box scene to feed into PMREMGenerator,
 * producing authentic high-bay metallic/satin reflections with zero external HDRI download cost.
 */
export function buildFactoryEnvironmentScene(T: typeof THREEType): THREEType.Scene {
  const envScene = new T.Scene()
  envScene.background = new T.Color('#0a1118')

  const addPanel = (
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    colorHex: string,
    intensity: number,
  ) => {
    const geo = new T.PlaneGeometry(w, h)
    const col = new T.Color(colorHex).multiplyScalar(intensity)
    const mat = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide })
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.rotation.set(rx, ry, 0)
    envScene.add(mesh)
  }

  // Overhead high-bay cool-white factory light strips
  for (const z of [-4.2, 0, 4.2]) {
    addPanel(7.5, 0.75, 0, 5.2, z, Math.PI / 2, 0, '#e6f3ff', 3.4)
  }
  // Upper clerestory industrial skylights along left/right walls
  addPanel(9, 1.3, -6.5, 3.2, 0, 0, Math.PI / 2, '#93c5fd', 1.65)
  addPanel(9, 1.3, 6.5, 3.2, 0, 0, -Math.PI / 2, '#cbd5e1', 1.35)
  // Warm sodium/workbench accent light on the rear-right bay
  addPanel(3.4, 1.4, 4.2, 1.9, -5.8, 0, -0.5, '#fbbf24', 1.25)
  // Cool cyan diagnostic rim bounce on rear-left
  addPanel(3.6, 1.2, -4.4, 1.5, -5.6, 0, 0.5, '#38bdf8', 1.15)
  // Dark concrete floor bounce
  addPanel(14, 14, 0, -3.5, 0, -Math.PI / 2, 0, '#16222e', 0.45)

  return envScene
}

/**
 * Creates an ultra-cheap procedural radial contact shadow texture (64x64)
 * that grounds robots on any flat floor with zero shadow-map GPU cost.
 */
export function createContactShadowTexture(T: typeof THREEType): THREEType.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const r = size / 2
  const grad = ctx.createRadialGradient(r, r, r * 0.08, r, r, r)
  grad.addColorStop(0, 'rgba(2, 6, 12, 0.56)')
  grad.addColorStop(0.45, 'rgba(2, 6, 12, 0.28)')
  grad.addColorStop(0.78, 'rgba(2, 6, 12, 0.07)')
  grad.addColorStop(1, 'rgba(2, 6, 12, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new T.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

/**
 * Builds a grounded 3D-generated Robotics Factory & Assembly Bay environment.
 * All static architecture, gantry crane, workbenches, racks, and floor bay markings are merged
 * into ~4 vertex-colored draw calls for fast mid-range mobile and SBC performance.
 */
export function buildFactoryBayStage(T: typeof THREEType): THREEType.Group {
  const grp = new T.Group()
  grp.name = 'FactoryBayStage'

  const matteItems: MergeBucketItem[] = []
  const metalItems: MergeBucketItem[] = []
  const emissiveItems: MergeBucketItem[] = []
  const floorMatteItems: MergeBucketItem[] = []
  const floorMetalItems: MergeBucketItem[] = []
  const tmpMat = new T.Matrix4()
  const tmpPos = new T.Vector3()
  const tmpQuat = new T.Quaternion()
  const tmpScale = new T.Vector3(1, 1, 1)
  const tmpCol = new T.Color()

  const addBox = (
    bucket: MergeBucketItem[],
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    colorHex: string,
    rotY = 0,
    rotZ = 0,
  ) => {
    const raw = new T.BoxGeometry(w, h, d)
    tmpPos.set(x, y, z)
    tmpQuat.setFromEuler(new T.Euler(0, rotY, rotZ))
    tmpMat.compose(tmpPos, tmpQuat, tmpScale)
    raw.applyMatrix4(tmpMat)
    const geom = raw.index ? raw.toNonIndexed() : raw
    if (raw.index) raw.dispose()
    tmpCol.set(colorHex)
    bucket.push({ geom, r: tmpCol.r, g: tmpCol.g, b: tmpCol.b })
  }

  const addCyl = (
    bucket: MergeBucketItem[],
    rTop: number,
    rBot: number,
    h: number,
    x: number,
    y: number,
    z: number,
    colorHex: string,
    segs = 10,
    rotX = 0,
    rotZ = 0,
  ) => {
    const raw = new T.CylinderGeometry(rTop, rBot, h, segs)
    tmpPos.set(x, y, z)
    tmpQuat.setFromEuler(new T.Euler(rotX, 0, rotZ))
    tmpMat.compose(tmpPos, tmpQuat, tmpScale)
    raw.applyMatrix4(tmpMat)
    const geom = raw.index ? raw.toNonIndexed() : raw
    if (raw.index) raw.dispose()
    tmpCol.set(colorHex)
    bucket.push({ geom, r: tmpCol.r, g: tmpCol.g, b: tmpCol.b })
  }

  // 1. Flat industrial dark-epoxy concrete factory floor (robots stand directly on y = 0)
  const floorGeo = new T.PlaneGeometry(18, 18)
  floorGeo.rotateX(-Math.PI / 2)
  const floorMat = new T.MeshStandardMaterial({
    color: new T.Color('#111820'),
    roughness: 0.84,
    metalness: 0.12,
  })
  const floor = new T.Mesh(floorGeo, floorMat)
  floor.position.y = -0.001
  floor.userData.isFloorSurface = true
  grp.add(floor)

  // Concrete expansion joint lines across the bay floor (clean hairline grid, 1 draw call)
  const jointPts: number[] = []
  for (let i = -5; i <= 5; i++) {
    const p = i * 0.9
    jointPts.push(-5.4, 0.0004, p, 5.4, 0.0004, p)
    jointPts.push(p, 0.0004, -5.4, p, 0.0004, 5.4)
  }
  const jointGeo = new T.BufferGeometry()
  jointGeo.setAttribute('position', new T.Float32BufferAttribute(jointPts, 3))
  const jointMat = new T.LineBasicMaterial({
    color: new T.Color('#243242'),
    transparent: true,
    opacity: 0.45,
  })
  const joints = new T.LineSegments(jointGeo, jointMat)
  joints.userData.isFloorSurface = true
  grp.add(joints)

  // 2. Flat assembly bay floor markings (muted industrial safety amber corner brackets + steel floor plates)
  const bayW = 0.72
  const bayD = 0.48
  const cornerLen = 0.16
  const stripT = 0.018
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(floorMatteItems, cornerLen, 0.001, stripT, sx * (bayW - cornerLen / 2), 0.0005, sz * bayD, '#b48324')
      addBox(floorMatteItems, stripT, 0.001, cornerLen, sx * bayW, 0.0005, sz * (bayD - cornerLen / 2), '#b48324')
    }
  }
  // Subtle recessed dark steel cable-trench grates flanking the work lane
  for (const sx of [-1, 1]) {
    addBox(floorMetalItems, 0.22, 0.002, 4.8, sx * 1.45, 0.001, -0.3, '#1e2a36')
    for (let z = -2.4; z <= 1.8; z += 0.3) {
      addBox(floorMatteItems, 0.18, 0.0025, 0.03, sx * 1.45, 0.0016, z, '#0b1118')
    }
  }

  // 3. Structural Steel I-Beam Columns & Concrete Footings (left & right factory bay walls)
  const colXs = [-2.55, 2.55]
  const colZs = [-3.3, -1.35, 0.7, 2.65]
  for (const cx of colXs) {
    for (const cz of colZs) {
      // Concrete footing plinth
      addBox(matteItems, 0.34, 0.16, 0.34, cx, 0.08, cz, '#28323e')
      // Yellow-amber industrial safety bumper band at column base
      addBox(matteItems, 0.26, 0.09, 0.26, cx, 0.2, cz, '#a6761f')
      // Steel I-beam web + flanges
      addBox(metalItems, 0.18, 2.85, 0.045, cx, 1.5, cz, '#2c3948')
      addBox(metalItems, 0.04, 2.85, 0.2, cx - 0.08, 1.5, cz, '#354556')
      addBox(metalItems, 0.04, 2.85, 0.2, cx + 0.08, 1.5, cz, '#354556')
    }
    // Longitudinal wall crane runway beams & overhead cable tray
    addBox(metalItems, 0.14, 0.18, 6.6, cx * 0.93, 2.15, -0.3, '#334252')
    addBox(metalItems, 0.12, 0.06, 6.6, cx * 0.96, 1.42, -0.3, '#1f2b38')
    // Industrial conduit pipes along the walls
    addCyl(metalItems, 0.022, 0.022, 6.4, cx * 0.98, 1.15, -0.3, '#475569', 8, Math.PI / 2, 0)
    addCyl(metalItems, 0.016, 0.016, 6.4, cx * 0.98, 1.05, -0.3, '#64748b', 8, Math.PI / 2, 0)
  }

  // 4. Overhead Steel Roof Trusses, Gantry Bridge Crane & Hanging High-Bay LED Lights
  for (const cz of colZs) {
    // Upper horizontal truss girder
    addBox(metalItems, 5.3, 0.14, 0.12, 0, 2.82, cz, '#222d3a')
    // Lower chord
    addBox(metalItems, 5.1, 0.07, 0.08, 0, 2.52, cz, '#2a3746')
    // Diagonal truss struts
    for (let x = -2.1; x <= 2.1; x += 0.7) {
      addBox(metalItems, 0.04, 0.34, 0.05, x, 2.67, cz, '#283544', 0, 0.42)
    }
  }

  // Industrial overhead bridge gantry crane spanning across the bay (muted industrial amber girder)
  const craneZ = -1.65
  addBox(metalItems, 4.85, 0.16, 0.14, 0, 2.28, craneZ, '#9a6d1f')
  addBox(metalItems, 4.85, 0.04, 0.18, 0, 2.36, craneZ, '#2d3a49')
  // Crane hoist trolley + hook housing
  addBox(metalItems, 0.34, 0.2, 0.24, 0.65, 2.12, craneZ, '#222e3b')
  addCyl(metalItems, 0.012, 0.012, 0.32, 0.65, 1.88, craneZ, '#64748b', 6)

  // Hanging linear high-bay LED work lights (housing + crisp emissive light tubes)
  for (const lz of [-2.4, -0.4, 1.5]) {
    for (const lx of [-1.1, 1.1]) {
      addBox(metalItems, 0.92, 0.05, 0.16, lx, 2.46, lz, '#1d2733')
      addBox(emissiveItems, 0.84, 0.025, 0.09, lx, 2.43, lz, '#dbeeff')
    }
  }

  // 5. Rear Factory Wall & Robotics Assembly Workstations (z = -2.5 to -3.6, well behind robot silhouette)
  // Dark ribbed industrial rear wall
  addBox(matteItems, 6.2, 3.1, 0.14, 0, 1.55, -3.55, '#121a24')
  for (let x = -2.7; x <= 2.7; x += 0.45) {
    addBox(metalItems, 0.05, 2.9, 0.04, x, 1.5, -3.47, '#1a2533')
  }
  // Upper rear clerestory glass strip (soft factory daylight accent)
  addBox(emissiveItems, 4.4, 0.26, 0.03, 0, 2.42, -3.46, '#3b6d96')

  // Center Robotics Assembly Workbench & Extrusion Test Gantry
  const benchZ = -2.55
  addBox(metalItems, 1.85, 0.06, 0.72, 0, 0.82, benchZ, '#334155')
  addBox(matteItems, 1.72, 0.015, 0.62, 0, 0.855, benchZ, '#172330') // ESD mat
  for (const lx of [-0.84, 0.84]) {
    for (const lz of [benchZ - 0.3, benchZ + 0.3]) {
      addBox(metalItems, 0.06, 0.8, 0.06, lx, 0.4, lz, '#253140')
    }
  }
  // Workbench lower shelf + power supply & diagnostic monitor
  addBox(metalItems, 1.72, 0.04, 0.6, 0, 0.24, benchZ, '#1e293b')
  addBox(matteItems, 0.42, 0.28, 0.34, -0.45, 0.4, benchZ, '#273444')
  addBox(metalItems, 0.46, 0.28, 0.04, 0.32, 1.08, benchZ - 0.16, '#1e293b')
  addBox(emissiveItems, 0.4, 0.22, 0.015, 0.32, 1.08, benchZ - 0.135, '#1d8fa8') // diagnostic display
  // Workbench overhead aluminum extrusion frame + status LEDs
  for (const lx of [-0.84, 0.84]) {
    addBox(metalItems, 0.045, 0.85, 0.045, lx, 1.25, benchZ - 0.28, '#475569')
  }
  addBox(metalItems, 1.74, 0.045, 0.045, 0, 1.66, benchZ - 0.28, '#475569')
  addBox(emissiveItems, 1.4, 0.02, 0.025, 0, 1.63, benchZ - 0.25, '#cfe8ff')
  // Small industrial status beacons on gantry upright
  addBox(emissiveItems, 0.035, 0.035, 0.035, -0.84, 1.66, benchZ - 0.24, '#22d3ee')
  addBox(emissiveItems, 0.035, 0.035, 0.035, 0.84, 1.66, benchZ - 0.24, '#34d399')

  // Flanking Multi-Tier Steel Parts Storage Racks (left & right of rear bench)
  for (const rx of [-1.72, 1.72]) {
    const rz = -2.62
    for (const ox of [-0.46, 0.46]) {
      for (const oz of [-0.24, 0.24]) {
        addBox(metalItems, 0.045, 1.85, 0.045, rx + ox, 0.925, rz + oz, '#2c3948')
      }
    }
    for (const sy of [0.22, 0.72, 1.22, 1.72]) {
      addBox(metalItems, 0.96, 0.035, 0.52, rx, sy, rz, '#334155')
    }
    // Parts totes & hardware bins on shelves
    addBox(matteItems, 0.34, 0.24, 0.38, rx - 0.22, 0.36, rz, '#1e3a52')
    addBox(matteItems, 0.34, 0.24, 0.38, rx + 0.22, 0.36, rz, '#293544')
    addBox(matteItems, 0.28, 0.22, 0.36, rx - 0.24, 0.85, rz, '#334155')
    addBox(matteItems, 0.28, 0.22, 0.36, rx + 0.2, 0.85, rz, '#8c6320')
    addBox(matteItems, 0.38, 0.26, 0.36, rx, 1.37, rz, '#243242')
  }

  // Side industrial equipment cabinets + yellow safety bollards
  for (const sx of [-1, 1]) {
    addBox(matteItems, 0.48, 1.18, 0.86, sx * 2.18, 0.59, -0.45, '#1b2633')
    addBox(metalItems, 0.03, 1.02, 0.74, sx * 1.93, 0.59, -0.45, '#2b3948')
    addBox(emissiveItems, 0.02, 0.03, 0.14, sx * 1.91, 0.98, -0.45, sx < 0 ? '#22d3ee' : '#f59e0b')
    // Industrial safety bollards protecting bay corners
    addCyl(matteItems, 0.042, 0.046, 0.56, sx * 1.82, 0.28, 0.55, '#9a6e1e', 10)
    addCyl(matteItems, 0.046, 0.046, 0.08, sx * 1.82, 0.44, 0.55, '#17202b', 10)
  }

  // Merge floor detail geometry so it hides cleanly when orbiting underneath the robot
  if (floorMatteItems.length > 0) {
    const floorMatteMesh = new T.Mesh(
      mergeColoredGeometries(T, floorMatteItems),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.8,
        metalness: 0.12,
      }),
    )
    floorMatteMesh.userData.isFloorSurface = true
    grp.add(floorMatteMesh)
  }

  if (floorMetalItems.length > 0) {
    const floorMetalMesh = new T.Mesh(
      mergeColoredGeometries(T, floorMetalItems),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.46,
        metalness: 0.6,
      }),
    )
    floorMetalMesh.userData.isFloorSurface = true
    grp.add(floorMetalMesh)
  }

  // Merge all above-floor architecture buckets into just 3 draw calls!
  if (matteItems.length > 0) {
    const matteMesh = new T.Mesh(
      mergeColoredGeometries(T, matteItems),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.78,
        metalness: 0.14,
      }),
    )
    grp.add(matteMesh)
  }

  if (metalItems.length > 0) {
    const metalMesh = new T.Mesh(
      mergeColoredGeometries(T, metalItems),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.44,
        metalness: 0.62,
      }),
    )
    grp.add(metalMesh)
  }

  if (emissiveItems.length > 0) {
    const emissiveMesh = new T.Mesh(
      mergeColoredGeometries(T, emissiveItems),
      new T.MeshBasicMaterial({ vertexColors: true }),
    )
    grp.add(emissiveMesh)
  }

  return grp
}

function buildPrimitiveGeometry(T: typeof THREEType, spec: LevelPrimitiveSpec): THREEType.BufferGeometry {
  const a = spec.args ?? []
  switch (spec.shape) {
    case 'cylinder':
      return new T.CylinderGeometry(
        a[0] ?? 0.5,
        a[1] ?? a[0] ?? 0.5,
        a[2] ?? 1,
        Math.max(6, Math.min(36, Math.round(a[3] ?? 16))),
      )
    case 'cone':
      return new T.ConeGeometry(
        a[0] ?? 1,
        a[1] ?? 2,
        Math.max(6, Math.min(24, Math.round(a[2] ?? 12))),
      )
    case 'sphere':
      return new T.SphereGeometry(
        a[0] ?? 1,
        Math.max(8, Math.min(20, Math.round(a[1] ?? 14))),
        Math.max(6, Math.min(16, Math.round(a[2] ?? 10))),
      )
    case 'torus':
      return new T.TorusGeometry(
        a[0] ?? 2,
        a[1] ?? 0.35,
        Math.max(6, Math.min(18, Math.round(a[2] ?? 10))),
        Math.max(12, Math.min(48, Math.round(a[3] ?? 24))),
      )
    case 'octahedron':
      return new T.OctahedronGeometry(a[0] ?? 1, Math.max(0, Math.min(2, Math.round(a[1] ?? 0))))
    case 'icosahedron':
      return new T.IcosahedronGeometry(a[0] ?? 1, Math.max(0, Math.min(2, Math.round(a[1] ?? 0))))
    case 'dodecahedron':
      return new T.DodecahedronGeometry(a[0] ?? 1, Math.max(0, Math.min(2, Math.round(a[1] ?? 0))))
    default:
      return new T.BoxGeometry(a[0] ?? 1, a[1] ?? 1, a[2] ?? 1)
  }
}

interface MergeBucketItem {
  geom: THREEType.BufferGeometry
  r: number
  g: number
  b: number
}

function mergeColoredGeometries(
  T: typeof THREEType,
  items: MergeBucketItem[],
): THREEType.BufferGeometry {
  let totalVerts = 0
  for (const item of items) {
    const pos = item.geom.getAttribute('position')
    if (pos) totalVerts += pos.count
  }

  const positions = new Float32Array(totalVerts * 3)
  const normals = new Float32Array(totalVerts * 3)
  const colors = new Float32Array(totalVerts * 3)

  let offset = 0
  for (const item of items) {
    const pos = item.geom.getAttribute('position')
    if (!pos) {
      item.geom.dispose()
      continue
    }
    const norm = item.geom.getAttribute('normal')
    const count = pos.count
    for (let i = 0; i < count; i++) {
      const idx = (offset + i) * 3
      positions[idx] = pos.getX(i)
      positions[idx + 1] = pos.getY(i)
      positions[idx + 2] = pos.getZ(i)
      if (norm) {
        normals[idx] = norm.getX(i)
        normals[idx + 1] = norm.getY(i)
        normals[idx + 2] = norm.getZ(i)
      } else {
        normals[idx] = 0
        normals[idx + 1] = 1
        normals[idx + 2] = 0
      }
      colors[idx] = item.r
      colors[idx + 1] = item.g
      colors[idx + 2] = item.b
    }
    offset += count
    item.geom.dispose()
  }

  const merged = new T.BufferGeometry()
  merged.setAttribute('position', new T.BufferAttribute(positions, 3))
  merged.setAttribute('normal', new T.BufferAttribute(normals, 3))
  merged.setAttribute('color', new T.BufferAttribute(colors, 3))
  merged.computeBoundingSphere()
  return merged
}

/**
 * Builds an ultra-lightweight Three.js environment group from a simulator `.level.json` payload.
 * Merges hundreds of static level primitives into ~6 vertex-colored draw calls for 60 FPS mobile/SBC rendering.
 */
export function buildSimulatorLevelGroup(
  T: typeof THREEType,
  payload: SimulatorLevelPayload,
): THREEType.Group {
  const grp = new T.Group()
  grp.name = `SimLevel_${payload.id}`

  if (payload.useDefaultFloorPlane !== false) {
    const floorGeo = new T.PlaneGeometry(60, 60)
    floorGeo.rotateX(-Math.PI / 2)
    const floorMat = new T.MeshStandardMaterial({
      color: new T.Color('#132030'),
      roughness: 0.88,
      metalness: 0.08,
    })
    const floor = new T.Mesh(floorGeo, floorMat)
    floor.position.y = -0.001
    floor.userData.isFloorSurface = true
    grp.add(floor)
  }

  const buckets = new Map<string, MergeBucketItem[]>()
  const tmpPos = new T.Vector3()
  const tmpQuat = new T.Quaternion()
  const tmpScale = new T.Vector3()
  const tmpMat = new T.Matrix4()
  const tmpColor = new T.Color()

  for (const spec of payload.primitives ?? []) {
    const rawGeom = buildPrimitiveGeometry(T, spec)
    tmpPos.set(spec.pos[0], spec.pos[1], spec.pos[2])
    if (spec.quat) {
      tmpQuat.set(spec.quat[0], spec.quat[1], spec.quat[2], spec.quat[3])
    } else {
      tmpQuat.identity()
    }
    if (spec.scale) {
      tmpScale.set(spec.scale[0], spec.scale[1], spec.scale[2])
    } else {
      tmpScale.set(1, 1, 1)
    }
    tmpMat.compose(tmpPos, tmpQuat, tmpScale)
    rawGeom.applyMatrix4(tmpMat)

    const geom = rawGeom.index ? rawGeom.toNonIndexed() : rawGeom
    if (rawGeom.index) rawGeom.dispose()
    if (spec.flatShading || !geom.getAttribute('normal')) {
      geom.computeVertexNormals()
    }
    geom.computeBoundingBox()
    const isFloorSurface = (geom.boundingBox?.max.y ?? 1) <= 0.035

    const opacity = spec.opacity ?? 1
    const isTransparent = opacity < 0.99
    const emissiveIntensity = spec.emissive ? (spec.emissiveIntensity ?? 0.4) : 0
    const isEmissive = Boolean(spec.emissive && emissiveIntensity > 0.15)
    const isMetal = !isEmissive && (spec.metalness ?? 0.18) >= 0.45

    const layerPrefix = isFloorSurface ? 'floor|' : 'world|'
    let bucketKey: string
    if (isTransparent) {
      bucketKey = `${layerPrefix}trans|${Math.round(opacity * 10)}`
    } else if (isEmissive) {
      bucketKey = `${layerPrefix}emissive`
    } else {
      bucketKey = `${layerPrefix}${isMetal ? 'metal' : 'matte'}`
    }

    if (isEmissive && spec.emissive) {
      tmpColor.set(spec.emissive)
      const boost = Math.min(1.4, 0.75 + emissiveIntensity * 0.45)
      tmpColor.multiplyScalar(boost)
    } else {
      tmpColor.set(spec.color ?? '#94a3b8')
    }

    let list = buckets.get(bucketKey)
    if (!list) {
      list = []
      buckets.set(bucketKey, list)
    }
    list.push({ geom, r: tmpColor.r, g: tmpColor.g, b: tmpColor.b })
  }

  for (const [key, items] of buckets.entries()) {
    if (items.length === 0) continue
    const mergedGeo = mergeColoredGeometries(T, items)
    const isFloorSurface = key.startsWith('floor|')
    const kindKey = key.slice(key.indexOf('|') + 1)
    let mat: THREEType.Material

    if (kindKey === 'emissive') {
      mat = new T.MeshBasicMaterial({ vertexColors: true })
    } else if (kindKey.startsWith('trans|')) {
      const opacity = Number(kindKey.split('|')[1] ?? 7) / 10
      mat = new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.35,
        metalness: 0.15,
        transparent: true,
        opacity,
        depthWrite: false,
      })
    } else {
      mat = new T.MeshStandardMaterial({
        vertexColors: true,
        metalness: kindKey === 'metal' ? 0.58 : 0.14,
        roughness: kindKey === 'metal' ? 0.42 : 0.72,
      })
    }

    const mesh = new T.Mesh(mergedGeo, mat)
    if (isFloorSurface) mesh.userData.isFloorSurface = true
    grp.add(mesh)
  }

  if (payload.water) {
    const waterSize = Math.min(180, payload.water.size ?? 120)
    const waterGeo = new T.PlaneGeometry(waterSize, waterSize)
    waterGeo.rotateX(-Math.PI / 2)
    const waterMat = new T.MeshStandardMaterial({
      color: new T.Color(payload.water.color ?? '#0f1b33'),
      roughness: 0.22,
      metalness: 0.45,
      transparent: true,
      opacity: payload.water.opacity ?? 0.88,
    })
    const water = new T.Mesh(waterGeo, waterMat)
    water.position.y = payload.water.y ?? -0.6
    water.userData.isFloorSurface = true
    grp.add(water)
  }

  // Cap to 2 key point lights for fast mobile/SBC fragment shaders
  for (const lightSpec of (payload.lights ?? []).slice(0, 2)) {
    const pt = new T.PointLight(
      new T.Color(lightSpec.color),
      Math.min(3.8, lightSpec.intensity * 0.65),
      lightSpec.distance ?? 14,
      1.6,
    )
    pt.position.set(lightSpec.pos[0], lightSpec.pos[1], lightSpec.pos[2])
    grp.add(pt)
  }

  return grp
}

export function disposeStageGroup(group: THREEType.Group | null): void {
  if (!group) return
  const disposedGeos = new Set<THREEType.BufferGeometry>()
  const disposedMats = new Set<THREEType.Material>()
  group.traverse(obj => {
    const maybeMesh = obj as THREEType.Mesh | THREEType.LineSegments
    if ('geometry' in maybeMesh && maybeMesh.geometry && !disposedGeos.has(maybeMesh.geometry)) {
      disposedGeos.add(maybeMesh.geometry)
      maybeMesh.geometry.dispose()
    }
    if ('material' in maybeMesh && maybeMesh.material) {
      const mats = Array.isArray(maybeMesh.material) ? maybeMesh.material : [maybeMesh.material]
      for (const m of mats) {
        if (m && !disposedMats.has(m)) {
          disposedMats.add(m)
          m.dispose()
        }
      }
    }
  })
}

/**
 * Smoothly fades a 3D stage environment in/out (e.g., fading the background away during Explode
 * so the user can inspect decoupled robot assembly parts with zero visual distraction).
 * When fadeFactor <= 0.005, hides stageGroup entirely (0 draw calls).
 */
export function applyStageFade(
  group: THREEType.Group | null,
  fadeFactor: number,
  showFloor: boolean,
): void {
  if (!group) return
  const clamped = Math.max(0, Math.min(1, fadeFactor))
  if (clamped <= 0.005) {
    group.visible = false
    return
  }

  group.visible = true
  const isFading = clamped < 0.995
  for (const child of group.children) {
    if (child.userData.isFloorSurface) {
      child.visible = showFloor
    }
    const maybeRenderable = child as THREEType.Mesh | THREEType.LineSegments
    if (!('material' in maybeRenderable) || !maybeRenderable.material) continue
    const mats = Array.isArray(maybeRenderable.material)
      ? maybeRenderable.material
      : [maybeRenderable.material]
    for (const m of mats) {
      if (!m) continue
      if (m.userData.__origStageOpacity === undefined) {
        m.userData.__origStageOpacity = m.opacity
        m.userData.__origStageTransparent = m.transparent
        m.userData.__origStageDepthWrite = m.depthWrite
      }
      const origOpacity = Number(m.userData.__origStageOpacity ?? 1)
      const origTransparent = Boolean(m.userData.__origStageTransparent)
      const origDepthWrite = Boolean(m.userData.__origStageDepthWrite ?? true)

      if (isFading) {
        const nextOpacity = origOpacity * clamped
        if (!m.transparent) {
          m.transparent = true
          m.needsUpdate = true
        }
        m.depthWrite = false
        m.opacity = nextOpacity
      } else {
        if (m.transparent !== origTransparent) {
          m.transparent = origTransparent
          m.needsUpdate = true
        }
        m.depthWrite = origDepthWrite
        m.opacity = origOpacity
      }
    }
  }
}

function isExteriorPart(obj: THREEType.Object3D): boolean {
  let cur: THREEType.Object3D | null = obj
  while (cur) {
    if (cur.name.startsWith('Ext_') || cur.name.startsWith('ExteriorShell')) return true
    cur = cur.parent
  }
  return false
}

function isDisplayPart(obj: THREEType.Object3D): boolean {
  let cur: THREEType.Object3D | null = obj
  while (cur) {
    if (cur.name.includes('_Tex_')) return true
    cur = cur.parent
  }
  return false
}

/**
 * Decouples EVERY individual CAD sub-mesh across V1 (~143 parts), V2 (~159 parts), and V3 (~91 parts)
 * along true 3D radial & architectural layer vectors computed from each part's actual bounding centroid,
 * converted accurately into each mesh parent's local space (handling Meshopt quantized scales).
 */
export function buildExplodeMap(
  T: typeof THREEType,
  instance: THREEType.Group,
  _robotId: 'v1' | 'v2' | 'v3',
): ExplodeEntry[] {
  const entries: ExplodeEntry[] = []
  instance.updateMatrixWorld(true)

  const invInstanceMat = instance.matrixWorld.clone().invert()
  const robotBox = new T.Box3()
  const meshes: THREEType.Mesh[] = []

  instance.traverse(obj => {
    const mesh = obj as THREEType.Mesh
    if (!mesh.isMesh || mesh.userData.isContactShadow || !mesh.geometry) return
    meshes.push(mesh)
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    if (mesh.geometry.boundingBox) {
      const relMat = invInstanceMat.clone().multiply(mesh.matrixWorld)
      const partBox = mesh.geometry.boundingBox.clone().applyMatrix4(relMat)
      robotBox.union(partBox)
    }
  })

  if (robotBox.isEmpty() || meshes.length === 0) return entries

  const robotCenter = robotBox.getCenter(new T.Vector3())
  const robotSize = robotBox.getSize(new T.Vector3())
  const robotRadius = Math.max(0.06, robotSize.length() * 0.5)
  const goldenAngle = 2.399963229728653 // ~137.5 deg for non-overlapping radial stratification

  for (let idx = 0; idx < meshes.length; idx++) {
    const mesh = meshes[idx]
    if (!mesh.parent || !mesh.geometry.boundingBox) continue

    const relMeshMat = invInstanceMat.clone().multiply(mesh.matrixWorld)
    const partBox = mesh.geometry.boundingBox.clone().applyMatrix4(relMeshMat)
    const partCenter = partBox.getCenter(new T.Vector3())
    const partSize = partBox.getSize(new T.Vector3())

    const delta = partCenter.clone().sub(robotCenter)
    const distFromCenter = delta.length()
    const exterior = isExteriorPart(mesh)
    const display = isDisplayPart(mesh)

    // Detect wide symmetric multi-part primitives (e.g., paired brackets/servos in V3)
    const spanRatio = partSize.length() / Math.max(0.01, robotSize.length())
    const isSymmetricWide = distFromCenter < robotRadius * 0.14 && spanRatio > 0.35

    const worldOffset = new T.Vector3()

    if (isSymmetricWide) {
      // Stratify wide symmetric internal sub-assemblies cleanly along vertical Y + subtle Z/X fan
      const normY = (partCenter.y - robotCenter.y) / Math.max(0.02, robotSize.y * 0.5)
      const layerSign = idx % 2 === 0 ? 1 : -1
      const layerStep = ((idx % 7) - 3) * 0.12
      const angle = idx * goldenAngle
      worldOffset.set(
        Math.cos(angle) * robotRadius * 0.14,
        (normY * 0.7 + layerStep + (exterior ? 0.55 : 0.08 * layerSign)) * robotSize.y * 0.9,
        Math.sin(angle) * robotRadius * 0.18,
      )
    } else {
      const dir =
        distFromCenter > 0.002
          ? delta.clone().divideScalar(distFromCenter)
          : new T.Vector3(Math.cos(idx * goldenAngle), 0.35, Math.sin(idx * goldenAngle)).normalize()

      // Proportional radial expansion + guaranteed minimum clearance between nested components
      const normDist = Math.min(1.4, distFromCenter / robotRadius)
      const baseMag = robotRadius * (0.28 + normDist * 0.62)
      const mult = exterior ? 1.48 : display ? 1.38 : 1.0
      worldOffset.copy(dir).multiplyScalar(baseMag * mult)

      // Subtle deterministic micro-fan so co-located fasteners/plates separate cleanly
      const fanAngle = idx * goldenAngle
      const microSpread = robotRadius * 0.075
      worldOffset.x += Math.cos(fanAngle) * microSpread
      worldOffset.z += Math.sin(fanAngle) * microSpread

      // Architectural vertical layering: exterior shells peel higher, lower chassis separates downward
      const normY = (partCenter.y - robotCenter.y) / Math.max(0.02, robotSize.y * 0.5)
      worldOffset.y += normY * robotSize.y * 0.24
      if (exterior) {
        worldOffset.y += robotSize.y * 0.34
      }
      if (display) {
        worldOffset.y += robotSize.y * 0.12
      }
    }

    // Transform instance-space meter offset into mesh.parent's exact local coordinate space
    const relParentMat = invInstanceMat.clone().multiply(mesh.parent.matrixWorld)
    const parentLinear = new T.Matrix3().setFromMatrix4(relParentMat)
    if (Math.abs(parentLinear.determinant()) < 1e-18) continue
    const localOffset = worldOffset.clone().applyMatrix3(parentLinear.invert())

    entries.push({
      obj: mesh,
      restPos: mesh.position.clone(),
      offset: localOffset,
    })
  }

  return entries
}

export function applyExplodeAmount(entries: ExplodeEntry[], amount: number): void {
  const clamped = Math.max(0, Math.min(1, amount))
  for (const entry of entries) {
    entry.obj.position.set(
      entry.restPos.x + entry.offset.x * clamped,
      entry.restPos.y + entry.offset.y * clamped,
      entry.restPos.z + entry.offset.z * clamped,
    )
  }
}
