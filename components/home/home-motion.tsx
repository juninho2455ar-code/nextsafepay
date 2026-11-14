'use client'

import { useEffect } from 'react'

const targets = [
  '.nsp-story-head', '.nsp-story-copy', '.nsp-story-rail > div',
  '.nsp-section-head', '.nsp-service-feature', '.nsp-service-stack > article',
  '.nsp-api-copy', '.nsp-code-window', '.nsp-fees-intro', '.nsp-calculator-body',
  '.nsp-assurance-grid > div', '.nsp-assurance-list > article', '.nsp-faq-grid > div',
  '.nsp-faq-items', '.nsp-end-inner > h2',
]

/** Progressive enhancement: content remains visible before hydration and without JS. */
export function HomeMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const root = document.querySelector('.nsp-home')
    if (!root) return
    const elements = Array.from(root.querySelectorAll<HTMLElement>(targets.join(',')))
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('nsp-inview')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' })
    elements.forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return
      element.classList.add('nsp-motion-appear')
      observer.observe(element)
    })
    root.classList.add('nsp-motion-ready')
    return () => { observer.disconnect(); root.classList.remove('nsp-motion-ready') }
  }, [])
  return null
}
