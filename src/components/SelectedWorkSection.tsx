import { PROJECTS } from '../data/portfolio'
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
                className="mt-2.5 text-[30px] font-medium leading-[0.95] tracking-[-0.04em] text-[#F5F5F7] sm:text-[36px]"
              >
                From requirements to shipped products.
              </h2>
            </div>
            <p className="max-w-[38ch] text-[13.5px] leading-[1.55] text-[#9A9AA6]">
              Two production builds bridging user workflows, business logic, and clean technical execution.
            </p>
          </div>
        </MaskedReveal>

        <div className="mt-12 space-y-10">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  )
}
