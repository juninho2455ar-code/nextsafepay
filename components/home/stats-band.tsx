'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Activity } from 'lucide-react'

interface Stats {
  totalMoneyMoved: number
  activeRegistrations: number
  totalTransactions: number
  generatedAt: string
}

function useCountUp(end: number, duration = 2000, delay = 0) {
  const [count, setCount] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)

  useEffect(() => {
    if (end === 0) return
    const delayTimer = setTimeout(() => setHasStarted(true), delay)
    return () => clearTimeout(delayTimer)
  }, [end, delay])

  useEffect(() => {
    if (!hasStarted || end === 0) return

    let frame: number
    let startTime: number | null = null
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      setCount(Math.floor(easeOutQuart * end))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [hasStarted, end, duration])

  return count
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100)
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

export function StatsBand() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isInView, setIsInView] = useState(false)
  const reduceMotion = useReducedMotion()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000)
        const response = await fetch(`${backendUrl}/api/v1/public-stats`, {
          cache: 'no-store',
          signal: controller.signal,
        })
        clearTimeout(timeoutId)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = await response.json()
        if (data.success) setStats(data.data)
      } catch {
        // falha silenciosa: a banda simplesmente não renderiza
      }
    }
    fetchStats()
    intervalRef.current = setInterval(fetchStats, 30000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const animatedMoney = useCountUp(stats?.totalMoneyMoved || 0, 2200)
  const animatedRegistrations = useCountUp(stats?.activeRegistrations || 0, 1800, 150)
  const animatedTransactions = useCountUp(stats?.totalTransactions || 0, 2000, 300)

  if (!stats) return null

  const items = [
    {
      value: formatCurrency(reduceMotion ? stats.totalMoneyMoved : animatedMoney),
      label: 'Movimentados na plataforma',
      mono: 'VOLUME TOTAL',
    },
    {
      value: formatCompact(reduceMotion ? stats.activeRegistrations : animatedRegistrations),
      label: 'Contas ativas hoje',
      mono: 'CONTAS',
    },
    {
      value: formatCompact(reduceMotion ? stats.totalTransactions : animatedTransactions),
      label: 'Transações processadas',
      mono: 'TRANSAÇÕES',
    },
  ]

  return (
    <motion.section
      initial={false}
      onViewportEnter={() => setIsInView(true)}
      viewport={{ once: true, margin: '-60px' }}
      aria-label="Estatísticas da plataforma em tempo real"
      className="border-b border-foreground/10"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 divide-y divide-foreground/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {items.map((item, i) => (
            <motion.div
              key={item.mono}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
              className="flex flex-col gap-2 py-10 sm:px-10 sm:first:pl-0 sm:last:pr-0"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-foreground/40">
                  {item.mono}
                </span>
                {i === 0 && (
                  <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5">
                    <Activity className="size-2.5 text-emerald-400" aria-hidden />
                    <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400">
                      live
                    </span>
                  </span>
                )}
              </div>
              <p className="text-[2.1rem] font-semibold leading-none tracking-tight text-foreground tabular-nums md:text-[2.5rem]">
                {item.value}
              </p>
              <p className="text-[13px] text-foreground/55">{item.label}</p>
            </motion.div>
          ))}
        </div>
        <p className="border-t border-foreground/[0.06] py-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/35">
          Atualizado a cada 30 segundos · dados públicos da plataforma
        </p>
      </div>
    </motion.section>
  )
}
