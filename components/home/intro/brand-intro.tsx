'use client'

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { LiquidGlassLogo } from './liquid-glass-logo'
import { RefractedText } from './refracted-text'
import './brand-intro.css'

const LOGO = '/nextsafe-mark.png'
export const INTRO_SESSION_KEY = 'nextsafe-brand-intro-v1'
const OPENING_SECONDS = 6.9
const EXIT_MS = 420

export function BrandIntro({ onDismiss }: { onDismiss: () => void }) {
  const overlay = useRef<HTMLElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const exitTimer = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    if (reduced.matches) {
      onDismiss()
      return
    }
    root.classList.add('nsp-intro-lock')
    skip.current?.focus({ preventScroll: true })
    return () => root.classList.remove('nsp-intro-lock')
  }, [onDismiss])

  const finish = useCallback((restoreFocus = false) => {
    const scene = overlay.current
    if (!scene || scene.dataset.exiting === 'true') return
    scene.dataset.exiting = 'true'
    exitTimer.current = window.setTimeout(() => {
      onDismiss()
      if (restoreFocus) requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }))
    }, EXIT_MS)
  }, [onDismiss])

  useEffect(() => {
    const timer = window.setTimeout(() => finish(), OPENING_SECONDS * 1000 + 260)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleMotion = () => { if (reduced.matches) onDismiss() }
    reduced.addEventListener('change', handleMotion)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish(true)
      if (event.key === 'Tab') {
        event.preventDefault()
        skip.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(exitTimer.current)
      reduced.removeEventListener('change', handleMotion)
      window.removeEventListener('keydown', handleKey)
    }
  }, [finish, onDismiss])

  return (
    <section ref={overlay} className="nsp-brand-intro" role="dialog" aria-modal="true" aria-label="Abertura NextSafe">
      <div className="nsp-brand-intro-stage">
        <div className="nsp-brand-intro-logo">
          <LiquidGlassLogo
            logo={LOGO}
            aria-label="Logo NextSafe"
            ending="logo"
            logoColor="original"
            background="transparent"
            tile={false}
            logoSize={238}
            logoScale={0.87}
            depth={0.9}
            relief={0.25}
            highlights={0.3}
            dropStrength={0.45}
            decay={0.8}
            innerWallFocus={0.26}
            speed={0.85}
            maxDpr={1.5}
            height="100%"
          />
        </div>
        <div className="nsp-brand-intro-text">
          <RefractedText
            text="NEXTSAFE"
            theme="dark"
            topColor="#001f2b"
            bottomColor="#00a5e3"
            beamColor="#0c99f7"
            spectrumWarmColor="#efb39b"
            spectrumMiddleColor="#00d9ff"
            spectrumCoolColor="#12358f"
            reveal
            stagger={0.55}
            liftDuration={1.75}
            ease="power1.out"
            beamFollowsLift={false}
            animateBeam
            openingDuration={OPENING_SECONDS}
            duration={10.5}
            intensity={1}
            dispersion={1.25}
            colorIntensity={0}
            beamPosition={0.5}
            fixedBeam
            paused={false}
            cursorMovesBeam
            fontSize="400px"
            fontFamily="'ReactDrops Square Display', 'Arial Black', sans-serif"
            fontWeight={900}
            letterSpacing="normal"
            extraBold={2.25}
            fontHeight={80}
            cornerRounding={3.2}
          />
        </div>
      </div>
      <button ref={skip} type="button" className="nsp-brand-intro-skip" onClick={() => finish(true)}>Pular abertura <ArrowRight size={16} aria-hidden="true" /></button>
    </section>
  )
}
