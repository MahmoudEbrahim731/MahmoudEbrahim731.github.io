import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'

interface MaskedRevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

/**
 * Clean masked vertical line/block reveal triggered once when entering viewport.
 */
export function MaskedReveal({ children, delay = 0, className = '' }: MaskedRevealProps) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '18%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.55,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}

interface MagneticButtonProps {
  children: ReactNode
  href?: string
  onClick?: () => void
  className?: string
  target?: string
  rel?: string
  ariaLabel?: string
}

/**
 * Subtle spring magnetic pull (±6px) for primary architectural CTA controls.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  className = '',
  target,
  rel,
  ariaLabel,
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion()
  const ref = useRef<HTMLDivElement | null>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.4 })
  const y = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.4 })

  const handleMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / (rect.width / 2)
      const dy = (e.clientY - cy) / (rect.height / 2)
      rawX.set(dx * 6)
      rawY.set(dy * 5)
    },
    [prefersReduced, rawX, rawY],
  )

  const handleMouseLeave = useCallback(() => {
    rawX.set(0)
    rawY.set(0)
  }, [rawX, rawY])

  const content = href ? (
    <a href={href} target={target} rel={rel} aria-label={ariaLabel} className={className}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={className}>
      {children}
    </button>
  )

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block"
    >
      {content}
    </motion.div>
  )
}

interface SpecularFrameProps {
  children: ReactNode
  className?: string
}

/**
 * Elevated carbon (#0D0E12) showcase frame with local cursor spotlight border (--mouse-x, --mouse-y).
 */
export function SpecularFrame({ children, className = '' }: SpecularFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null)

  const handlePointerMove = useCallback((e: ReactMouseEvent<HTMLDivElement>) => {
    const el = frameRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
  }, [])

  return (
    <div
      ref={frameRef}
      onMouseMove={handlePointerMove}
      className={`group/specular relative border border-[rgba(255,255,255,0.08)] bg-[#0D0E12] ${className}`}
    >
      {/* Crisp 1px silver cursor-spotlight border overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px z-10 opacity-0 transition-opacity duration-300 group-hover/specular:opacity-100"
        style={{
          padding: '1px',
          background:
            'radial-gradient(280px circle at var(--mouse-x, -200px) var(--mouse-y, -200px), rgba(226, 232, 240, 0.42), rgba(212, 197, 176, 0.16) 40%, transparent 72%)',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      {children}
    </div>
  )
}

interface TiltPreviewProps {
  children: ReactNode
  className?: string
}

/**
 * Genuine CSS 3D depth preview container (perspective: 1200px, ±4deg spring physics,
 * translateZ(24px) elevation on hover, and moving silver glass specular sheen).
 */
export function TiltPreview({ children, className = '' }: TiltPreviewProps) {
  const prefersReduced = useReducedMotion()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rawRx = useMotionValue(0)
  const rawRy = useMotionValue(0)
  const rawZ = useMotionValue(0)
  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 24, mass: 0.5 })
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 24, mass: 0.5 })
  const translateZ = useSpring(rawZ, { stiffness: 240, damping: 26, mass: 0.5 })

  const handleMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      el.style.setProperty('--spec-x', `${px}px`)
      el.style.setProperty('--spec-y', `${py}px`)

      if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return
      const nx = px / rect.width - 0.5
      const ny = py / rect.height - 0.5
      rawRx.set(-ny * 8) // ±4deg
      rawRy.set(nx * 8) // ±4deg
      rawZ.set(24)
    },
    [prefersReduced, rawRx, rawRy, rawZ],
  )

  const handleMouseLeave = useCallback(() => {
    rawRx.set(0)
    rawRy.set(0)
    rawZ.set(0)
  }, [rawRx, rawRy, rawZ])

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
      className={`group/tilt relative ${className}`}
    >
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                z: translateZ,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative h-full w-full"
      >
        {children}
        {/* Moving glass specular reflection across preview surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
          style={{
            background:
              'radial-gradient(240px circle at var(--spec-x, 50%) var(--spec-y, 50%), rgba(245, 245, 247, 0.11), rgba(212, 197, 176, 0.04) 40%, transparent 70%)',
          }}
        />
      </motion.div>
    </div>
  )
}

interface AnimatedMetricValueProps {
  target?: number
  suffix?: string
  value?: string
}

function NumericCountUp({
  target,
  suffix = '',
}: {
  target: number
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const isInView = useInView(ref, { once: true, amount: 0.4 })
  const prefersReduced = useReducedMotion()
  const hasAnimatedRef = useRef(false)
  // Always render the real final value in the initial DOM (never 0)
  const [count, setCount] = useState<number>(target)

  useEffect(() => {
    if (!isInView || prefersReduced || target <= 1 || hasAnimatedRef.current) return
    hasAnimatedRef.current = true

    const startFrom = Math.max(1, Math.floor(target * 0.85))
    const controls = animate(startFrom, target, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setCount(Math.round(latest))
      },
    })

    return () => controls.stop()
  }, [isInView, prefersReduced, target])

  const shown = prefersReduced ? target : count
  return (
    <span ref={ref} className="font-mono text-[14px] font-medium tabular-nums text-[#F5F5F7]">
      {shown.toLocaleString()}
      {suffix}
    </span>
  )
}

/**
 * Smooth numeric count-up triggered once when scrolled into view (respects reduced motion).
 */
export function AnimatedMetricValue({
  target,
  suffix = '',
  value,
}: AnimatedMetricValueProps) {
  if (typeof target === 'number') {
    return <NumericCountUp target={target} suffix={suffix} />
  }

  return (
    <span className="font-mono text-[14px] font-medium tabular-nums text-[#F5F5F7]">
      {value ?? ''}
    </span>
  )
}

export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-6 bottom-6 z-50 flex items-center gap-2.5 border border-[rgba(255,255,255,0.16)] bg-[#0D0E12]/95 px-4 py-2.5 text-[13px] text-[#F5F5F7] backdrop-blur-md"
        >
          <Check className="h-3.5 w-3.5 text-[#D4C5B0]" />
          <span>{message}</span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
