import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createSculptureScene } from '../lib/sculptureScene'

const MS_TO_SECONDS = 1000

interface SystemsSculpture3DProps {
  activeStage: number
  className?: string
}

/**
 * Interactive draggable 3D Data & Systems Sculpture rendered with Three.js PBR lighting.
 * Dark faceted obsidian icosahedron core, brushed-silver wireframe cage, and 3 tilted
 * orbital rings with orbiting data-node spheres. Responds to drag inertia, hover, scroll,
 * and active workflow stage.
 */
export function SystemsSculpture3D({
  activeStage,
  className = '',
}: SystemsSculpture3DProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef(activeStage)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    stageRef.current = activeStage
  }, [activeStage])

  useEffect(() => {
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const assets = createSculptureScene()

    const interaction = {
      dragging: false,
      hovering: false,
      lastX: 0,
      lastY: 0,
      rotX: 0.28,
      rotY: -0.45,
      velX: 0,
      velY: 0,
      scrollOffset: 0,
      stagePitch: 0,
      stageYaw: 0,
    }

    let rafId: number | null = null
    let isVisible = true
    let isDocVisible = document.visibilityState === 'visible'
    let lastTs = 0

    const resize = () => {
      const rect = wrapper.getBoundingClientRect()
      const size = Math.max(1, Math.floor(Math.min(rect.width, rect.height || rect.width)))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(size, size, false)
      assets.camera.aspect = 1
      assets.camera.updateProjectionMatrix()
    }

    const renderStaticOrStep = (dt: number) => {
      const stage = stageRef.current
      const targetStagePitch = (stage - 1) * 0.22
      const targetStageYaw = stage * 0.42

      interaction.stagePitch += (targetStagePitch - interaction.stagePitch) * Math.min(1, dt * 4.5)
      interaction.stageYaw += (targetStageYaw - interaction.stageYaw) * Math.min(1, dt * 4.5)

      if (!interaction.dragging) {
        interaction.rotX += interaction.velX
        interaction.rotY += interaction.velY
        interaction.velX *= 0.94
        interaction.velY *= 0.94

        const stageBoost = 1 + stage * 0.22
        const hoverBoost = interaction.hovering ? 1.55 : 1.0
        interaction.rotY += dt * 0.22 * stageBoost * hoverBoost
      }

      assets.sculptureGroup.rotation.x =
        interaction.rotX + interaction.stagePitch + interaction.scrollOffset * 0.24
      assets.sculptureGroup.rotation.y =
        interaction.rotY + interaction.stageYaw + interaction.scrollOffset * 0.18

      const targetCageOpacity = interaction.dragging
        ? 0.62
        : interaction.hovering
          ? 0.48
          : 0.28
      assets.cageMat.opacity += (targetCageOpacity - assets.cageMat.opacity) * Math.min(1, dt * 8)

      const orbitalMultiplier = (interaction.hovering ? 1.45 : 1.0) * (1 + stage * 0.14)
      assets.ringHandles.forEach((handle, idx) => {
        handle.orbitPivot.rotation.y += dt * handle.baseSpeed * orbitalMultiplier
        const isStageRing = idx === stage
        const targetOpacity = isStageRing ? 0.85 : interaction.hovering ? 0.36 : 0.22
        handle.ringMat.opacity += (targetOpacity - handle.ringMat.opacity) * Math.min(1, dt * 7)
      })

      renderer.render(assets.scene, assets.camera)
    }

    const tick = (ts: number) => {
      if (!isVisible || !isDocVisible || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      if (!lastTs) lastTs = ts
      const dt = Math.min(0.032, Math.max(0.001, (ts - lastTs) / MS_TO_SECONDS))
      lastTs = ts

      renderStaticOrStep(dt)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotionQuery.matches) {
        renderStaticOrStep(0.016)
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
      interaction.dragging = true
      interaction.lastX = e.clientX
      interaction.lastY = e.clientY
      interaction.velX = 0
      interaction.velY = 0
      setIsDragging(true)
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        /* Ignore capture fallback */
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!interaction.dragging) return
      const dx = e.clientX - interaction.lastX
      const dy = e.clientY - interaction.lastY
      interaction.lastX = e.clientX
      interaction.lastY = e.clientY

      const sensitivity = 0.0085
      interaction.velY = dx * sensitivity
      interaction.velX = dy * sensitivity
      interaction.rotY += interaction.velY
      interaction.rotX = Math.max(-1.25, Math.min(1.25, interaction.rotX + interaction.velX))

      if (reducedMotionQuery.matches) {
        renderStaticOrStep(0.016)
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!interaction.dragging) return
      interaction.dragging = false
      setIsDragging(false)
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {
        /* Ignore release fallback */
      }
    }

    const onPointerEnter = () => {
      interaction.hovering = true
    }

    const onPointerLeave = () => {
      interaction.hovering = false
    }

    const onScroll = () => {
      const rect = wrapper.getBoundingClientRect()
      const vh = Math.max(1, window.innerHeight)
      const norm = (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh
      interaction.scrollOffset = Math.max(-1, Math.min(1, norm))
      if (reducedMotionQuery.matches) {
        renderStaticOrStep(0.016)
      }
    }

    const onVisibility = () => {
      isDocVisible = document.visibilityState === 'visible'
      if (isDocVisible) startLoop()
      else stopLoop()
    }

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop()
        renderStaticOrStep(0.016)
      } else {
        startLoop()
      }
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault()
      stopLoop()
    }

    resize()
    onScroll()
    renderStaticOrStep(0.016)
    startLoop()

    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (reducedMotionQuery.matches) renderStaticOrStep(0.016)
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

    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerenter', onPointerEnter)
    canvas.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    reducedMotionQuery.addEventListener('change', onMotionChange)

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
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      reducedMotionQuery.removeEventListener('change', onMotionChange)

      assets.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        ref={wrapperRef}
        className="relative aspect-square w-full max-w-[340px] select-none"
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D obsidian and silver systems sculpture — drag to rotate"
          className={`block h-full w-full touch-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        />
      </div>
      <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-[#71717A]">
        DRAG TO ROTATE · 3D WEBGL
      </p>
    </div>
  )
}
