import * as THREE from 'three'

export const NODE_COUNT = 160

export const STAGE_HUD_LABELS = [
  '01 · COLLECT // RAW ORBITAL CLOUD',
  '02 · CLEAN // STRUCTURED SCHEMA',
  '03 · ANALYZE // STAR SCHEMA CUBE',
  '04 · DECIDE // EXECUTIVE KPI MODEL',
] as const

const MULBERRY_STEP = 0x6d2b79f5
const UINT32_SCALE = 4294967296

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + MULBERRY_STEP) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / UINT32_SCALE
  }
}

export interface DimensionSatellite {
  pivot: THREE.Group
  mesh: THREE.Mesh
  wire: THREE.LineSegments
  orbitRadius: number
  orbitSpeed: number
  baseAngle: number
  tiltX: number
  tiltZ: number
}

export interface KpiBarAsset {
  group: THREE.Group
  mesh: THREE.Mesh
  wire: THREE.LineSegments
  targetHeight: number
  isPeak: boolean
}

export interface DataMorphAssets {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  rootGroup: THREE.Group
  nodeInstanced: THREE.InstancedMesh
  currentPositions: Float32Array
  stageTargets: [Float32Array, Float32Array, Float32Array, Float32Array]
  // Stage 01: Collect inward-streaming connection lines
  collectGroup: THREE.Group
  collectMat: THREE.LineBasicMaterial
  // Stage 02: Clean 3 parallel orthogonal table-grid planes
  cleanGroup: THREE.Group
  cleanMat: THREE.LineBasicMaterial
  // Stage 03: Analyze Star Schema Fact Core + 4 orbiting Dimension polyhedra + rays
  analyzeGroup: THREE.Group
  factCore: THREE.Mesh
  factWire: THREE.LineSegments
  factWireMat: THREE.LineBasicMaterial
  dimSatellites: DimensionSatellite[]
  starRaysGeo: THREE.BufferGeometry
  starRaysMat: THREE.LineBasicMaterial
  // Stage 04: Decide Executive 3D KPI Bar Chart + Base Grid
  decideGroup: THREE.Group
  decideGridMat: THREE.LineBasicMaterial
  kpiBars: KpiBarAsset[]
  dispose: () => void
}

function buildCollectTargets(rng: () => number): Float32Array {
  const out = new Float32Array(NODE_COUNT * 3)
  for (let i = 0; i < NODE_COUNT; i++) {
    const theta = rng() * Math.PI * 2
    const phi = Math.acos(2 * rng() - 1)
    const r = 0.8 + Math.pow(rng(), 0.7) * 1.65
    out[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    out[i * 3 + 1] = r * Math.cos(phi) * 0.78
    out[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  return out
}

function buildCleanTargets(): Float32Array {
  // 3 parallel orthogonal table-grid planes: 54 + 54 + 52 = 160 aligned cells
  const out = new Float32Array(NODE_COUNT * 3)
  const planeYs = [-0.95, 0, 0.95]
  const cols = 9
  const rows = 6
  const xSpan = 2.65
  const zSpan = 1.65

  for (let i = 0; i < NODE_COUNT; i++) {
    const planeIdx = Math.min(2, Math.floor(i / 54))
    const localIdx = i - planeIdx * 54
    const row = Math.floor(localIdx / cols)
    const col = localIdx % cols

    const u = col / (cols - 1) - 0.5
    const v = row / (rows - 1) - 0.5

    out[i * 3] = u * xSpan
    out[i * 3 + 1] = planeYs[planeIdx]
    out[i * 3 + 2] = v * zSpan
  }
  return out
}

function buildAnalyzeTargets(): Float32Array {
  // Nodes form inner core shell + 4 structured dimensional orbital halos
  const out = new Float32Array(NODE_COUNT * 3)
  const anchors: Array<[number, number, number]> = [
    [1.38, 0.42, 0.28],
    [-1.35, 0.54, -0.36],
    [0.45, -0.68, 1.28],
    [-0.62, -0.48, -1.26],
  ]

  for (let i = 0; i < NODE_COUNT; i++) {
    if (i < 32) {
      // Fact core equatorial ring
      const a = (i / 32) * Math.PI * 2
      out[i * 3] = Math.cos(a) * 0.92
      out[i * 3 + 1] = Math.sin(a * 2) * 0.14
      out[i * 3 + 2] = Math.sin(a) * 0.92
    } else {
      const cluster = (i - 32) % 4
      const local = Math.floor((i - 32) / 4)
      const [ax, ay, az] = anchors[cluster]
      const a = (local / 32) * Math.PI * 2
      const ringR = 0.44 + (local % 2) * 0.08
      out[i * 3] = ax + Math.cos(a) * ringR
      out[i * 3 + 1] = ay + Math.sin(a) * ringR * 0.55
      out[i * 3 + 2] = az + Math.sin(a) * ringR
    }
  }
  return out
}

const KPI_BAR_SPECS: ReadonlyArray<{ x: number; z: number; h: number; peak: boolean }> = [
  { x: -1.35, z: 0.25, h: 0.72, peak: false },
  { x: -0.81, z: -0.15, h: 1.05, peak: false },
  { x: -0.27, z: 0.2, h: 1.32, peak: false },
  { x: 0.27, z: -0.12, h: 1.62, peak: false },
  { x: 0.81, z: 0.16, h: 1.98, peak: false },
  { x: 1.35, z: -0.08, h: 2.48, peak: true },
]

function buildDecideTargets(): Float32Array {
  // 160 nodes align cleanly along the hairline base datum grid + ascending bar crests
  const out = new Float32Array(NODE_COUNT * 3)
  const baseY = -1.15

  for (let i = 0; i < NODE_COUNT; i++) {
    if (i < 96) {
      // 12 x 8 hairline base grid ticks
      const gx = i % 12
      const gz = Math.floor(i / 12)
      out[i * 3] = (gx / 11 - 0.5) * 3.2
      out[i * 3 + 1] = baseY
      out[i * 3 + 2] = (gz / 7 - 0.5) * 2.0
    } else {
      // 64 precision crest / column markers rising along the 6 KPI bars
      const local = i - 96
      const bar = KPI_BAR_SPECS[local % KPI_BAR_SPECS.length]
      const tier = Math.floor(local / KPI_BAR_SPECS.length)
      const angle = (tier / 11) * Math.PI * 2
      const yFrac = Math.min(1, 0.25 + (tier / 10) * 0.78)
      out[i * 3] = bar.x + Math.cos(angle) * 0.2
      out[i * 3 + 1] = baseY + bar.h * yFrac
      out[i * 3 + 2] = bar.z + Math.sin(angle) * 0.2
    }
  }
  return out
}

export function createDataMorphScene(): DataMorphAssets {
  const rng = createSeededRandom(731)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1.1, 0.1, 60)
  camera.position.set(0, 0.65, 6.25)
  camera.lookAt(0, 0, 0)

  // Obsidian & Brushed Silver PBR Lighting (tuned for clear separation vs #060608)
  const ambient = new THREE.AmbientLight(0xb8c0ce, 1.2)
  const silverKey = new THREE.DirectionalLight(0xe2e8f0, 3.4)
  silverKey.position.set(-4.5, 5.5, 5.2)
  const titaniumRim = new THREE.DirectionalLight(0xd4c5b0, 2.95)
  titaniumRim.position.set(5.2, -2.5, -3.5)
  const backRim = new THREE.DirectionalLight(0xcbd5e1, 2.1)
  backRim.position.set(-4.0, -3.5, -4.5)
  const topHighlight = new THREE.PointLight(0xf5f5f7, 3.6, 20)
  topHighlight.position.set(1.2, 3.8, 3.8)
  scene.add(ambient, silverKey, titaniumRim, backRim, topHighlight)

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  const disposableGeos: THREE.BufferGeometry[] = []
  const disposableMats: THREE.Material[] = []

  // Stage Target Buffers
  const stageTargets: [Float32Array, Float32Array, Float32Array, Float32Array] = [
    buildCollectTargets(rng),
    buildCleanTargets(),
    buildAnalyzeTargets(),
    buildDecideTargets(),
  ]
  const currentPositions = new Float32Array(stageTargets[0])

  // 160 crisp 3D octahedron data-point nodes (single InstancedMesh draw call)
  const nodeGeo = new THREE.OctahedronGeometry(0.036, 0)
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xf5f5f7,
    roughness: 0.22,
    metalness: 0.85,
  })
  disposableGeos.push(nodeGeo)
  disposableMats.push(nodeMat)

  const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT)
  nodeInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const dummy = new THREE.Object3D()
  const silverCol = new THREE.Color(0xcbd5e1)
  const titaniumCol = new THREE.Color(0xd4c5b0)
  for (let i = 0; i < NODE_COUNT; i++) {
    dummy.position.set(
      currentPositions[i * 3],
      currentPositions[i * 3 + 1],
      currentPositions[i * 3 + 2],
    )
    dummy.updateMatrix()
    nodeInstanced.setMatrixAt(i, dummy.matrix)
    nodeInstanced.setColorAt(i, i % 5 === 0 ? titaniumCol : silverCol)
  }
  nodeInstanced.instanceMatrix.needsUpdate = true
  if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true
  rootGroup.add(nodeInstanced)

  // --------------------------------------------------------------------------
  // Stage 01 Rig: Transient inward-streaming connection lines
  // --------------------------------------------------------------------------
  const collectGroup = new THREE.Group()
  const collectPts: number[] = []
  for (let i = 0; i < 64; i++) {
    const idx = i * 2
    const x = stageTargets[0][idx * 3]
    const y = stageTargets[0][idx * 3 + 1]
    const z = stageTargets[0][idx * 3 + 2]
    collectPts.push(x, y, z, x * 0.22, y * 0.22, z * 0.22)
  }
  const collectGeo = new THREE.BufferGeometry()
  collectGeo.setAttribute('position', new THREE.Float32BufferAttribute(collectPts, 3))
  const collectMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.52,
  })
  disposableGeos.push(collectGeo)
  disposableMats.push(collectMat)
  collectGroup.add(new THREE.LineSegments(collectGeo, collectMat))
  rootGroup.add(collectGroup)

  // --------------------------------------------------------------------------
  // Stage 02 Rig: 3 Parallel Orthogonal Table-Grid Planes
  // --------------------------------------------------------------------------
  const cleanGroup = new THREE.Group()
  const cleanPts: number[] = []
  const planeYs = [-0.95, 0, 0.95]
  const cols = 9
  const rows = 6
  const xSpan = 2.65
  const zSpan = 1.65
  for (const py of planeYs) {
    for (let r = 0; r < rows; r++) {
      const z = (r / (rows - 1) - 0.5) * zSpan
      cleanPts.push(-xSpan * 0.5, py, z, xSpan * 0.5, py, z)
    }
    for (let c = 0; c < cols; c++) {
      const x = (c / (cols - 1) - 0.5) * xSpan
      cleanPts.push(x, py, -zSpan * 0.5, x, py, zSpan * 0.5)
    }
  }
  const cleanGeo = new THREE.BufferGeometry()
  cleanGeo.setAttribute('position', new THREE.Float32BufferAttribute(cleanPts, 3))
  const cleanMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0,
  })
  disposableGeos.push(cleanGeo)
  disposableMats.push(cleanMat)
  cleanGroup.add(new THREE.LineSegments(cleanGeo, cleanMat))
  cleanGroup.scale.setScalar(0.001)
  rootGroup.add(cleanGroup)

  // --------------------------------------------------------------------------
  // Stage 03 Rig: Obsidian Fact Core + 4 Orbiting Dimension Wireframe Polyhedra
  // --------------------------------------------------------------------------
  const analyzeGroup = new THREE.Group()
  const factGeo = new THREE.IcosahedronGeometry(0.66, 1)
  const factMat = new THREE.MeshStandardMaterial({
    color: 0x11131a,
    roughness: 0.24,
    metalness: 0.88,
    flatShading: true,
  })
  const factCore = new THREE.Mesh(factGeo, factMat)
  analyzeGroup.add(factCore)

  const factWireSrc = new THREE.IcosahedronGeometry(0.78, 1)
  const factWireGeo = new THREE.EdgesGeometry(factWireSrc)
  factWireSrc.dispose()
  const factWireMat = new THREE.LineBasicMaterial({
    color: 0xd4c5b0,
    transparent: true,
    opacity: 0,
  })
  const factWire = new THREE.LineSegments(factWireGeo, factWireMat)
  analyzeGroup.add(factWire)
  disposableGeos.push(factGeo, factWireGeo)
  disposableMats.push(factMat, factWireMat)

  const dimCoreGeo = new THREE.OctahedronGeometry(0.24, 0)
  const dimWireSrc = new THREE.OctahedronGeometry(0.35, 0)
  const dimWireGeo = new THREE.EdgesGeometry(dimWireSrc)
  dimWireSrc.dispose()
  disposableGeos.push(dimCoreGeo, dimWireGeo)

  const satSpecs = [
    { r: 1.52, speed: 0.46, angle: 0.3, tiltX: 0.42, tiltZ: 0.18 },
    { r: 1.6, speed: -0.38, angle: 1.9, tiltX: -0.52, tiltZ: 0.35 },
    { r: 1.55, speed: 0.41, angle: 3.4, tiltX: 0.25, tiltZ: -0.48 },
    { r: 1.65, speed: -0.34, angle: 5.0, tiltX: -0.32, tiltZ: -0.28 },
  ]

  const dimSatellites: DimensionSatellite[] = satSpecs.map((spec, idx) => {
    const pivot = new THREE.Group()
    pivot.rotation.set(spec.tiltX, 0, spec.tiltZ)

    const satMat = new THREE.MeshStandardMaterial({
      color: 0x11131a,
      roughness: 0.25,
      metalness: 0.86,
      flatShading: true,
    })
    const satWireMat = new THREE.LineBasicMaterial({
      color: idx === 0 ? 0xd4c5b0 : 0xcbd5e1,
      transparent: true,
      opacity: 0.8,
    })
    disposableMats.push(satMat, satWireMat)

    const mesh = new THREE.Mesh(dimCoreGeo, satMat)
    const wire = new THREE.LineSegments(dimWireGeo, satWireMat)
    mesh.position.set(
      Math.cos(spec.angle) * spec.r,
      0,
      Math.sin(spec.angle) * spec.r,
    )
    wire.position.copy(mesh.position)
    pivot.add(mesh, wire)
    analyzeGroup.add(pivot)

    return {
      pivot,
      mesh,
      wire,
      orbitRadius: spec.r,
      orbitSpeed: spec.speed,
      baseAngle: spec.angle,
      tiltX: spec.tiltX,
      tiltZ: spec.tiltZ,
    }
  })

  // Dynamic Star-Schema rays connecting Fact Core (0,0,0) -> 4 Dimension polyhedra
  const starRaysPositions = new Float32Array(satSpecs.length * 6)
  const starRaysGeo = new THREE.BufferGeometry()
  const starRaysAttr = new THREE.BufferAttribute(starRaysPositions, 3)
  starRaysAttr.setUsage(THREE.DynamicDrawUsage)
  starRaysGeo.setAttribute('position', starRaysAttr)
  const starRaysMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0,
  })
  disposableGeos.push(starRaysGeo)
  disposableMats.push(starRaysMat)
  analyzeGroup.add(new THREE.LineSegments(starRaysGeo, starRaysMat))

  analyzeGroup.scale.setScalar(0.001)
  rootGroup.add(analyzeGroup)

  // --------------------------------------------------------------------------
  // Stage 04 Rig: Executive 3D KPI Bar Chart / Prism + Base Hairline Grid
  // --------------------------------------------------------------------------
  const decideGroup = new THREE.Group()
  const baseY = -1.15
  const gridPts: number[] = []
  for (let gx = 0; gx <= 10; gx++) {
    const x = (gx / 10 - 0.5) * 3.4
    gridPts.push(x, baseY, -1.05, x, baseY, 1.05)
  }
  for (let gz = 0; gz <= 6; gz++) {
    const z = (gz / 6 - 0.5) * 2.1
    gridPts.push(-1.7, baseY, z, 1.7, baseY, z)
  }
  const decideGridGeo = new THREE.BufferGeometry()
  decideGridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3))
  const decideGridMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0,
  })
  disposableGeos.push(decideGridGeo)
  disposableMats.push(decideGridMat)
  decideGroup.add(new THREE.LineSegments(decideGridGeo, decideGridMat))

  const barUnitGeo = new THREE.BoxGeometry(0.36, 1, 0.36)
  const barWireGeo = new THREE.EdgesGeometry(barUnitGeo)
  disposableGeos.push(barUnitGeo, barWireGeo)

  const kpiBars: KpiBarAsset[] = KPI_BAR_SPECS.map((spec) => {
    const group = new THREE.Group()
    group.position.set(spec.x, baseY, spec.z)

    const mat = new THREE.MeshStandardMaterial({
      color: spec.peak ? 0x26211a : 0x11131a,
      roughness: 0.24,
      metalness: 0.86,
      emissive: spec.peak ? 0xd4c5b0 : 0x000000,
      emissiveIntensity: spec.peak ? 0.14 : 0,
    })
    const wireMat = new THREE.LineBasicMaterial({
      color: spec.peak ? 0xd4c5b0 : 0xcbd5e1,
      transparent: true,
      opacity: spec.peak ? 0.94 : 0.58,
    })
    disposableMats.push(mat, wireMat)

    const mesh = new THREE.Mesh(barUnitGeo, mat)
    mesh.position.y = 0.5
    const wire = new THREE.LineSegments(barWireGeo, wireMat)
    wire.position.y = 0.5
    group.add(mesh, wire)
    group.scale.y = 0.001
    decideGroup.add(group)

    return {
      group,
      mesh,
      wire,
      targetHeight: spec.h,
      isPeak: spec.peak,
    }
  })

  decideGroup.scale.setScalar(0.001)
  rootGroup.add(decideGroup)

  return {
    scene,
    camera,
    rootGroup,
    nodeInstanced,
    currentPositions,
    stageTargets,
    collectGroup,
    collectMat,
    cleanGroup,
    cleanMat,
    analyzeGroup,
    factCore,
    factWire,
    factWireMat,
    dimSatellites,
    starRaysGeo,
    starRaysMat,
    decideGroup,
    decideGridMat,
    kpiBars,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose())
      disposableMats.forEach((m) => m.dispose())
    },
  }
}
