import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import {
  createSeededRandom,
  createTerrainGrid,
  TERRAIN_LINE_FRAGMENT,
  TERRAIN_LINE_VERTEX,
  TERRAIN_POINT_FRAGMENT,
  TERRAIN_POINT_VERTEX,
} from '../lib/terrainShaders'

const MS_TO_SECONDS = 1000

interface HeroTerrain3DProps {
  className?: string
  seed?: number
}

/**
 * 3D perspective wireframe terrain & micro-vertex topography rendered with Three.js.
 * Tilts smoothly in 3D with damped mouse parallax and gently undulates with scroll depth.
 */
export function HeroTerrain3D({ className = '', seed = 731 }: HeroTerrain3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const rng = createSeededRandom(seed)
    const phaseA = rng() * Math.PI * 2
    const phaseB = rng() * Math.PI * 2
    const phaseC = rng() * Math.PI * 2

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)')
    const isMobile = () => coarsePointerQuery.matches || window.innerWidth < 768

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 5.4, 12.2)
    camera.lookAt(0.9, -0.3, 0)

    const terrainGroup = new THREE.Group()
    terrainGroup.position.set(1.9, -0.55, 0)
    terrainGroup.rotation.x = 0.08
    terrainGroup.rotation.y = -0.22
    scene.add(terrainGroup)

    const grid = createTerrainGrid(isMobile())

    const lineUniforms = {
      uCursorWorld: { value: new THREE.Vector2(0, 0) },
      uPresence: { value: 0 },
    }
    const lineMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_LINE_VERTEX,
      fragmentShader: TERRAIN_LINE_FRAGMENT,
      uniforms: lineUniforms,
      transparent: true,
      depthWrite: false,
    })
    terrainGroup.add(new THREE.LineSegments(grid.lineGeo, lineMat))

    const pointUniforms = {
      uCursorWorld: { value: new THREE.Vector2(0, 0) },
      uPresence: { value: 0 },
      uDpr: { value: 1 },
    }
    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_POINT_VERTEX,
      fragmentShader: TERRAIN_POINT_FRAGMENT,
      uniforms: pointUniforms,
      transparent: true,
      depthWrite: false,
    })
    terrainGroup.add(new THREE.Points(grid.pointsGeo, pointsMat))

    const pointer = {
      targetNx: 0.25,
      targetNy: 0,
      nx: 0.25,
      ny: 0,
      vx: 0,
      vy: 0,
      presence: 0,
      targetPresence: 0,
      scrollRatio: 0,
    }

    let rafId: number | null = null
    let isVisible = true
    let isDocVisible = document.visibilityState === 'visible'
    let elapsed = 0.9
    let lastTs = 0

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      pointUniforms.uDpr.value = dpr
    }

    const updateTerrain = (t: number) => {
      const scrollPhase = pointer.scrollRatio * 1.4
      const cursorU = pointer.nx * (grid.widthUnits * 0.45)
      const cursorV = -pointer.ny * (grid.depthUnits * 0.45)

      lineUniforms.uCursorWorld.value.set(cursorU, cursorV)
      lineUniforms.uPresence.value = pointer.presence
      pointUniforms.uCursorWorld.value.set(cursorU, cursorV)
      pointUniforms.uPresence.value = pointer.presence

      for (let i = 0; i < grid.vertCount; i++) {
        const u = grid.baseU[i]
        const v = grid.baseV[i]
        const x = grid.gridPositions[i * 3]
        const z = grid.gridPositions[i * 3 + 2]

        const w1 =
          Math.sin(u * 3.1 + t * 0.42 + scrollPhase + phaseA) *
          Math.cos(v * 2.6 - t * 0.3 + phaseB)
        const w2 = Math.sin((u + v) * 4.2 - t * 0.24 + phaseC) * 0.45
        const w3 = Math.cos((u - v) * 5.8 + t * 0.18) * 0.16
        let y = (w1 * 0.62 + w2 + w3) * 0.88

        if (pointer.presence > 0.005) {
          const dx = x - cursorU
          const dz = z - cursorV
          const dSq = dx * dx + dz * dz
          const dist = Math.sqrt(dSq)
          const env = Math.exp(-dSq * 0.11) * pointer.presence
          y += env * (Math.cos(dist * 1.45 - t * 1.35) * 0.45 + 0.55) * 0.85
        }

        grid.gridPositions[i * 3 + 1] = y
      }
      grid.posAttr.needsUpdate = true

      for (let i = 0; i < grid.nodeIndices.length; i++) {
        const vIdx = grid.nodeIndices[i]
        grid.nodePositions[i * 3 + 1] = grid.gridPositions[vIdx * 3 + 1] + 0.015
      }
      grid.nodePosAttr.needsUpdate = true

      const tiltScale = isMobile() ? 0 : 1
      terrainGroup.rotation.y = -0.22 + pointer.nx * 0.08 * tiltScale
      terrainGroup.rotation.x = 0.08 + pointer.ny * 0.055 * tiltScale + pointer.scrollRatio * 0.14
      terrainGroup.position.y = -0.55 - pointer.scrollRatio * 0.65
    }

    const renderFrame = (t: number) => {
      updateTerrain(t)
      renderer.render(scene, camera)
    }

    const tick = (timestamp: number) => {
      if (!isVisible || !isDocVisible || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      if (!lastTs) lastTs = timestamp
      const dt = Math.min(0.032, Math.max(0.001, (timestamp - lastTs) / MS_TO_SECONDS))
      lastTs = timestamp

      const stiffness = 85
      const damping = 14
      const ax = (pointer.targetNx - pointer.nx) * stiffness - pointer.vx * damping
      const ay = (pointer.targetNy - pointer.ny) * stiffness - pointer.vy * damping
      pointer.vx += ax * dt
      pointer.vy += ay * dt
      pointer.nx += pointer.vx * dt
      pointer.ny += pointer.vy * dt
      pointer.presence += (pointer.targetPresence - pointer.presence) * Math.min(1, dt * 6)

      elapsed += dt * (isMobile() ? 0.35 : 0.72)
      renderFrame(elapsed)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotionQuery.matches) {
        renderFrame(elapsed)
        return
      }
      if (rafId === null && isVisible && isDocVisible) {
        lastTs = 0
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotionQuery.matches || isMobile()) return
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      if (Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.05) {
        pointer.targetNx = Math.max(-1, Math.min(1, nx))
        pointer.targetNy = Math.max(-1, Math.min(1, ny))
        pointer.targetPresence = 1
      } else {
        pointer.targetPresence = 0
      }
    }

    const handlePointerLeave = () => {
      pointer.targetPresence = 0
    }

    const handleScroll = () => {
      const h = Math.max(1, container.offsetHeight)
      pointer.scrollRatio = Math.min(1.5, Math.max(0, window.scrollY / h))
    }

    const handleVisibility = () => {
      isDocVisible = document.visibilityState === 'visible'
      if (isDocVisible) startLoop()
      else stopLoop()
    }

    const handleMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop()
        pointer.presence = 0
        renderFrame(0.9)
      } else {
        startLoop()
      }
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault()
      stopLoop()
    }

    resize()
    handleScroll()
    renderFrame(elapsed)
    startLoop()

    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (reducedMotionQuery.matches) renderFrame(elapsed)
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting)
        if (isVisible) startLoop()
        else stopLoop()
      },
      { threshold: 0.01 },
    )
    intersectionObserver.observe(container)

    canvas.addEventListener('webglcontextlost', handleContextLost)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('pointerleave', handlePointerLeave)
    document.addEventListener('visibilitychange', handleVisibility)
    reducedMotionQuery.addEventListener('change', handleMotionChange)

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('pointerleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibility)
      reducedMotionQuery.removeEventListener('change', handleMotionChange)

      grid.lineGeo.dispose()
      lineMat.dispose()
      grid.pointsGeo.dispose()
      pointsMat.dispose()
      renderer.dispose()
    }
  }, [seed])

  return (
    <div ref={containerRef} className={`pointer-events-none h-full w-full ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
    </div>
  )
}
