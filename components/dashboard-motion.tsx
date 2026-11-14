'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/** Reveal major content regions without delaying controls or transaction rows. */
export function DashboardMotion() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const root = document.querySelector('[data-dashboard-shell]')
    if (!root) return
    const targets = Array.from(root.querySelectorAll<HTMLElement>(
      'main[data-dashboard] .home-activity, main[data-dashboard] .home-recent, main[data-dashboard] .finance-overview, main[data-dashboard] > div > section, .ai-page .ai-endpoint, .ai-page .ai-grid'
    ))
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('dashboard-reveal-visible')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.08, rootMargin: '0px 0px 48px 0px' })

    const frame = requestAnimationFrame(() => {
      for (const target of targets) {
        target.classList.add('dashboard-reveal')
        observer.observe(target)
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      for (const target of targets) target.classList.remove('dashboard-reveal', 'dashboard-reveal-visible')
    }
  }, [pathname])

  return null
}
