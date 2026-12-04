import { DATA_PROJECTS, PROTOTYPE_PROJECTS } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import { MaskedReveal } from './MotionPrimitives'
import { ProjectCard } from './ProjectCard'

export function SelectedWorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative scroll-mt-16 border-b border-[rgba(255,255,255,0.08)]"
    >
      <div className="relative mx-auto max-w-[960px] px-6 py-20 sm:px-8 sm:py-24 md:border-x md:border-[rgba(255,255,255,0.08)]">
        <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -left-[5.5px]" />
        <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -right-[5.5px]" />

        <MaskedReveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-[0.06em] text-[#71717A]">
                SELECTED WORK
              </p>
              <h2
                id="work-heading"
                className="mt-2.5 text-[30px] font-medium leading-[1.03] tracking-[-0.035em] text-[#F5F5F7] sm:text-[36px]"
              >
                Core analytics &amp; product specs.
              </h2>
            </div>
            <p className="max-w-[38ch] text-[13.5px] leading-[1.55] text-[#9A9AA6]">
              Hands-on data audits paired with AI-assisted software prototypes where I owned requirements and QA.
            </p>
          </div>
        </MaskedReveal>

        {/* Part A — Core Data & Business Analysis Case Studies (01, 02) */}
        <div className="mt-12">
          <div className="mb-6 flex items-baseline justify-between border-b border-[rgba(255,255,255,0.08)] pb-3">
            <h3 className="text-[14px] font-medium tracking-[-0.01em] text-[#E2E8F0]">
              Core Data &amp; Business Analysis Case Studies
            </h3>
            <span className="font-mono text-[11px] text-[#71717A]">01 — 02</span>
          </div>

          <div className="space-y-10">
            {DATA_PROJECTS.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>

        {/* Part B — AI-Assisted Product Prototypes (03, 04) */}
        <div className="mt-16">
          <div className="mb-6 border-b border-[rgba(255,255,255,0.08)] pb-4">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[14px] font-medium tracking-[-0.01em] text-[#E2E8F0]">
                AI-Assisted Product Prototypes
              </h3>
              <span className="font-mono text-[11px] text-[#71717A]">03 — 04</span>
            </div>
            <p className="mt-2 max-w-[68ch] text-[13px] leading-[1.55] text-[#9A9AA6]">
              Functional software prototypes where I owned requirements engineering, business rules, UX direction, and QA—built using AI-assisted coding workflows.
            </p>
          </div>

          <div className="space-y-10">
            {PROTOTYPE_PROJECTS.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
