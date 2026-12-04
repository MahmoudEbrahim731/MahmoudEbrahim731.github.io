import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { WORKFLOW_STAGES } from '../data/portfolio'
import { createConstellationScene } from '../lib/constellationScene'

const MS_TO_SECONDS = 1000
const SILVER_HEX = 0xe2e8f0
const TITANIUM_HEX = 0xd4c5b0

interface ProcessConstellation3DProps {
  activeStage: number
  onSelectStage: (index: number) => void
  className?: string
}

function StaticConstellationFallback({
  activeStage,
  onSelectStage,
}: {
  activeStage: number
  onSelectStage: (index: number) => void
}) {
  return (
    <div className="border border-[rgba(255,255,255,0.08)] bg-[#0D0E12] p-5">
      <svg
        viewBox="0 0 360 120"
        className="h-28 w-full"
        aria-label="Collect, Clean, Analyze, Decide process constellation"
      >
        <line
          x1="44"
          y1="66"
          x2="138"
          y2="46"
          stroke="rgba(212,197,176,0.45)"
          strokeWidth="1.2"
        />
        <line
          x1="138"
          y1="46"
          x2="226"
          y2="72"
          stroke="rgba(212,197,176,0.45)"
          strokeWidth="1.2"
        />
        <line
          x1="226"
          y1="72"
          x2="316"
          y2="48"
          stroke="rgba(212,197,176,0.45)"
          strokeWidth="1.2"
        />
        {[
          [44, 66],
          [138, 46],
          [226, 72],
          [316, 48],
        ].map(([cx, cy], idx) => {
          const isActive = idx === activeStage
          return (
            <g
              key={WORKFLOW_STAGES[idx]?.id ?? idx}
              onClick={() => onSelectStage(idx)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={isActive ? 14 : 10}
                fill="none"
                stroke={isActive ? '#D4C5B0' : 'rgba(226,232,240,0.28)'}
                strokeWidth="1"
              />
              <circle
                cx={cx}
                cy={cy}
                r={isActive ? 5 : 3.5}
                fill={isActive ? '#D4C5B0' : '#E2E8F0'}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/**
 * Interactive 3D Process Constellation (Collect -> Clean -> Analyze -> Decide).
 * Supports hover/tap node inspection, drag-to-rotate inertia, and falls back to
 * a crisp static SVG constellation on small/low-power or reduced-motion screens.
 */
function supportsInteractiveConstellation(): boolean {
  if (typeof window === 'undefined') return true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.innerWidth < 640) return false
  return typeof window.WebGLRenderingContext !== 'undefined'
}

export function ProcessConstellation3D({
  activeStage,
  onSelectStage,
  className = '',
}: ProcessConstellation3DProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef(activeStage)
  const selectRef = useRef(onSelectStage)
  const [isDragging, setIsDragging] = useState(false)
  const [useStaticFallback, setUseStaticFallback] = useState(
    () => !supportsInteractiveConstellation(),
  )

  useEffect(() => {
    stageRef.current = activeStage
  }, [activeStage])

  useEffect(() => {
    selectRef.current = onSelectStage
  }, [onSelectStage])

  useEffect(() => {
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMode = () => {
      setUseStaticFallback(reducedQuery.matches || window.innerWidth < 640)
    }
    reducedQuery.addEventListener('change', syncMode)
    window.addEventListener('resize', syncMode, { passive: true })
    return () => {
      reducedQuery.removeEventListener('change', syncMode)
      window.removeEventListener('resize', syncMode)
    }
  }, [])

  useEffect(() => {
    if (useStaticFallback) return
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return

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

    renderer.outputColorSpace = THREE.SRGBColorSpace
    const assets = createConstellationScene()
    const raycaster = new THREE.Raycaster()
    const pointerVec = new THREE.Vector2()

    const state = {
      dragging: false,
      movedDuringDrag: false,
      hoveringCanvas: false,
      lastX: 0,
      lastY: 0,
      rotX: 0.14,
      rotY: -0.08,
      velX: 0,
      velY: 0,
      parallaxX: 0,
      parallaxY: 0,
      targetParallaxX: 0,
      targetParallaxY: 0,
      pulseClock: 0,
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
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      assets.camera.aspect = w / h
      assets.camera.updateProjectionMatrix()
    }

    const pickNodeIndex = (clientX: number, clientY: number): number | null => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return null
      pointerVec.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerVec.y = -(((clientY - rect.top) / rect.height) * 2 - 1)
      raycaster.setFromCamera(pointerVec, assets.camera)
      const hits = raycaster.intersectObjects(assets.primaryNodes, false)
      if (!hits.length) return null
      const idx = hits[0].object.userData?.stageIndex
      return typeof idx === 'number' ? idx : null
    }

    const stepScene = (dt: number) => {
      state.pulseClock += dt
      state.parallaxX += (state.targetParallaxX - state.parallaxX) * Math.min(1, dt * 5)
      state.parallaxY += (state.targetParallaxY - state.parallaxY) * Math.min(1, dt * 5)

      if (!state.dragging) {
        state.rotX += state.velX
        state.rotY += state.velY
        state.velX *= 0.92
        state.velY *= 0.92
        // Gentle restrained oscillation around left-to-right orientation
        state.rotY += Math.sin(state.pulseClock * 0.45) * dt * 0.06
      }

      assets.rootGroup.rotation.x = state.rotX + state.parallaxY * 0.14
      assets.rootGroup.rotation.y = state.rotY + state.parallaxX * 0.18

      const active = stageRef.current
      assets.primaryNodes.forEach((node, idx) => {
        const isCurrent = idx === active
        const targetScale = isCurrent ? 1.32 : 0.92
        const nextScale = node.scale.x + (targetScale - node.scale.x) * Math.min(1, dt * 10)
        node.scale.setScalar(nextScale)
        node.rotation.y += dt * (isCurrent ? 0.85 : 0.3)

        const nodeMat = node.material as THREE.MeshBasicMaterial
        nodeMat.color.setHex(isCurrent ? TITANIUM_HEX : SILVER_HEX)
        nodeMat.opacity = isCurrent ? 1.0 : 0.65

        const halo = assets.primaryHalos[idx]
        halo.rotation.z -= dt * 0.25
        halo.scale.setScalar(isCurrent ? 1.25 : 0.95)
        const haloMat = halo.material as THREE.LineBasicMaterial
        haloMat.color.setHex(isCurrent ? TITANIUM_HEX : SILVER_HEX)
        haloMat.opacity += ((isCurrent ? 0.88 : 0.22) - haloMat.opacity) * Math.min(1, dt * 8)
      })

      // Animate left-to-right pulses along Collect -> Clean -> Analyze -> Decide
      assets.pulseMeshes.forEach((pulse, idx) => {
        const [start, end] = assets.pulseSegments[idx]
        const phase = (state.pulseClock * 0.42 - idx * 0.28) % 1
        const t = phase < 0 ? phase + 1 : phase
        pulse.position.lerpVectors(start, end, t)
      })

      assets.secondaryLinesMat.opacity +=
        ((state.hoveringCanvas ? 0.26 : 0.16) - assets.secondaryLinesMat.opacity) *
        Math.min(1, dt * 6)

      renderer.render(assets.scene, assets.camera)
    }

    const tick = (ts: number) => {
      if (!isVisible || !isDocVisible) {
        rafId = null
        return
      }
      if (!lastTs) lastTs = ts
      const dt = Math.min(0.032, Math.max(0.001, (ts - lastTs) / MS_TO_SECONDS))
      lastTs = ts
      stepScene(dt)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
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
      state.movedDuringDrag = false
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

      if (state.dragging) {
        const dx = e.clientX - state.lastX
        const dy = e.clientY - state.lastY
        if (Math.hypot(dx, dy) > 3) state.movedDuringDrag = true
        state.lastX = e.clientX
        state.lastY = e.clientY
        state.velY = dx * 0.008
        state.velX = dy * 0.006
        state.rotY += state.velY
        state.rotX = Math.max(-0.75, Math.min(0.75, state.rotX + state.velX))
        return
      }

      const hitIdx = pickNodeIndex(e.clientX, e.clientY)
      if (hitIdx !== null) {
        selectRef.current(hitIdx)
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
      if (!state.movedDuringDrag) {
        const hitIdx = pickNodeIndex(e.clientX, e.clientY)
        if (hitIdx !== null) {
          selectRef.current(hitIdx)
        }
      }
    }

    const onPointerEnter = () => {
      state.hoveringCanvas = true
    }

    const onPointerLeave = () => {
      state.hoveringCanvas = false
      state.targetParallaxX = 0
      state.targetParallaxY = 0
    }

    const onVisibility = () => {
      isDocVisible = document.visibilityState === 'visible'
      if (isDocVisible) startLoop()
      else stopLoop()
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault()
      stopLoop()
    }

    resize()
    stepScene(0.016)
    startLoop()

    const resizeObserver = new ResizeObserver(resize)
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

    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerenter', onPointerEnter)
    canvas.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerenter', onPointerEnter)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      assets.dispose()
      renderer.dispose()
    }
  }, [useStaticFallback])

  const activeNode = WORKFLOW_STAGES[activeStage] ?? WORKFLOW_STAGES[0]

  return (
    <div className={`flex flex-col ${className}`}>
      {useStaticFallback ? (
        <StaticConstellationFallback
          activeStage={activeStage}
          onSelectStage={onSelectStage}
        />
      ) : (
        <div
          ref={wrapperRef}
          className="relative aspect-[4/3] w-full border border-[rgba(255,255,255,0.08)] bg-[#0D0E12]/60 select-none"
        >
          <canvas
            ref={canvasRef}
            aria-label="Interactive 3D Process Constellation: Collect, Clean, Analyze, Decide — drag to rotate or hover nodes"
            className={`block h-full w-full touch-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          />
          <span className="pointer-events-none absolute right-3 bottom-2.5 font-mono text-[10px] tracking-[0.06em] text-[#71717A]">
            DRAG TO ROTATE · 3D CONSTELLATION
          </span>
        </div>
      )}

      {/* Labeled Primary Constellation Nodes (Collect -> Clean -> Analyze -> Decide) */}
      <div className="mt-3 grid grid-cols-4 border border-[rgba(255,255,255,0.08)] bg-[#060608]">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const isCurrent = idx === activeStage
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectStage(idx)}
              onMouseEnter={() => onSelectStage(idx)}
              className={`border-r border-[rgba(255,255,255,0.08)] px-2.5 py-2 text-left transition-colors last:border-r-0 ${
                isCurrent
                  ? 'bg-[#0D0E12] text-[#D4C5B0]'
                  : 'text-[#9A9AA6] hover:text-[#F5F5F7]'
              }`}
            >
              <span className="block font-mono text-[10px] text-[#71717A]">
                {stage.step}
              </span>
              <span className="mt-0.5 block text-[12px] font-medium">
                {stage.title}
              </span>
            </button>
          )
        })}
      </div>

      {/* Crisp 1-line active node role readout */}
      <p className="mt-2.5 text-[12.5px] leading-[1.5] text-[#9A9AA6]">
        <span className="font-mono text-[#D4C5B0]">{activeNode.title}:</span>{' '}
        {activeNode.shortRole}
      </p>
    </div>
  )
}
