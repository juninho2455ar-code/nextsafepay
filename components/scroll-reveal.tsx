'use client'
import { useEffect } from 'react'

export function ScrollReveal() {
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('.sp-site [data-reveal], .sp-site .sp-product-card, .sp-site .sp-fee-card, .sp-site .sp-resource-card, .sp-site .sp-about-feature, .sp-site .sp-steps-grid article')
    nodes.forEach((node, index) => { if (!node.dataset.reveal) node.dataset.reveal = index % 3 === 0 ? 'scale' : index % 3 === 1 ? 'left' : 'rise' })
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(node => node.classList.add('sp-revealed'))
      return
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('sp-revealed'); observer.unobserve(entry.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])
  return null
}
