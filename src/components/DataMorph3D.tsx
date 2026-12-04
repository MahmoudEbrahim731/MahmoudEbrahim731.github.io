import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  createDataMorphScene,
  NODE_COUNT,
  STAGE_HUD_LABELS,
} from '../lib/dataMorphScene'
import { CornerCrosshair } from './CornerCrosshair'

const MS_TO_SECONDS = 1000
const STAGE_SLERP_EPSILON = 0.005

interface DataMorph3DProps {
  activeStage: number
  className?: string
}

/**
 * Architectural 3D Morphing Data Architecture rendered in Three.js WebGL.
 * Smoothly morphs 160 nodes and stage-specific obsidian/brushed-silver wireframe rigs across:
 *   01 Collect (Orbital Cloud) -> 02 Clean (3 Table-Grid Planes)
 *   -> 03 Analyze (Star Schema Cube) -> 04 Decide (Executive KPI Bars).
 */
export function DataMorph3D({ activeStage, className = '' }: DataMorph3DProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef(activeStage)
  const snapTriggerRef = useRef<(() => void) | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [webglFailed, setWebglFailed] = useState(
    () => typeof window !== 'undefined' && typeof window.WebGLRenderingContext === 'undefined',
  )

  useEffect(() => {
    stageRef.current = activeStage
    snapTriggerRef.current?.()
  }, [activeStage])

  useEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas || webglFailed) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      queueMicrotask(() => setWebglFailed(true))
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const assets = createDataMorphScene()
    const dummy = new THREE.Object3D()
    const satWorldVec = new THREE.Vector3()
    const rootWorldMat = new THREE.Matrix4()
    const rootInvMat = new THREE.Matrix4()

    const state = {
      dragging: false,
      lastX: 0,
      lastY: 0,
      rotX: 0.24,
      rotY: -0.34,
      velX: 0,
      velY: 0,
      parallaxX: 0,
      parallaxY: 0,
      targetParallaxX: 0,
      targetParallaxY: 0,
      clock: 0,
      weights: [1, 0, 0, 0],
    }

    let rafId: number | null = null
    let isVisible = true
    let isDocVisible = document.visibilityState === 'visible'
    let lastTs = 0

    const resize = () => {
      const rect = wrapper.getBoundingClientRect()
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const aspect = w / h
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      assets.camera.aspect = aspect
      // Keep full horizontal frustum comfortably inside tall desktop/mobile frames
      assets.camera.position.z =
        aspect < 1.18 ? 6.25 * (1.18 / Math.max(0.68, aspect)) : 6.25
      assets.camera.updateProjectionMatrix()
    }

    const applySceneStep = (dt: number, instant = false) => {
      const active = Math.max(0, Math.min(3, stageRef.current))
      const blend = instant ? 1 : Math.min(1, dt * 6.2)

      state.clock += dt
      state.parallaxX += (state.targetParallaxX - state.parallaxX) * blend
      state.parallaxY += (state.targetParallaxY - state.parallaxY) * blend

      if (!state.dragging && !instant) {
        state.rotX = Math.max(-0.55, Math.min(0.95, state.rotX + state.velX))
        state.rotY += state.velY
        state.velX *= 0.92
        state.velY *= 0.92
        state.rotY += dt * 0.2
      }

      assets.rootGroup.rotation.x = state.rotX + state.parallaxY * 0.14
      assets.rootGroup.rotation.y = state.rotY + state.parallaxX * 0.18
      assets.rootGroup.updateMatrixWorld()

      // Morph stage weights smoothly
      for (let s = 0; s < 4; s++) {
        const targetW = s === active ? 1 : 0
        state.weights[s] += (targetW - state.weights[s]) * blend
      }

      // Morph all 160 nodes cleanly toward active target coordinates
      const targetBuf = assets.stageTargets[active]
      for (let i = 0; i < NODE_COUNT; i++) {
        const ix = i * 3
        const iy = ix + 1
        const iz = ix + 2

        assets.currentPositions[ix] += (targetBuf[ix] - assets.currentPositions[ix]) * blend
        assets.currentPositions[iy] += (targetBuf[iy] - assets.currentPositions[iy]) * blend
        assets.currentPositions[iz] += (targetBuf[iz] - assets.currentPositions[iz]) * blend

        const drift = active === 0 && !instant ? Math.sin(state.clock * 1.1 + i * 0.35) * 0.035 : 0
        dummy.position.set(
          assets.currentPositions[ix],
          assets.currentPositions[iy] + drift,
          assets.currentPositions[iz],
        )
        const sScale = active === 1 ? 0.85 : active === 3 ? 0.92 : 1.0
        dummy.scale.setScalar(sScale)
        dummy.rotation.y = state.clock * 0.4 + i * 0.1
        dummy.updateMatrix()
        assets.nodeInstanced.setMatrixAt(i, dummy.matrix)
      }
      assets.nodeInstanced.instanceMatrix.needsUpdate = true

      // Stage 01: Collect inward rays
      const wCollect = state.weights[0]
      assets.collectGroup.visible = wCollect > STAGE_SLERP_EPSILON
      assets.collectGroup.scale.setScalar(Math.max(0.001, 0.72 + wCollect * 0.28))
      assets.collectMat.opacity = wCollect * 0.52

      // Stage 02: Clean 3 parallel orthogonal table-grid planes
      const wClean = state.weights[1]
      assets.cleanGroup.visible = wClean > STAGE_SLERP_EPSILON
      assets.cleanGroup.scale.setScalar(Math.max(0.001, wClean))
      assets.cleanMat.opacity = wClean * 0.58

      // Stage 03: Analyze Star Schema Fact Core + 4 orbiting Dimension polyhedra
      const wAnalyze = state.weights[2]
      assets.analyzeGroup.visible = wAnalyze > STAGE_SLERP_EPSILON
      assets.analyzeGroup.scale.setScalar(Math.max(0.001, wAnalyze))
      assets.factWireMat.opacity = wAnalyze * 0.85
      assets.starRaysMat.opacity = wAnalyze * 0.58
      if (assets.analyzeGroup.visible) {
        assets.factCore.rotation.y += dt * 0.32
        assets.factWire.rotation.y = assets.factCore.rotation.y
        rootWorldMat.copy(assets.rootGroup.matrixWorld)
        rootInvMat.copy(rootWorldMat).invert()

        const raysAttr = assets.starRaysGeo.getAttribute('position') as THREE.BufferAttribute
        assets.dimSatellites.forEach((sat, sIdx) => {
          sat.pivot.rotation.y += dt * sat.orbitSpeed
          sat.mesh.rotation.x += dt * 0.55
          sat.mesh.rotation.y += dt * 0.42
          sat.wire.rotation.copy(sat.mesh.rotation)

          sat.mesh.getWorldPosition(satWorldVec).applyMatrix4(rootInvMat)
          const base = sIdx * 6
          raysAttr.array[base] = 0
          raysAttr.array[base + 1] = 0
          raysAttr.array[base + 2] = 0
          raysAttr.array[base + 3] = satWorldVec.x
          raysAttr.array[base + 4] = satWorldVec.y
          raysAttr.array[base + 5] = satWorldVec.z
        })
        raysAttr.needsUpdate = true
      }

      // Stage 04: Decide Executive 3D KPI Bar Chart / Prism
      const wDecide = state.weights[3]
      assets.decideGroup.visible = wDecide > STAGE_SLERP_EPSILON
      assets.decideGroup.scale.setScalar(Math.max(0.001, 0.85 + wDecide * 0.15))
      assets.decideGridMat.opacity = wDecide * 0.48
      assets.kpiBars.forEach((bar, bIdx) => {
        const pulse = !instant ? Math.sin(state.clock * 1.4 + bIdx * 0.6) * 0.025 : 0
        bar.group.scale.y = Math.max(0.001, wDecide * (bar.targetHeight + pulse))
      })

      renderer.render(assets.scene, assets.camera)
    }

    snapTriggerRef.current = () => {
      if (reducedMotionQuery.matches) {
        applySceneStep(0.016, true)
      }
    }

    const tick = (ts: number) => {
      if (!isVisible || !isDocVisible || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      if (!lastTs) lastTs = ts
      const dt = Math.min(0.032, Math.max(0.001, (ts - lastTs) / MS_TO_SECONDS))
      lastTs = ts
      applySceneStep(dt, false)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotionQuery.matches) {
        applySceneStep(0.016, true)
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

    const onPointerDown = (e: PointerEvent) => {
      state.dragging = true
      state.lastX = e.clientX
      state.lastY = e.clientY
      state.velX = 0
      state.velY = 0
      setIsDragging(true)
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        /* Ignore capture fallback */
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        state.targetParallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
        state.targetParallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      }
      if (!state.dragging) return
      const dx = e.clientX - state.lastX
      const dy = e.clientY - state.lastY
      state.lastX = e.clientX
      state.lastY = e.clientY

      state.velY = dx * 0.0085
      state.velX = dy * 0.007
      state.rotY += state.velY
      state.rotX = Math.max(-0.55, Math.min(0.95, state.rotX + state.velX))

      if (reducedMotionQuery.matches) {
        applySceneStep(0.016, true)
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!state.dragging) return
      state.dragging = false
      setIsDragging(false)
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {
        /* Ignore release fallback */
      }
    }

    const onPointerLeave = () => {
      state.targetParallaxX = 0
      state.targetParallaxY = 0
    }

    const onVisibility = () => {
      isDocVisible = document.visibilityState === 'visible'
      if (isDocVisible) startLoop()
      else stopLoop()
    }

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop()
        applySceneStep(0.016, true)
      } else {
        startLoop()
      }
    }

    const onContextLost = (e: Event) => {
      e.preventDefault()
      stopLoop()
    }

    resize()
    applySceneStep(0.016, reducedMotionQuery.matches)
    startLoop()

    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (reducedMotionQuery.matches) applySceneStep(0.016, true)
    })
    resizeObserver.observe(wrapper)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting)
        if (isVisible) startLoop()
        else stopLoop()
      },
      { threshold: 0.01 },
    )
    intersectionObserver.observe(wrapper)

    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)
    reducedMotionQuery.addEventListener('change', onMotionChange)

    return () => {
      snapTriggerRef.current = null
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      reducedMotionQuery.removeEventListener('change', onMotionChange)

      assets.dispose()
      renderer.dispose()
    }
  }, [webglFailed])

  const hudLabel = STAGE_HUD_LABELS[activeStage] ?? STAGE_HUD_LABELS[0]

  return (
    <div
      ref={wrapperRef}
      className={`relative h-[400px] w-full border border-[rgba(255,255,255,0.08)] bg-[#0D0E12]/60 select-none md:h-[460px] ${className}`}
    >
      <CornerCrosshair className="absolute -top-[5.5px] -left-[5.5px] z-20" />
      <CornerCrosshair className="absolute -top-[5.5px] -right-[5.5px] z-20" />
      <CornerCrosshair className="absolute -bottom-[5.5px] -left-[5.5px] z-20" />
      <CornerCrosshair className="absolute -bottom-[5.5px] -right-[5.5px] z-20" />

      {webglFailed ? (
        <div className="flex h-full w-full items-center justify-center px-6 text-center font-mono text-[11px] text-[#71717A]">
          WEBGL CONTEXT UNAVAILABLE
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D morphing data architecture — drag to rotate"
          className={`block h-full w-full touch-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        />
      )}

      {/* Minimal Monochrome Corner HUD */}
      <span className="pointer-events-none absolute top-3.5 left-4 z-10 font-mono text-[10px] tracking-[0.06em] text-[#D4C5B0]">
        {hudLabel}
      </span>
      <span className="pointer-events-none absolute bottom-3.5 left-4 z-10 font-mono text-[10px] tracking-[0.06em] text-[#71717A]">
        DRAG TO ROTATE · 3D WEBGL
      </span>
    </div>
  )
}
