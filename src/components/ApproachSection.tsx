import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { WORKFLOW_STAGES, type WorkflowStage } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import { DataMorph3D } from './DataMorph3D'
import { MaskedReveal } from './MotionPrimitives'

function WorkflowPulseRail({ animated }: { animated: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 320"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-4 bottom-4 left-2 h-[calc(100%-2rem)] w-5"
    >
      <line
        x1="10"
        y1="0"
        x2="10"
        y2="320"
        stroke="rgba(255,255,255,0.10)"
        strokeWidth="1"
      />
      {animated ? (
        <motion.line
          x1="10"
          y1="0"
          x2="10"
          y2="320"
          stroke="rgba(226,232,240,0.55)"
          strokeWidth="1.25"
          strokeDasharray="40 280"
          animate={{ strokeDashoffset: [320, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
        />
      ) : null}
    </svg>
  )
}

function WorkflowStageButton({
  stage,
  isActive,
  onSelect,
}: {
  stage: WorkflowStage
  isActive: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onSelect}
      onMouseEnter={onSelect}
      className={`group relative w-full border-b border-[rgba(255,255,255,0.08)] py-3.5 text-left transition-colors last:border-b-0 ${
        isActive ? 'text-[#F5F5F7]' : 'text-[#9A9AA6] hover:text-[#E2E8F0]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-5 -left-[25px] flex h-3 w-3 items-center justify-center border transition-colors duration-300 ${
          isActive
            ? 'border-[#D4C5B0] bg-[#060608]'
            : 'border-[rgba(255,255,255,0.22)] bg-[#060608]'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 transition-colors duration-300 ${
            isActive ? 'bg-[#D4C5B0]' : 'bg-transparent'
          }`}
        />
      </span>

      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span
            className={`font-mono text-[11px] transition-colors ${
              isActive ? 'text-[#D4C5B0]' : 'text-[#71717A]'
            }`}
          >
            {stage.step}
          </span>
          <span className="text-[15.5px] font-medium tracking-[-0.02em]">
            {stage.title}
          </span>
        </div>
        {isActive ? (
          <motion.span
            layoutId="workflow-active-indicator"
            className="font-mono text-[10px] tracking-[0.06em] text-[#D4C5B0]"
          >
            ACTIVE
          </motion.span>
        ) : null}
      </div>

      <p className="mt-1 text-[13px] leading-[1.55] text-[#9A9AA6]">
        {stage.summary}
      </p>
    </button>
  )
}

export function ApproachSection() {
  const [activeStage, setActiveStage] = useState(0)
  const prefersReduced = useReducedMotion()
  const current = WORKFLOW_STAGES[activeStage] ?? WORKFLOW_STAGES[0]

  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="relative scroll-mt-16 border-b border-[rgba(255,255,255,0.08)]"
    >
      <div className="relative mx-auto max-w-[960px] px-6 py-20 sm:px-8 sm:py-24 md:border-x md:border-[rgba(255,255,255,0.08)]">
        <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -left-[5.5px]" />
        <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -right-[5.5px]" />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left Column — 4 Clickable Vertical Workflow Rows */}
          <div>
            <MaskedReveal>
              <p className="font-mono text-[11px] tracking-[0.06em] text-[#71717A]">
                APPROACH · BUSINESS ANALYSIS WORKFLOW
              </p>
              <h2
                id="approach-heading"
                className="mt-2.5 text-[30px] font-medium leading-[1.03] tracking-[-0.035em] text-[#F5F5F7] sm:text-[36px]"
              >
                Collect, clean, analyze, and decide.
              </h2>
            </MaskedReveal>

            <div className="relative mt-9 pl-9">
              <WorkflowPulseRail animated={!prefersReduced} />

              <div role="tablist" aria-label="Business Analysis Workflow" className="space-y-1">
                {WORKFLOW_STAGES.map((stage, idx) => (
                  <WorkflowStageButton
                    key={stage.id}
                    stage={stage}
                    isActive={idx === activeStage}
                    onSelect={() => setActiveStage(idx)}
                  />
                ))}
              </div>

              <div className="mt-5 border-t border-[rgba(255,255,255,0.12)] pt-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="text-[13.5px] leading-[1.6] text-[#E2E8F0]">
                      {current.detail}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#71717A]">
                      {current.artifacts.map((art) => (
                        <span key={art}>{art}</span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column — Tall Architectural 3D Morphing Data Architecture */}
          <div>
            <DataMorph3D activeStage={activeStage} />
          </div>
        </div>
      </div>
    </section>
  )
}
