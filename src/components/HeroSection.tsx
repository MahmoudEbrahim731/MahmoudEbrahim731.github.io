import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import { HeroTerrain3D } from './HeroTerrain3D'
import { MagneticButton, MaskedReveal } from './MotionPrimitives'

interface HeroSectionProps {
  copied: boolean
  onCopyEmail: () => void
}

export function HeroSection({ copied, onCopyEmail }: HeroSectionProps) {
  return (
    <section
      aria-label="Introduction"
      className="relative border-b border-[rgba(255,255,255,0.08)]"
    >
      <div className="relative mx-auto max-w-[960px] overflow-hidden md:border-x md:border-[rgba(255,255,255,0.08)]">
        {/* 3D Perspective Wireframe Terrain */}
        <div className="absolute inset-0 z-0">
          <HeroTerrain3D seed={731} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #060608 0%, rgba(6, 6, 8, 0.86) 36%, rgba(6, 6, 8, 0.22) 72%, rgba(6, 6, 8, 0.55) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
            style={{
              background: 'linear-gradient(180deg, transparent 0%, #060608 100%)',
            }}
          />
        </div>

        {/* Asymmetric 2-Column Editorial Hero */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-12 px-6 pt-20 pb-20 sm:px-8 sm:pt-28 sm:pb-24 md:grid-cols-[1.35fr_0.65fr] md:gap-10">
          {/* Left Column */}
          <div>
            <MaskedReveal>
              <p className="text-[13px] font-normal tracking-[-0.01em] text-[#9A9AA6]">
                {PROFILE.eyebrow}
              </p>
            </MaskedReveal>

            <MaskedReveal delay={0.06}>
              <h1 className="mt-4 text-[38px] font-medium leading-[1.03] tracking-[-0.035em] text-[#F5F5F7] sm:text-[50px]">
                {PROFILE.headline}
              </h1>
            </MaskedReveal>

            <MaskedReveal delay={0.12}>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-[1.6] text-[#9A9AA6] sm:text-[16px]">
                {PROFILE.bio}
              </p>
            </MaskedReveal>

            <MaskedReveal delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton
                  href="#work"
                  className="inline-flex h-10 items-center justify-center bg-[#F5F5F7] px-5 text-[13px] font-medium tracking-[-0.01em] text-[#060608] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E2E8F0] hover:shadow-[0_10px_28px_-8px_rgba(226,232,240,0.24)]"
                >
                  Explore selected work
                </MagneticButton>

                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="inline-flex h-10 items-center gap-2 border border-[rgba(255,255,255,0.12)] bg-[#0D0E12]/80 px-4 text-[13px] text-[#F5F5F7] transition-colors hover:border-[#D4C5B0]/50 hover:text-[#D4C5B0]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#D4C5B0]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#9A9AA6]" />
                  )}
                  <span>{copied ? 'Email Copied' : 'Copy Email'}</span>
                </button>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1 px-2.5 text-[13px] text-[#9A9AA6] transition-colors hover:text-[#F5F5F7]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </MaskedReveal>
          </div>

          {/* Right Column — Architectural Portrait Frame */}
          <div className="flex justify-start md:justify-end">
            <div className="w-full max-w-[272px] sm:max-w-[290px]">
              <div className="group relative aspect-[4/5] border border-[rgba(255,255,255,0.10)] bg-[#0D0E12] transition-colors duration-500 hover:border-[rgba(226,232,240,0.34)]">
                <CornerCrosshair
                  tone="titanium"
                  className="absolute -top-[5.5px] -left-[5.5px] z-20"
                />
                <CornerCrosshair
                  tone="titanium"
                  className="absolute -top-[5.5px] -right-[5.5px] z-20"
                />
                <CornerCrosshair
                  tone="titanium"
                  className="absolute -bottom-[5.5px] -left-[5.5px] z-20"
                />
                <CornerCrosshair
                  tone="titanium"
                  className="absolute -bottom-[5.5px] -right-[5.5px] z-20"
                />

                <div className="relative h-full w-full overflow-hidden">
                  <img
                    src={PROFILE.portrait.src}
                    alt={PROFILE.portrait.alt}
                    width={1024}
                    height={1024}
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top grayscale-[35%] contrast-[1.05] transition-all duration-500 ease-out group-hover:scale-[1.02] group-hover:grayscale-0 group-hover:contrast-100"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-transparent"
                  />
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-[#71717A]">
                <span>{PROFILE.portrait.indexLabel}</span>
                <span>{PROFILE.portrait.locationTag}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Bottom Datum Strip */}
        <div className="relative z-10 border-t border-[rgba(255,255,255,0.08)] bg-[#060608]/80 px-6 py-4 sm:px-8">
          <CornerCrosshair
            tone="titanium"
            className="hidden md:block absolute -top-[5.5px] -left-[5.5px]"
          />
          <CornerCrosshair
            tone="titanium"
            className="hidden md:block absolute -top-[5.5px] -right-[5.5px]"
          />

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {PROFILE.datum.map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] text-[#71717A]">{item.label}</dt>
                <dd
                  className={
                    item.mono
                      ? 'mt-0.5 font-mono text-[12px] text-[#9A9AA6]'
                      : 'mt-0.5 text-[13px] text-[#E2E8F0]'
                  }
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
