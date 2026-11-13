'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { DashboardHeader } from '@/components/dashboard-header'
import { getBalance } from '@/lib/wallet'
import { useSocialLinks } from '@/hooks/useSocialLinks'
import { useWallet } from '@/components/providers/wallet-provider'

const rewards = [
  { value: 10000, title: 'Pulseira NextSafe' },
  { value: 30000, title: 'Placa 30k' },
  { value: 50000, title: 'Placa 50k' },
  { value: 100000, title: 'Placa 100k' },
  { value: 500000, title: 'Placa 500k' },
  { value: 1000000, title: 'Placa 1M' },
  { value: 5000000, title: 'Placa 5M' },
  { value: 10000000, title: 'Placa 10M' },
]

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function GoalsPage() {
  const { balance: liveBalance } = useWallet()
  const social = useSocialLinks()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [totalReceived, setTotalReceived] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    const value = liveBalance?.statistics?.totalReceived
    if (typeof value === 'number' && Number.isFinite(value)) {
      setTotalReceived(value / 100)
      setLoadError(false)
    }
  }, [liveBalance])

  useEffect(() => {
    let active = true
    getBalance().then((res) => {
      if (!active) return
      if (res.success && typeof res.data.statistics?.totalReceived === 'number') {
        setTotalReceived(res.data.statistics.totalReceived / 100)
        setLoadError(false)
      } else {
        setLoadError(true)
      }
    }).catch(() => {
      if (active) setLoadError(true)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const current = totalReceived ?? 0
  const nextIndex = rewards.findIndex((reward) => reward.value > current)
  const completed = nextIndex === -1 && totalReceived !== null
  const nextGoal = completed ? null : rewards[nextIndex < 0 ? 0 : nextIndex]
  const previousGoal = completed ? rewards[rewards.length - 2].value : nextIndex > 0 ? rewards[nextIndex - 1].value : 0
  const remaining = nextGoal ? Math.max(0, nextGoal.value - current) : 0
  const stageProgress = nextGoal && totalReceived !== null
    ? Math.min(100, Math.max(0, ((current - previousGoal) / (nextGoal.value - previousGoal)) * 100))
    : completed ? 100 : 0
  const supportUrl = social.support || social.discord

  return (
    <div className="flex h-screen bg-background text-foreground">
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main data-dashboard data-screen="goals" className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-6xl space-y-8 p-5 pb-16 sm:p-8 lg:space-y-10 lg:p-10">
            <DashboardHeader />

            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141b20]" aria-labelledby="goals-progress-title">
              <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(230px,0.7fr)]">
                <div className="p-6 sm:p-8 lg:p-10">
                  <h2 id="goals-progress-title" className="text-xl font-semibold tracking-tight sm:text-2xl">Seu próximo marco</h2>
                  {loading && totalReceived === null ? (
                    <p className="mt-8 text-sm text-muted-foreground" role="status">Carregando recebimentos…</p>
                  ) : totalReceived === null ? (
                    <div className="mt-8 space-y-3">
                      <p className="text-sm text-muted-foreground">Não foi possível consultar seus recebimentos agora.</p>
                      {loadError && <button type="button" onClick={() => window.location.reload()} className="text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Tentar novamente</button>}
                    </div>
                  ) : (
                    <>
                      <p className="mt-7 text-sm text-muted-foreground">{completed ? 'Todos os marcos alcançados' : nextGoal?.title}</p>
                      <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums text-foreground sm:text-5xl">{completed ? money(current) : money(remaining)}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{completed ? 'em recebimentos acumulados' : `faltam para ${money(nextGoal!.value)} em recebimentos`}</p>
                      <div className="mt-8" role="group" aria-label="Progresso da meta atual">
                        <div className="mb-2 flex justify-between gap-4 text-xs tabular-nums text-muted-foreground"><span>{money(previousGoal)}</span><span>{nextGoal ? money(nextGoal.value) : money(rewards[rewards.length - 1].value)}</span></div>
                        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(stageProgress)} aria-label="Progresso até o próximo marco" className="h-2 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${stageProgress}%` }} />
                        </div>
                        <p className="mt-2 text-xs tabular-nums text-muted-foreground">{Math.round(stageProgress)}% desta etapa</p>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex flex-col justify-center border-t border-white/10 bg-white/[0.025] p-6 sm:p-8 lg:border-l lg:border-t-0">
                  <p className="text-sm text-muted-foreground">Total recebido na conta</p>
                  <p className="mt-3 break-words text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">{totalReceived === null ? '—' : totalReceived.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                  <p className="mt-4 text-xs leading-5 text-muted-foreground">As metas consideram os recebimentos acumulados, não o saldo disponível.</p>
                </div>
              </div>
            </section>

            <section aria-labelledby="milestones-title">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="milestones-title" className="text-xl font-semibold tracking-tight">Marcos de recebimento</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Acompanhe cada etapa a partir dos valores recebidos.</p>
                </div>
                {totalReceived !== null && <p className="text-sm tabular-nums text-muted-foreground">{rewards.filter((reward) => current >= reward.value).length} de {rewards.length} alcançados</p>}
              </div>
              <ol className="overflow-hidden rounded-2xl border border-white/10 bg-[#14171a]">
                {rewards.map((reward, index) => {
                  const unlocked = totalReceived !== null && current >= reward.value
                  const upcoming = totalReceived !== null && !completed && index === nextIndex
                  return (
                    <li key={reward.value} className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-b border-white/10 px-5 py-5 last:border-b-0 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:px-7 ${upcoming ? 'bg-primary/[0.07]' : ''}`}>
                      <span aria-hidden="true" className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${unlocked ? 'border-primary/40 bg-primary/10 text-primary' : upcoming ? 'border-primary text-primary' : 'border-white/15 text-muted-foreground'}`}>{unlocked ? <Check size={17} strokeWidth={2} /> : String(index + 1).padStart(2, '0')}</span>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">{reward.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{totalReceived === null ? 'Aguardando dados' : unlocked ? 'Meta atingida' : upcoming ? 'Próxima meta' : 'Meta futura'}</p>
                      </div>
                      <p className="col-start-2 text-sm font-semibold tabular-nums text-foreground sm:col-start-3">{money(reward.value)}</p>
                    </li>
                  )
                })}
              </ol>
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#14171a] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7" aria-labelledby="goal-support-title">
              <div>
                <h2 id="goal-support-title" className="text-base font-semibold">Já alcançou um marco?</h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">Fale com o suporte para consultar a disponibilidade e a solicitação do prêmio correspondente.</p>
              </div>
              {supportUrl && <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 text-sm font-medium text-foreground hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Falar com o suporte <ArrowUpRight size={16} aria-hidden="true" /></a>}
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
