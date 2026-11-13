'use client'

import { useEffect, useState } from 'react'
import { getPublicPlans, type PublicPlan } from '@/lib/publicConfig'

// Cache de módulo: navbar, footer e home compartilham uma única requisição
let cached: PublicPlan[] | null = null
let inflight: Promise<PublicPlan[]> | null = null

function load(): Promise<PublicPlan[]> {
  if (cached) return Promise.resolve(cached)
  if (!inflight) {
    inflight = getPublicPlans()
      .then((plans) => { cached = plans; return plans })
      .catch(() => [] as PublicPlan[]) // na dúvida (API fora), esconde "Preços"
      .finally(() => { inflight = null })
  }
  return inflight
}

/**
 * hasPlans começa em false: o link "Preços" só aparece depois de confirmar
 * que existe pelo menos um plano ativo.
 */
export function usePublicPlans() {
  const [plans, setPlans] = useState<PublicPlan[] | null>(cached)
  useEffect(() => {
    let alive = true
    load().then((p) => { if (alive) setPlans(p) })
    return () => { alive = false }
  }, [])
  return { plans: plans || [], hasPlans: !!plans && plans.length > 0, loaded: plans !== null }
}
