import * as THREE from 'three'

export interface RingHandle {
  orbitPivot: THREE.Group
  ringMat: THREE.MeshStandardMaterial
  baseSpeed: number
}

export interface SculptureSceneAssets {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  sculptureGroup: THREE.Group
  cageMat: THREE.LineBasicMaterial
  ringHandles: RingHandle[]
  dispose: () => void
}

const RING_CONFIGS = [
  {
    radius: 1.62,
    tilt: [0.55, 0.18, 0.12] as const,
    color: 0xe2e8f0,
    speed: 0.48,
    nodeCount: 2,
  },
  {
    radius: 1.88,
    tilt: [-0.72, 0.52, 0.42] as const,
    color: 0xd4c5b0,
    speed: -0.36,
    nodeCount: 2,
  },
  {
    radius: 2.12,
    tilt: [0.22, -0.82, -0.52] as const,
    color: 0x9a9aa6,
    speed: 0.28,
    nodeCount: 3,
  },
]

export function createSculptureScene(): SculptureSceneAssets {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50)
  camera.position.set(0, 0.18, 6.1)
  camera.lookAt(0, 0, 0)

  const ambient = new THREE.AmbientLight(0x9a9aa6, 0.55)
  const silverKeyLight = new THREE.DirectionalLight(0xe2e8f0, 2.5)
  silverKeyLight.position.set(-4.5, 5.2, 4.8)
  const titaniumRimLight = new THREE.DirectionalLight(0xd4c5b0, 2.1)
  titaniumRimLight.position.set(4.8, -3.2, -3.5)
  const topEdgeLight = new THREE.PointLight(0xf5f5f7, 2.8, 16)
  topEdgeLight.position.set(1.6, 3.4, 3.2)
  scene.add(ambient, silverKeyLight, titaniumRimLight, topEdgeLight)

  const sculptureGroup = new THREE.Group()
  scene.add(sculptureGroup)

  const coreGeo = new THREE.IcosahedronGeometry(1.02, 1)
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.26,
    metalness: 0.86,
    flatShading: true,
  })
  sculptureGroup.add(new THREE.Mesh(coreGeo, coreMat))

  const cageSourceGeo = new THREE.IcosahedronGeometry(1.22, 1)
  const cageGeo = new THREE.EdgesGeometry(cageSourceGeo)
  cageSourceGeo.dispose()
  const cageMat = new THREE.LineBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.28,
  })
  sculptureGroup.add(new THREE.LineSegments(cageGeo, cageMat))

  const disposableGeos: THREE.BufferGeometry[] = [coreGeo, cageGeo]
  const disposableMats: THREE.Material[] = [coreMat, cageMat]
  const nodeSharedGeo = new THREE.SphereGeometry(0.042, 14, 14)
  disposableGeos.push(nodeSharedGeo)

  const ringHandles: RingHandle[] = RING_CONFIGS.map((cfg, idx) => {
    const tiltGroup = new THREE.Group()
    tiltGroup.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2])

    const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.0085, 8, 96)
    const ringMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.3,
      metalness: 0.85,
      transparent: true,
      opacity: idx === 0 ? 0.52 : 0.34,
    })
    disposableGeos.push(ringGeo)
    disposableMats.push(ringMat)

    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.rotation.x = Math.PI / 2
    tiltGroup.add(ringMesh)

    const orbitPivot = new THREE.Group()
    for (let n = 0; n < cfg.nodeCount; n++) {
      const angle = (n / cfg.nodeCount) * Math.PI * 2 + idx * 0.9
      const nodeMat = new THREE.MeshStandardMaterial({
        color: n === 0 ? 0xd4c5b0 : 0xf5f5f7,
        roughness: 0.2,
        metalness: 0.9,
        emissive: n === 0 ? 0xd4c5b0 : 0xe2e8f0,
        emissiveIntensity: 0.18,
      })
      disposableMats.push(nodeMat)
      const node = new THREE.Mesh(nodeSharedGeo, nodeMat)
      node.position.set(
        Math.cos(angle) * cfg.radius,
        0,
        Math.sin(angle) * cfg.radius,
      )
      orbitPivot.add(node)
    }

    tiltGroup.add(orbitPivot)
    sculptureGroup.add(tiltGroup)
    return {
      orbitPivot,
      ringMat,
      baseSpeed: cfg.speed,
    }
  })

  return {
    scene,
    camera,
    sculptureGroup,
    cageMat,
    ringHandles,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose())
      disposableMats.forEach((m) => m.dispose())
    },
  }
}
