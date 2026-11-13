'use client'

import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

const revealTargets = [
  '.nsp-story-head', '.nsp-story-copy', '.nsp-story-rail > div',
  '.nsp-section-head', '.nsp-service-feature', '.nsp-service-stack > article',
  '.nsp-api-copy', '.nsp-code-window', '.nsp-fees-intro', '.nsp-calculator-body',
  '.nsp-assurance-grid > div', '.nsp-assurance-list > article', '.nsp-faq-grid > div',
  '.nsp-faq-items', '.nsp-end-inner > h2',
]

/** Progressive enhancement: leaves all content visible if JavaScript is unavailable. */
export function HomeMotion() {
  const ribbon = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ribbon, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['-10%', '5%'])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const home = document.querySelector('.nsp-home')
    if (!home || !('IntersectionObserver' in window)) return
    const els = Array.from(home.querySelectorAll<HTMLElement>(revealTargets.join(',')))
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('nsp-inview')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.09, rootMargin: '0px 0px -35px 0px' })
    els.forEach((el) => {
      el.classList.add('nsp-motion-appear')
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) el.classList.add('nsp-inview')
      else observer.observe(el)
    })
    home.classList.add('nsp-motion-ready')

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const cards = finePointer ? Array.from(home.querySelectorAll<HTMLElement>('.nsp-service-feature, .nsp-service-stack article')) : []
    const cleanup: Array<() => void> = []
    cards.forEach((el) => {
      const move = (event: PointerEvent) => {
        const bounds = el.getBoundingClientRect()
        const fx = (event.clientX - bounds.left) / bounds.width
        const fy = (event.clientY - bounds.top) / bounds.height
        el.style.setProperty('--nsp-light-x', `${(fx * 100).toFixed(1)}%`)
        el.style.setProperty('--nsp-light-y', `${(fy * 100).toFixed(1)}%`)
        el.style.setProperty('--nsp-card-rx', `${((.5 - fy) * 3.5).toFixed(2)}deg`)
        el.style.setProperty('--nsp-card-ry', `${((fx - .5) * 3.5).toFixed(2)}deg`)
      }
      const reset = () => {
        el.style.setProperty('--nsp-card-rx', '0deg')
        el.style.setProperty('--nsp-card-ry', '0deg')
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', reset)
      cleanup.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', reset) })
    })
    return () => { observer.disconnect(); cleanup.forEach(fn => fn()); home.classList.remove('nsp-motion-ready') }
  }, [])

  return <section ref={ribbon} className="nsp-diagonal-motion" aria-label="NextSafePay, Pix e integração">
    <motion.div className="nsp-diagonal-inner" style={reduce ? undefined : { x }} aria-hidden="true">
      {Array.from({length: 4}).map((_, i) => <span key={i}>PIX QUE FLUI <b>·</b> CONTROLE QUE FICA <b>·</b> NEXTSAFE</span>)}
    </motion.div>
  </section>
}
