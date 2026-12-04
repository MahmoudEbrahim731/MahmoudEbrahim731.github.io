import * as THREE from 'three'

const MULBERRY_INCREMENT = 0x6d2b79f5
const UINT32_SCALE = 4294967296

export const TERRAIN_LINE_VERTEX = `
  attribute float aFade;
  attribute float aDatum;
  uniform vec2 uCursorWorld;
  uniform float uPresence;
  varying float vFade;
  varying float vProx;
  varying float vDatum;
  varying float vHeight;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float d = distance(position.xz, uCursorWorld);
    vProx = uPresence * exp(-(d * d) * 0.095);
    vFade = aFade;
    vDatum = aDatum;
    vHeight = clamp((position.y + 1.2) * 0.45, 0.0, 1.0);
  }
`

export const TERRAIN_LINE_FRAGMENT = `
  varying float vFade;
  varying float vProx;
  varying float vDatum;
  varying float vHeight;

  void main() {
    vec3 silver = vec3(0.886, 0.910, 0.941);
    vec3 titanium = vec3(0.831, 0.773, 0.690);
    vec3 color = mix(silver, titanium, vDatum * 0.85);

    float baseAlpha = vFade * (0.08 + vHeight * 0.075 + vDatum * 0.065);
    float boostAlpha = vProx * (0.28 + vDatum * 0.14) * vFade;
    float alpha = clamp(baseAlpha + boostAlpha, 0.0, 0.48);

    gl_FragColor = vec4(color, alpha);
  }
`

export const TERRAIN_POINT_VERTEX = `
  attribute float aFade;
  attribute float aDatum;
  uniform vec2 uCursorWorld;
  uniform float uPresence;
  uniform float uDpr;
  varying float vFade;
  varying float vProx;
  varying float vDatum;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float d = distance(position.xz, uCursorWorld);
    vProx = uPresence * exp(-(d * d) * 0.11);
    vFade = aFade;
    vDatum = aDatum;

    float baseSize = (1.9 + vProx * 1.9) * uDpr;
    gl_PointSize = clamp(baseSize, 1.5, 6.0);
  }
`

export const TERRAIN_POINT_FRAGMENT = `
  varying float vFade;
  varying float vProx;
  varying float vDatum;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.08, dist);
    vec3 silver = vec3(0.886, 0.910, 0.941);
    vec3 titanium = vec3(0.831, 0.773, 0.690);
    vec3 color = mix(silver, titanium, max(vDatum, vProx * 0.35));

    float alpha = core * vFade * (0.16 + vProx * 0.55);
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.72));
  }
`

/** Deterministic PRNG (Mulberry32) for reproducible topographic phase offsets. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + MULBERRY_INCREMENT) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / UINT32_SCALE
  }
}

export interface TerrainGridData {
  vertCount: number
  cols: number
  rows: number
  widthUnits: number
  depthUnits: number
  gridPositions: Float32Array
  baseU: Float32Array
  baseV: Float32Array
  posAttr: THREE.BufferAttribute
  lineGeo: THREE.BufferGeometry
  nodeIndices: number[]
  nodePositions: Float32Array
  nodePosAttr: THREE.BufferAttribute
  pointsGeo: THREE.BufferGeometry
}

export function createTerrainGrid(mobile: boolean): TerrainGridData {
  const cols = mobile ? 24 : 46
  const rows = mobile ? 16 : 30
  const widthUnits = 22
  const depthUnits = 15

  const vertCount = (rows + 1) * (cols + 1)
  const gridPositions = new Float32Array(vertCount * 3)
  const gridFade = new Float32Array(vertCount)
  const gridDatum = new Float32Array(vertCount)
  const baseU = new Float32Array(vertCount)
  const baseV = new Float32Array(vertCount)

  const datumRowA = Math.floor(rows * 0.42)
  const datumRowB = Math.floor(rows * 0.58)

  for (let r = 0; r <= rows; r++) {
    const vNorm = (r / rows) * 2 - 1
    const zPos = vNorm * (depthUnits * 0.5)
    const isDatum = r === datumRowA || r === datumRowB ? 1.0 : 0.0

    for (let c = 0; c <= cols; c++) {
      const uNorm = (c / cols) * 2 - 1
      const xPos = uNorm * (widthUnits * 0.5)
      const idx = r * (cols + 1) + c

      baseU[idx] = uNorm
      baseV[idx] = vNorm
      gridPositions[idx * 3] = xPos
      gridPositions[idx * 3 + 1] = 0
      gridPositions[idx * 3 + 2] = zPos

      const edge = Math.max(Math.abs(uNorm), Math.abs(vNorm))
      const radialFade = Math.max(0, 1 - Math.pow(edge, 2.25))
      const leftLegibility = mobile
        ? 0.85
        : Math.min(1, Math.max(0.24, (uNorm + 1.05) / 1.15))

      gridFade[idx] = radialFade * leftLegibility
      gridDatum[idx] = isDatum
    }
  }

  const indices: number[] = []
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * (cols + 1) + c
      indices.push(i0, i0 + 1)
    }
  }
  for (let c = 0; c <= cols; c += 2) {
    for (let r = 0; r < rows; r++) {
      const i0 = r * (cols + 1) + c
      indices.push(i0, i0 + (cols + 1))
    }
  }

  const lineGeo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(gridPositions, 3)
  posAttr.setUsage(THREE.DynamicDrawUsage)
  lineGeo.setAttribute('position', posAttr)
  lineGeo.setAttribute('aFade', new THREE.BufferAttribute(gridFade, 1))
  lineGeo.setAttribute('aDatum', new THREE.BufferAttribute(gridDatum, 1))
  lineGeo.setIndex(indices)

  const nodeIndices: number[] = []
  for (let r = 3; r <= rows - 3; r += 4) {
    for (let c = 3; c <= cols - 3; c += 5) {
      nodeIndices.push(r * (cols + 1) + c)
    }
  }

  const nodePositions = new Float32Array(nodeIndices.length * 3)
  const nodeFade = new Float32Array(nodeIndices.length)
  const nodeDatum = new Float32Array(nodeIndices.length)

  nodeIndices.forEach((vIdx, i) => {
    nodePositions[i * 3] = gridPositions[vIdx * 3]
    nodePositions[i * 3 + 1] = 0
    nodePositions[i * 3 + 2] = gridPositions[vIdx * 3 + 2]
    nodeFade[i] = gridFade[vIdx]
    nodeDatum[i] = gridDatum[vIdx]
  })

  const pointsGeo = new THREE.BufferGeometry()
  const nodePosAttr = new THREE.BufferAttribute(nodePositions, 3)
  nodePosAttr.setUsage(THREE.DynamicDrawUsage)
  pointsGeo.setAttribute('position', nodePosAttr)
  pointsGeo.setAttribute('aFade', new THREE.BufferAttribute(nodeFade, 1))
  pointsGeo.setAttribute('aDatum', new THREE.BufferAttribute(nodeDatum, 1))

  return {
    vertCount,
    cols,
    rows,
    widthUnits,
    depthUnits,
    gridPositions,
    baseU,
    baseV,
    posAttr,
    lineGeo,
    nodeIndices,
    nodePositions,
    nodePosAttr,
    pointsGeo,
  }
}
