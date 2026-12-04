import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import type { CredentialItem } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'

interface CertificateModalProps {
  credential: CredentialItem | null
  onClose: () => void
}

export function CertificateModal({ credential, onClose }: CertificateModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!credential) return

    const previousFocus = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [credential, onClose])

  return (
    <AnimatePresence>
      {credential ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060608]/88 p-4 backdrop-blur-md sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[820px] border border-[rgba(255,255,255,0.14)] bg-[#0D0E12]"
          >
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

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(255,255,255,0.08)] px-5 py-4 sm:px-6">
              <div>
                <h3
                  id="cert-modal-title"
                  className="text-[15px] font-medium text-[#F5F5F7]"
                >
                  {credential.title}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-[#71717A]">
                  {credential.issuer} · {credential.meta}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {credential.externalUrl && credential.externalLabel ? (
                  <a
                    href={credential.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border border-[rgba(255,255,255,0.12)] px-3 py-1.5 text-[12px] text-[#D4C5B0] transition-colors hover:border-[#D4C5B0]/50"
                  >
                    <span>Verify on {credential.externalLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close certificate preview"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[rgba(255,255,255,0.12)] text-[#9A9AA6] transition-colors hover:border-[rgba(255,255,255,0.28)] hover:text-[#F5F5F7]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Image Preview */}
            <div className="bg-[#060608] p-3 sm:p-5">
              <img
                src={credential.image}
                alt={credential.imageAlt}
                className="max-h-[72vh] w-full border border-[rgba(255,255,255,0.08)] object-contain"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
