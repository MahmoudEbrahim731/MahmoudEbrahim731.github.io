import * as THREE from 'three'

export interface ConstellationAssets {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  rootGroup: THREE.Group
  primaryNodes: THREE.Mesh[]
  primaryHalos: THREE.LineSegments[]
  pulseMeshes: THREE.Mesh[]
  pulseSegments: Array<[THREE.Vector3, THREE.Vector3]>
  secondaryLinesMat: THREE.LineBasicMaterial
  spineLinesMat: THREE.LineBasicMaterial
  dispose: () => void
}

const PRIMARY_COORDS: ReadonlyArray<[number, number, number]> = [
  [-2.25, -0.28, 0.24],
  [-0.75, 0.34, -0.18],
  [0.75, -0.16, 0.28],
  [2.25, 0.26, -0.14],
]

const SECONDARY_COORDS: ReadonlyArray<[number, number, number]> = [
  [-2.55, 0.72, -0.45],
  [-1.65, -0.92, -0.35],
  [-1.25, 0.98, 0.42],
  [-0.18, -0.88, 0.52],
  [0.12, 1.02, -0.48],
  [1.22, 0.85, 0.48],
  [1.45, -0.95, -0.38],
  [2.52, -0.62, 0.38],
  [2.15, 1.02, 0.28],
]

const SECONDARY_LINKS: ReadonlyArray<[number, number]> = [
  [0, 4], [0, 5], [0, 6],
  [1, 6], [1, 7], [1, 8],
  [2, 7], [2, 9], [2, 10],
  [3, 9], [3, 11], [3, 12],
  [4, 6], [5, 7], [7, 10], [8, 9], [9, 12], [10, 11],
]

export function createConstellationScene(): ConstellationAssets {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1.35, 0.1, 40)
  camera.position.set(0, 0.15, 7.2)
  camera.lookAt(0, 0, 0)

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  const disposableGeos: THREE.BufferGeometry[] = []
  const disposableMats: THREE.Material[] = []

  const allNodes = [...PRIMARY_COORDS, ...SECONDARY_COORDS].map(
    ([x, y, z]) => new THREE.Vector3(x, y, z),
  )

  // Secondary constellation lattice (low-opacity silver)
  const secondaryPositions: number[] = []
  for (const [a, b] of SECONDARY_LINKS) {
    const va = allNodes[a]
    const vb = allNodes[b]
    secondaryPositions.push(va.x, va.y, va.z, vb.x, vb.y, vb.z)
  }
  const secondaryGeo = new THREE.BufferGeometry()
  secondaryGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(secondaryPositions, 3),
  )
  const secondaryLinesMat = new THREE.LineBasicMaterial({
    color: 0x9a9aa6,
    transparent: true,
    opacity: 0.18,
  })
  disposableGeos.push(secondaryGeo)
  disposableMats.push(secondaryLinesMat)
  rootGroup.add(new THREE.LineSegments(secondaryGeo, secondaryLinesMat))

  // Primary directional workflow spine (Collect -> Clean -> Analyze -> Decide)
  const spinePositions: number[] = []
  const pulseSegments: Array<[THREE.Vector3, THREE.Vector3]> = []
  for (let i = 0; i < PRIMARY_COORDS.length - 1; i++) {
    const a = allNodes[i]
    const b = allNodes[i + 1]
    spinePositions.push(a.x, a.y, a.z, b.x, b.y, b.z)
    pulseSegments.push([a.clone(), b.clone()])
  }
  const spineGeo = new THREE.BufferGeometry()
  spineGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(spinePositions, 3),
  )
  const spineLinesMat = new THREE.LineBasicMaterial({
    color: 0xd4c5b0,
    transparent: true,
    opacity: 0.45,
  })
  disposableGeos.push(spineGeo)
  disposableMats.push(spineLinesMat)
  rootGroup.add(new THREE.LineSegments(spineGeo, spineLinesMat))

  // Secondary star-nodes (low-poly octahedrons)
  const secNodeGeo = new THREE.OctahedronGeometry(0.045, 0)
  const secNodeMat = new THREE.MeshBasicMaterial({
    color: 0x9a9aa6,
    transparent: true,
    opacity: 0.55,
  })
  disposableGeos.push(secNodeGeo)
  disposableMats.push(secNodeMat)
  for (const [x, y, z] of SECONDARY_COORDS) {
    const m = new THREE.Mesh(secNodeGeo, secNodeMat)
    m.position.set(x, y, z)
    rootGroup.add(m)
  }

  // Primary 4 workflow nodes + architectural wireframe halos
  const primaryGeo = new THREE.OctahedronGeometry(0.16, 0)
  const haloSource = new THREE.IcosahedronGeometry(0.28, 0)
  const haloGeo = new THREE.EdgesGeometry(haloSource)
  haloSource.dispose()
  disposableGeos.push(primaryGeo, haloGeo)

  const primaryNodes: THREE.Mesh[] = []
  const primaryHalos: THREE.LineSegments[] = []

  PRIMARY_COORDS.forEach(([x, y, z], idx) => {
    const mat = new THREE.MeshBasicMaterial({
      color: idx === 0 ? 0xd4c5b0 : 0xe2e8f0,
      transparent: true,
      opacity: idx === 0 ? 0.95 : 0.72,
    })
    const haloMat = new THREE.LineBasicMaterial({
      color: idx === 0 ? 0xd4c5b0 : 0xe2e8f0,
      transparent: true,
      opacity: idx === 0 ? 0.8 : 0.24,
    })
    disposableMats.push(mat, haloMat)

    const nodeMesh = new THREE.Mesh(primaryGeo, mat)
    nodeMesh.position.set(x, y, z)
    nodeMesh.userData = { stageIndex: idx }
    rootGroup.add(nodeMesh)
    primaryNodes.push(nodeMesh)

    const halo = new THREE.LineSegments(haloGeo, haloMat)
    halo.position.set(x, y, z)
    rootGroup.add(halo)
    primaryHalos.push(halo)
  })

  // Flowing directional pulses along the 3 spine edges (left -> right)
  const pulseGeo = new THREE.SphereGeometry(0.036, 8, 8)
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xf5f5f7,
    transparent: true,
    opacity: 0.85,
  })
  disposableGeos.push(pulseGeo)
  disposableMats.push(pulseMat)

  const pulseMeshes = pulseSegments.map(([start]) => {
    const pulse = new THREE.Mesh(pulseGeo, pulseMat)
    pulse.position.copy(start)
    rootGroup.add(pulse)
    return pulse
  })

  return {
    scene,
    camera,
    rootGroup,
    primaryNodes,
    primaryHalos,
    pulseMeshes,
    pulseSegments,
    secondaryLinesMat,
    spineLinesMat,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose())
      disposableMats.forEach((m) => m.dispose())
    },
  }
}
