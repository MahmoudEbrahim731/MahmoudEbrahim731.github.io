interface CornerCrosshairProps {
  className?: string
  tone?: 'silver' | 'titanium'
}

/**
 * Razor-sharp 1px SVG intersection crosshair (+) aligned on integer coordinates.
 */
export function CornerCrosshair({
  className = '',
  tone = 'silver',
}: CornerCrosshairProps) {
  const strokeColor =
    tone === 'titanium' ? 'rgba(212, 197, 176, 0.45)' : 'rgba(255, 255, 255, 0.24)'

  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 11 11"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M5.5 0V11M0 5.5H11"
        stroke={strokeColor}
        strokeWidth="1"
        shapeRendering="crispEdges"
      />
    </svg>
  )
}
