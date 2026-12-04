import { useEffect, useState } from 'react'

function readScrollRatio(): number {
  const doc = document.documentElement
  const scrollable = doc.scrollHeight - window.innerHeight
  if (scrollable <= 0) return 0
  return Math.min(1, Math.max(0, window.scrollY / scrollable))
}

function subscribeScrollProgress(onRatio: (value: number) => void): () => void {
  let rafId = 0

  const flush = () => {
    rafId = 0
    onRatio(readScrollRatio())
  }

  const schedule = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(flush)
    }
  }

  schedule()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }
}

/**
 * Sleek 1px top scroll-progress hairline synced to document scroll position.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0)

  useEffect(() => subscribeScrollProgress(setProgress), [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-px bg-[rgba(255,255,255,0.06)]"
    >
      <div
        className="h-full origin-left bg-[#D4C5B0] transition-transform duration-75 ease-out"
        style={{
          transform: `scaleX(${progress})`,
        }}
      />
    </div>
  )
}
