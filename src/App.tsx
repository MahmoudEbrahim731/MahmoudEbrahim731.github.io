import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { NAV_LINKS, PROFILE, type CredentialItem } from './data/portfolio'
import { ApproachSection } from './components/ApproachSection'
import { CertificateModal } from './components/CertificateModal'
import { CommandPalette } from './components/CommandPalette'
import { ContactFooter } from './components/ContactFooter'
import { CornerCrosshair } from './components/CornerCrosshair'
import { CredentialsSection } from './components/CredentialsSection'
import { FilmGrain } from './components/FilmGrain'
import { HeroSection } from './components/HeroSection'
import { ScrollProgressBar } from './components/ScrollProgressBar'
import { SelectedWorkSection } from './components/SelectedWorkSection'
import { Toast } from './components/MotionPrimitives'

function copyViaTextarea(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  let succeeded = false
  try {
    succeeded = document.execCommand('copy')
  } finally {
    textarea.remove()
  }
  return succeeded
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return copyViaTextarea(text)
    }
  }
  return copyViaTextarea(text)
}

function subscribeCommandShortcut(onToggle: () => void): () => void {
  const handleGlobalShortcut = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      onToggle()
    }
  }
  window.addEventListener('keydown', handleGlobalShortcut)
  return () => window.removeEventListener('keydown', handleGlobalShortcut)
}

export function App() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [activeCredential, setActiveCredential] = useState<CredentialItem | null>(null)
  const [copied, setCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 2400)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const handleCopyEmail = useCallback(() => {
    void copyText(PROFILE.email).then((ok) => {
      if (ok) {
        setCopied(true)
        setToastMessage(`Copied ${PROFILE.email}`)
        window.setTimeout(() => setCopied(false), 2000)
      } else {
        setToastMessage(`Email: ${PROFILE.email}`)
      }
    })
  }, [])

  useEffect(() => subscribeCommandShortcut(() => setPaletteOpen((prev) => !prev)), [])

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen bg-[#060608] text-[#F5F5F7]">
        <ScrollProgressBar />
        <FilmGrain />

        <header className="sticky top-0 z-30 border-b border-[rgba(255,255,255,0.08)] bg-[#060608]/90 backdrop-blur-sm">
          <div className="relative mx-auto flex h-16 max-w-[960px] items-center justify-between px-6 sm:px-8 md:border-x md:border-[rgba(255,255,255,0.08)]">
            <a
              href="#top"
              className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] text-[#F5F5F7] transition-colors hover:text-[#D4C5B0]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="shrink-0 text-[#D4C5B0]"
              >
                <rect
                  x="0.5"
                  y="0.5"
                  width="15"
                  height="15"
                  stroke="rgba(255,255,255,0.16)"
                />
                <path
                  d="M4.5 11.5V4.5L8 8.2L11.5 4.5V11.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </svg>
              <span>{PROFILE.name}</span>
            </a>

            <nav
              aria-label="Primary"
              className="flex shrink-0 items-center gap-4 text-[13px] text-[#9A9AA6] sm:gap-7"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className={`${
                    item.label === 'Work' ? 'inline-flex' : 'hidden sm:inline-flex'
                  } whitespace-nowrap transition-colors hover:text-[#F5F5F7]`}
                >
                  {item.label}
                </a>
              ))}

              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Open command palette"
                className="inline-flex h-7 shrink-0 items-center border border-[rgba(255,255,255,0.12)] bg-[#0D0E12] px-2 font-mono text-[11px] text-[#9A9AA6] transition-colors hover:border-[#D4C5B0]/50 hover:text-[#F5F5F7]"
              >
                ⌘K
              </button>
            </nav>

            <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -left-[5.5px] z-20" />
            <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -right-[5.5px] z-20" />
          </div>
        </header>

        <main>
          <HeroSection copied={copied} onCopyEmail={handleCopyEmail} />
          <ApproachSection />
          <SelectedWorkSection />
          <CredentialsSection onSelectCredential={setActiveCredential} />
          <ContactFooter copied={copied} onCopyEmail={handleCopyEmail} />
        </main>

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onCopyEmail={handleCopyEmail}
        />

        <CertificateModal
          credential={activeCredential}
          onClose={() => setActiveCredential(null)}
        />

        <Toast message={toastMessage} />
        <SpeedInsights />
      </div>
    </MotionConfig>
  )
}

export default App
