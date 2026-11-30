import type * as THREEType from 'three'

export interface ExplodeEntry {
  obj: THREEType.Object3D
  restPos: THREEType.Vector3
  offset: THREEType.Vector3
}

interface MergeBucketItem {
  geom: THREEType.BufferGeometry
  r: number
  g: number
  b: number
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * Builds a lightweight procedural industrial factory light-box scene to feed into PMREMGenerator,
 * producing authentic high-bay metallic/satin reflections with zero external HDRI download cost.
 */
export function buildFactoryEnvironmentScene(
  T: typeof THREEType,
): THREEType.Scene {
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

  for (const z of [-4.2, 0, 4.2]) {
    addPanel(7.5, 0.75, 0, 5.2, z, Math.PI / 2, 0, '#e6f3ff', 3.4)
  }
  addPanel(9, 1.3, -6.5, 3.2, 0, 0, Math.PI / 2, '#93c5fd', 1.65)
  addPanel(9, 1.3, 6.5, 3.2, 0, 0, -Math.PI / 2, '#cbd5e1', 1.35)
  addPanel(3.4, 1.4, 4.2, 1.9, -5.8, 0, -0.5, '#fbbf24', 1.25)
  addPanel(3.6, 1.2, -4.4, 1.5, -5.6, 0, 0.5, '#38bdf8', 1.15)
  addPanel(14, 14, 0, -3.5, 0, -Math.PI / 2, 0, '#16222e', 0.45)

  return envScene
}

/**
 * Creates an ultra-cheap procedural radial contact shadow texture (64x64)
 * that grounds robots on any flat floor with zero shadow-map GPU cost.
 */
export function createContactShadowTexture(
  T: typeof THREEType,
): THREEType.CanvasTexture | null {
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

function createStageBucketBuilder(T: typeof THREEType) {
  const matteItems: MergeBucketItem[] = []
  const metalItems: MergeBucketItem[] = []
  const emissiveItems: MergeBucketItem[] = []
  const floorMatteItems: MergeBucketItem[] = []
  const floorMetalItems: MergeBucketItem[] = []
  const tmpMat = new T.Matrix4()
  const tmpPos = new T.Vector3()
  const tmpQuat = new T.Quaternion()
  const tmpScale = new T.Vector3(1, 1, 1)
  const tmpEuler = new T.Euler()
  const tmpCol = new T.Color()

  const pushTransformed = (
    bucket: MergeBucketItem[],
    raw: THREEType.BufferGeometry,
    x: number,
    y: number,
    z: number,
    colorHex: string,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) => {
    tmpPos.set(x, y, z)
    tmpEuler.set(rx, ry, rz)
    tmpQuat.setFromEuler(tmpEuler)
    tmpScale.set(sx, sy, sz)
    tmpMat.compose(tmpPos, tmpQuat, tmpScale)
    raw.applyMatrix4(tmpMat)
    const geom = raw.index ? raw.toNonIndexed() : raw
    if (raw.index) raw.dispose()
    tmpCol.set(colorHex)
    bucket.push({ geom, r: tmpCol.r, g: tmpCol.g, b: tmpCol.b })
  }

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
    rotX = 0,
  ) => {
    pushTransformed(
      bucket,
      new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      colorHex,
      rotX,
      rotY,
      rotZ,
    )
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
    rotY = 0,
  ) => {
    pushTransformed(
      bucket,
      new T.CylinderGeometry(rTop, rBot, h, segs),
      x,
      y,
      z,
      colorHex,
      rotX,
      rotY,
      rotZ,
    )
  }

  const flushToGroup = (
    grp: THREEType.Group,
    opts?: { matteRoughness?: number; matteMetalness?: number },
  ) => {
    const matteRough = opts?.matteRoughness ?? 0.82
    const matteMetal = opts?.matteMetalness ?? 0.1
    if (floorMatteItems.length > 0) {
      const m = new T.Mesh(
        mergeColoredGeometries(T, floorMatteItems),
        new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: matteRough,
          metalness: matteMetal,
        }),
      )
      m.userData.isFloorSurface = true
      grp.add(m)
    }
    if (floorMetalItems.length > 0) {
      const m = new T.Mesh(
        mergeColoredGeometries(T, floorMetalItems),
        new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.46,
          metalness: 0.6,
        }),
      )
      m.userData.isFloorSurface = true
      grp.add(m)
    }
    if (matteItems.length > 0) {
      grp.add(
        new T.Mesh(
          mergeColoredGeometries(T, matteItems),
          new T.MeshStandardMaterial({
            vertexColors: true,
            roughness: matteRough,
            metalness: matteMetal,
          }),
        ),
      )
    }
    if (metalItems.length > 0) {
      grp.add(
        new T.Mesh(
          mergeColoredGeometries(T, metalItems),
          new T.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.44,
            metalness: 0.62,
          }),
        ),
      )
    }
    if (emissiveItems.length > 0) {
      grp.add(
        new T.Mesh(
          mergeColoredGeometries(T, emissiveItems),
          new T.MeshBasicMaterial({
            vertexColors: true,
            color: new T.Color(1.42, 1.42, 1.42),
          }),
        ),
      )
    }
  }

  const addBokehGlints = (
    count: number,
    minR: number,
    maxR: number,
    minY: number,
    maxY: number,
    size: number,
    palette: readonly string[],
    rng: () => number,
  ) => {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + rng() * 0.45
      const rad = minR + rng() * (maxR - minR)
      const y = minY + rng() * (maxY - minY)
      const s = size * (0.65 + rng() * 0.7)
      const hex = palette[i % palette.length]
      addBox(
        emissiveItems,
        s,
        s,
        s,
        Math.cos(ang) * rad,
        y,
        Math.sin(ang) * rad,
        hex,
        ang,
        ang * 0.6,
      )
    }
  }

  return {
    matteItems,
    metalItems,
    emissiveItems,
    floorMatteItems,
    floorMetalItems,
    addBox,
    addCyl,
    addBokehGlints,
    flushToGroup,
  }
}

/**
 * Builds a grounded 3D-generated Robotics Factory & Assembly Bay environment.
 */
export function buildFactoryBayStage(T: typeof THREEType): THREEType.Group {
  const grp = new T.Group()
  grp.name = 'FactoryBayStage'
  const b = createStageBucketBuilder(T)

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

  const bayW = 0.72
  const bayD = 0.48
  const cornerLen = 0.16
  const stripT = 0.018
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.addBox(
        b.floorMatteItems,
        cornerLen,
        0.001,
        stripT,
        sx * (bayW - cornerLen / 2),
        0.0005,
        sz * bayD,
        '#b48324',
      )
      b.addBox(
        b.floorMatteItems,
        stripT,
        0.001,
        cornerLen,
        sx * bayW,
        0.0005,
        sz * (bayD - cornerLen / 2),
        '#b48324',
      )
    }
  }
  for (const sx of [-1, 1]) {
    b.addBox(
      b.floorMetalItems,
      0.22,
      0.002,
      4.8,
      sx * 1.45,
      0.001,
      -0.3,
      '#1e2a36',
    )
    for (let z = -2.4; z <= 1.8; z += 0.3) {
      b.addBox(
        b.floorMatteItems,
        0.18,
        0.0025,
        0.03,
        sx * 1.45,
        0.0016,
        z,
        '#0b1118',
      )
    }
  }

  const colXs = [-2.55, 2.55]
  const colZs = [-3.3, -1.35, 0.7, 2.65]
  for (const cx of colXs) {
    for (const cz of colZs) {
      b.addBox(b.matteItems, 0.34, 0.16, 0.34, cx, 0.08, cz, '#28323e')
      b.addBox(b.matteItems, 0.26, 0.09, 0.26, cx, 0.2, cz, '#a6761f')
      b.addBox(b.metalItems, 0.18, 2.85, 0.045, cx, 1.5, cz, '#2c3948')
      b.addBox(b.metalItems, 0.04, 2.85, 0.2, cx - 0.08, 1.5, cz, '#354556')
      b.addBox(b.metalItems, 0.04, 2.85, 0.2, cx + 0.08, 1.5, cz, '#354556')
    }
    b.addBox(b.metalItems, 0.14, 0.18, 6.6, cx * 0.93, 2.15, -0.3, '#334252')
    b.addBox(b.metalItems, 0.12, 0.06, 6.6, cx * 0.96, 1.42, -0.3, '#1f2b38')
    b.addCyl(
      b.metalItems,
      0.022,
      0.022,
      6.4,
      cx * 0.98,
      1.15,
      -0.3,
      '#475569',
      8,
      Math.PI / 2,
      0,
    )
    b.addCyl(
      b.metalItems,
      0.016,
      0.016,
      6.4,
      cx * 0.98,
      1.05,
      -0.3,
      '#64748b',
      8,
      Math.PI / 2,
      0,
    )
  }

  for (const cz of colZs) {
    b.addBox(b.metalItems, 5.3, 0.14, 0.12, 0, 2.82, cz, '#222d3a')
    b.addBox(b.metalItems, 5.1, 0.07, 0.08, 0, 2.52, cz, '#2a3746')
    for (let x = -2.1; x <= 2.1; x += 0.7) {
      b.addBox(b.metalItems, 0.04, 0.34, 0.05, x, 2.67, cz, '#283544', 0, 0.42)
    }
  }

  const craneZ = -1.65
  b.addBox(b.metalItems, 4.85, 0.16, 0.14, 0, 2.28, craneZ, '#9a6d1f')
  b.addBox(b.metalItems, 4.85, 0.04, 0.18, 0, 2.36, craneZ, '#2d3a49')
  b.addBox(b.metalItems, 0.34, 0.2, 0.24, 0.65, 2.12, craneZ, '#222e3b')
  b.addCyl(b.metalItems, 0.012, 0.012, 0.32, 0.65, 1.88, craneZ, '#64748b', 6)

  for (const lz of [-2.4, -0.4, 1.5]) {
    for (const lx of [-1.1, 1.1]) {
      b.addBox(b.metalItems, 0.92, 0.05, 0.16, lx, 2.46, lz, '#1d2733')
      b.addBox(b.emissiveItems, 0.84, 0.025, 0.09, lx, 2.43, lz, '#dbeeff')
    }
  }

  b.addBox(b.matteItems, 6.2, 3.1, 0.14, 0, 1.55, -3.55, '#121a24')
  for (let x = -2.7; x <= 2.7; x += 0.45) {
    b.addBox(b.metalItems, 0.05, 2.9, 0.04, x, 1.5, -3.47, '#1a2533')
  }
  b.addBox(b.emissiveItems, 4.4, 0.26, 0.03, 0, 2.42, -3.46, '#3b6d96')

  const benchZ = -2.55
  b.addBox(b.metalItems, 1.85, 0.06, 0.72, 0, 0.82, benchZ, '#334155')
  b.addBox(b.matteItems, 1.72, 0.015, 0.62, 0, 0.855, benchZ, '#172330')
  for (const lx of [-0.84, 0.84]) {
    for (const lz of [benchZ - 0.3, benchZ + 0.3]) {
      b.addBox(b.metalItems, 0.06, 0.8, 0.06, lx, 0.4, lz, '#253140')
    }
  }
  b.addBox(b.metalItems, 1.72, 0.04, 0.6, 0, 0.24, benchZ, '#1e293b')
  b.addBox(b.matteItems, 0.42, 0.28, 0.34, -0.45, 0.4, benchZ, '#273444')
  b.addBox(b.metalItems, 0.46, 0.28, 0.04, 0.32, 1.08, benchZ - 0.16, '#1e293b')
  b.addBox(
    b.emissiveItems,
    0.4,
    0.22,
    0.015,
    0.32,
    1.08,
    benchZ - 0.135,
    '#1d8fa8',
  )
  for (const lx of [-0.84, 0.84]) {
    b.addBox(
      b.metalItems,
      0.045,
      0.85,
      0.045,
      lx,
      1.25,
      benchZ - 0.28,
      '#475569',
    )
  }
  b.addBox(b.metalItems, 1.74, 0.045, 0.045, 0, 1.66, benchZ - 0.28, '#475569')
  b.addBox(b.emissiveItems, 1.4, 0.02, 0.025, 0, 1.63, benchZ - 0.25, '#cfe8ff')
  b.addBox(
    b.emissiveItems,
    0.035,
    0.035,
    0.035,
    -0.84,
    1.66,
    benchZ - 0.24,
    '#22d3ee',
  )
  b.addBox(
    b.emissiveItems,
    0.035,
    0.035,
    0.035,
    0.84,
    1.66,
    benchZ - 0.24,
    '#34d399',
  )

  for (const rx of [-1.72, 1.72]) {
    const rz = -2.62
    for (const ox of [-0.46, 0.46]) {
      for (const oz of [-0.24, 0.24]) {
        b.addBox(
          b.metalItems,
          0.045,
          1.85,
          0.045,
          rx + ox,
          0.925,
          rz + oz,
          '#2c3948',
        )
      }
    }
    for (const sy of [0.22, 0.72, 1.22, 1.72]) {
      b.addBox(b.metalItems, 0.96, 0.035, 0.52, rx, sy, rz, '#334155')
    }
    b.addBox(b.matteItems, 0.34, 0.24, 0.38, rx - 0.22, 0.36, rz, '#1e3a52')
    b.addBox(b.matteItems, 0.34, 0.24, 0.38, rx + 0.22, 0.36, rz, '#293544')
    b.addBox(b.matteItems, 0.28, 0.22, 0.36, rx - 0.24, 0.85, rz, '#334155')
    b.addBox(b.matteItems, 0.28, 0.22, 0.36, rx + 0.2, 0.85, rz, '#8c6320')
    b.addBox(b.matteItems, 0.38, 0.26, 0.36, rx, 1.37, rz, '#243242')
  }

  for (const sx of [-1, 1]) {
    b.addBox(b.matteItems, 0.48, 1.18, 0.86, sx * 2.18, 0.59, -0.45, '#1b2633')
    b.addBox(b.metalItems, 0.03, 1.02, 0.74, sx * 1.93, 0.59, -0.45, '#2b3948')
    b.addBox(
      b.emissiveItems,
      0.02,
      0.03,
      0.14,
      sx * 1.91,
      0.98,
      -0.45,
      sx < 0 ? '#22d3ee' : '#f59e0b',
    )
    b.addCyl(
      b.matteItems,
      0.042,
      0.046,
      0.56,
      sx * 1.82,
      0.28,
      0.55,
      '#9a6e1e',
      10,
    )
    b.addCyl(
      b.matteItems,
      0.046,
      0.046,
      0.08,
      sx * 1.82,
      0.44,
      0.55,
      '#17202b',
      10,
    )
  }

  const factoryRng = createSeededRng(20260401)
  b.addBokehGlints(
    18,
    2.6,
    4.6,
    0.35,
    2.2,
    0.028,
    ['#38bdf8', '#fbbf24', '#34d399', '#e0f2fe'],
    factoryRng,
  )
  b.flushToGroup(grp, { matteRoughness: 0.78, matteMetalness: 0.14 })
  return grp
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

export function disposeStageGroup(group: THREEType.Group | null): void {
  if (!group) return
  const disposedGeos = new Set<THREEType.BufferGeometry>()
  const disposedMats = new Set<THREEType.Material>()
  group.traverse(obj => {
    const maybeMesh = obj as THREEType.Mesh | THREEType.LineSegments
    if (
      'geometry' in maybeMesh &&
      maybeMesh.geometry &&
      !disposedGeos.has(maybeMesh.geometry)
    ) {
      disposedGeos.add(maybeMesh.geometry)
      maybeMesh.geometry.dispose()
    }
    if ('material' in maybeMesh && maybeMesh.material) {
      const mats = Array.isArray(maybeMesh.material)
        ? maybeMesh.material
        : [maybeMesh.material]
      for (const m of mats) {
        if (m && !disposedMats.has(m)) {
          disposedMats.add(m)
          m.dispose()
        }
      }
    }
  })
}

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
    if (cur.name.startsWith('Ext_') || cur.name.startsWith('ExteriorShell'))
      return true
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
  const goldenAngle = 2.399963229728653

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

    const spanRatio = partSize.length() / Math.max(0.01, robotSize.length())
    const isSymmetricWide =
      distFromCenter < robotRadius * 0.14 && spanRatio > 0.35

    const worldOffset = new T.Vector3()

    if (isSymmetricWide) {
      const normY =
        (partCenter.y - robotCenter.y) / Math.max(0.02, robotSize.y * 0.5)
      const layerSign = idx % 2 === 0 ? 1 : -1
      const layerStep = ((idx % 7) - 3) * 0.12
      const angle = idx * goldenAngle
      worldOffset.set(
        Math.cos(angle) * robotRadius * 0.14,
        (normY * 0.7 + layerStep + (exterior ? 0.55 : 0.08 * layerSign)) *
          robotSize.y *
          0.9,
        Math.sin(angle) * robotRadius * 0.18,
      )
    } else {
      const dir =
        distFromCenter > 0.002
          ? delta.clone().divideScalar(distFromCenter)
          : new T.Vector3(
              Math.cos(idx * goldenAngle),
              0.35,
              Math.sin(idx * goldenAngle),
            ).normalize()

      const normDist = Math.min(1.4, distFromCenter / robotRadius)
      const baseMag = robotRadius * (0.28 + normDist * 0.62)
      const mult = exterior ? 1.48 : display ? 1.38 : 1.0
      worldOffset.copy(dir).multiplyScalar(baseMag * mult)

      const fanAngle = idx * goldenAngle
      const microSpread = robotRadius * 0.075
      worldOffset.x += Math.cos(fanAngle) * microSpread
      worldOffset.z += Math.sin(fanAngle) * microSpread

      const normY =
        (partCenter.y - robotCenter.y) / Math.max(0.02, robotSize.y * 0.5)
      worldOffset.y += normY * robotSize.y * 0.24
      if (exterior) {
        worldOffset.y += robotSize.y * 0.34
      }
      if (display) {
        worldOffset.y += robotSize.y * 0.12
      }
    }

    const relParentMat = invInstanceMat
      .clone()
      .multiply(mesh.parent.matrixWorld)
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

export function applyExplodeAmount(
  entries: ExplodeEntry[],
  amount: number,
): void {
  const clamped = Math.max(0, Math.min(1, amount))
  for (const entry of entries) {
    entry.obj.position.set(
      entry.restPos.x + entry.offset.x * clamped,
      entry.restPos.y + entry.offset.y * clamped,
      entry.restPos.z + entry.offset.z * clamped,
    )
  }
}

/**
 * Assigns stage renderables to layer 1 while enabling all layers on stage lights,
 * allowing a lightweight defocused stage pass (layer 1) followed by a native MSAA
 * robot foreground pass (layer 0) without losing stage point lights on the robots.
 */
export function assignStageLayers(group: THREEType.Group | null): void {
  if (!group) return
  group.traverse(obj => {
    if ((obj as THREEType.Light).isLight) {
      obj.layers.enableAll()
    } else if ('isMesh' in obj || 'isLine' in obj) {
      obj.layers.set(1)
    }
  })
}

export interface StageBokehCompositor {
  setSize: (pixelWidth: number, pixelHeight: number, isMobile?: boolean) => void
  renderStageWithBokeh: (
    renderer: THREEType.WebGLRenderer,
    scene: THREEType.Scene,
    camera: THREEType.PerspectiveCamera,
    focusDist: number,
    exposure: number,
  ) => void
  dispose: () => void
}

/**
 * Ultra-lightweight optical distance-bokeh compositor:
 * Renders the background stage (layer 1) at reduced resolution (0.6x on mobile, 0.7x on desktop)
 * into a hardware DepthTexture + HDR HalfFloat (with automatic RGBA8 fallback on budget mobile GPUs),
 * skips the blur loop completely on sharp near-floor pixels, and uses an 8-tap (mobile) / 14-tap (desktop)
 * Golden-Angle Vogel spiral disc kernel in the distance while keeping foreground robots (layer 0) in native MSAA.
 */
export function createStageBokehCompositor(
  T: typeof THREEType,
  renderer: THREEType.WebGLRenderer,
  pixelWidth: number,
  pixelHeight: number,
  initialMobile = false,
): StageBokehCompositor {
  let mobileMode = initialMobile
  const getScale = () => (mobileMode ? 0.6 : 0.7)
  const calcDim = (px: number) => Math.max(128, Math.round(px * getScale()))
  let bw = calcDim(pixelWidth)
  let bh = calcDim(pixelHeight)

  const supportsHalfFloat = Boolean(
    renderer.extensions.get('EXT_color_buffer_half_float') ||
      renderer.extensions.get('EXT_color_buffer_float'),
  )

  const depthTex = new T.DepthTexture(bw, bh, T.UnsignedIntType)
  depthTex.minFilter = T.NearestFilter
  depthTex.magFilter = T.NearestFilter

  const rt = new T.WebGLRenderTarget(bw, bh, {
    type: supportsHalfFloat ? T.HalfFloatType : T.UnsignedByteType,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: true,
    stencilBuffer: false,
    depthTexture: depthTex,
  })

  const quadScene = new T.Scene()
  const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadGeo = new T.PlaneGeometry(2, 2)

  const uniforms = {
    tColor: { value: rt.texture },
    tDepth: { value: depthTex },
    uAspect: { value: bw / bh },
    uNear: { value: 0.01 },
    uFar: { value: 28.0 },
    uFocusStart: { value: 2.0 },
    uFocusFull: { value: 8.5 },
    uMaxRadiusUv: { value: 0.013 },
    uExposure: { value: 1.08 },
    uTapCount: { value: mobileMode ? 8 : 14 },
  }

  const quadMat = new T.ShaderMaterial({
    glslVersion: T.GLSL3,
    uniforms,
    depthTest: false,
    depthWrite: true,
    blending: T.NoBlending,
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D tColor;
      uniform sampler2D tDepth;
      uniform float uAspect;
      uniform float uNear;
      uniform float uFar;
      uniform float uFocusStart;
      uniform float uFocusFull;
      uniform float uMaxRadiusUv;
      uniform float uExposure;
      uniform int uTapCount;
      in vec2 vUv;
      out vec4 outColor;

      float linearizeDepth(float d) {
        float zNdc = d * 2.0 - 1.0;
        return (2.0 * uNear * uFar) / max(1e-5, uFar + uNear - zNdc * (uFar - uNear));
      }

      vec3 rrtAndOdtFit(vec3 v) {
        vec3 a = v * (v + 0.0245786) - 0.000090537;
        vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
        return a / b;
      }

      vec3 acesFilmic(vec3 col) {
        const mat3 inMat = mat3(
          vec3(0.59719, 0.07600, 0.02840),
          vec3(0.35458, 0.90834, 0.13383),
          vec3(0.04823, 0.01566, 0.83777)
        );
        const mat3 outMat = mat3(
          vec3( 1.60475, -0.10208, -0.00327),
          vec3(-0.53108,  1.10813, -0.07276),
          vec3(-0.07367, -0.00605,  1.07602)
        );
        col *= uExposure / 0.6;
        col = inMat * col;
        col = rrtAndOdtFit(col);
        col = outMat * col;
        return clamp(col, 0.0, 1.0);
      }

      vec3 linearToSrgb(vec3 c) {
        vec3 lo = c * 12.92;
        vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
        return mix(lo, hi, step(vec3(0.0031308), c));
      }

      void main() {
        float rawD = texture(tDepth, vUv).r;
        gl_FragDepth = rawD;
        vec3 centerCol = texture(tColor, vUv).rgb;
        float linD = linearizeDepth(rawD);
        float centerCoc = smoothstep(uFocusStart, uFocusFull, linD);

        // Fast-path early exit for in-focus floor/foreground pixels (~40-50% of viewport):
        // 1 color read + 1 depth read instead of running the spiral blur kernel.
        if (centerCoc <= 0.02) {
          outColor = vec4(linearToSrgb(acesFilmic(centerCol)), 1.0);
          return;
        }

        float rad = mix(0.00075, uMaxRadiusUv, centerCoc);
        vec2 radScale = vec2(rad / max(0.35, uAspect), rad);
        float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
        vec3 accum = centerCol;
        float totalW = 1.0;
        float invMax = 1.0 / (float(uTapCount) + 0.5);
        const float GOLDEN_ANGLE = 2.39996323;
        for (int i = 1; i <= 14; i++) {
          if (i > uTapCount) break;
          float fi = float(i);
          float rNorm = sqrt(fi * invMax);
          float theta = fi * GOLDEN_ANGLE + jitter;
          vec2 sampleUv = clamp(vUv + vec2(cos(theta), sin(theta)) * rNorm * radScale, vec2(0.001), vec2(0.999));
          float sRawD = texture(tDepth, sampleUv).r;
          float sCoc = smoothstep(uFocusStart, uFocusFull, linearizeDepth(sRawD));
          vec3 sCol = texture(tColor, sampleUv).rgb;
          float luma = dot(sCol, vec3(0.2126, 0.7152, 0.0722));
          float bokehBoost = 1.0 + 1.65 * smoothstep(0.55, 2.1, luma) * sCoc;
          float depthGate = centerCoc < 0.06 ? 1.0 : mix(0.12, 1.0, sCoc);
          float w = depthGate * bokehBoost;
          accum += sCol * w;
          totalW += w;
        }
        accum /= totalW;

        outColor = vec4(linearToSrgb(acesFilmic(accum)), 1.0);
      }
    `,
  })

  const quadMesh = new T.Mesh(quadGeo, quadMat)
  quadMesh.frustumCulled = false
  quadScene.add(quadMesh)

  return {
    setSize(nextPixelW: number, nextPixelH: number, nextMobile?: boolean) {
      if (nextMobile !== undefined) {
        mobileMode = nextMobile
        uniforms.uTapCount.value = mobileMode ? 8 : 14
      }
      bw = calcDim(nextPixelW)
      bh = calcDim(nextPixelH)
      rt.setSize(bw, bh)
      uniforms.uAspect.value = bw / bh
    },
    renderStageWithBokeh(activeRenderer, scene, camera, focusDist, exposure) {
      const prevAutoClear = activeRenderer.autoClear
      activeRenderer.autoClear = true
      camera.layers.set(1)
      activeRenderer.setRenderTarget(rt)
      activeRenderer.render(scene, camera)

      uniforms.uNear.value = camera.near
      uniforms.uFar.value = camera.far
      // Keep the floor immediately under and around the robots sharp,
      // then smoothly defocus midground and distant scenery into soft optical bokeh.
      uniforms.uFocusStart.value = focusDist + 1.38
      uniforms.uFocusFull.value = focusDist + 6.8
      uniforms.uExposure.value = exposure

      activeRenderer.setRenderTarget(null)
      activeRenderer.clear(true, true, false)
      activeRenderer.render(quadScene, quadCam)
      camera.layers.set(0)
      activeRenderer.autoClear = prevAutoClear
    },
    dispose() {
      rt.dispose()
      depthTex.dispose()
      quadGeo.dispose()
      quadMat.dispose()
    },
  }
}
