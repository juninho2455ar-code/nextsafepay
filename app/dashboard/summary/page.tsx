'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { addDays, format, startOfDay, startOfYear, subDays } from 'date-fns'
import { ArrowRight, CheckCircle2, Percent, ReceiptText, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardHeader } from '@/components/dashboard-header'
import { DashboardMetric } from '@/components/dashboard-metric'
import { useBalanceVisibility } from '@/components/dashboard-visibility'
import { listTransactions, type Transaction } from '@/lib/wallet'

const periodLabels = {
  today: 'Hoje',
  '7days': 'Últimos 7 dias',
  '30days': 'Últimos 30 dias',
  year: 'Este ano',
  all: 'Todo o período',
} as const

type Period = keyof typeof periodLabels
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const approved = (transaction: Transaction) => ['COMPLETED', 'PAID'].includes(transaction.status.toUpperCase())

function feeOf(transaction: Transaction): number | null {
  const { originalData: source, transactionType: type } = transaction
  if (type !== 'payment' && type !== 'withdraw') return 0
  if (typeof source?.fee === 'number') return source.fee
  if (type === 'withdraw' && typeof source?.metadata?.fee === 'number') return source.metadata.fee
  if (type === 'payment' && typeof source?.value === 'number' && typeof source?.netValue === 'number') return source.value - source.netValue
  return null
}

export default function SummaryPage() {
  const { showBalance } = useBalanceVisibility()
  const [period, setPeriod] = useState<Period>('30days')
  const [transactions, setTransactions] = useState<Transaction[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    async function load() {
      const all: Transaction[] = []
      let page = 1
      while (alive) {
        const response = await listTransactions({ limit: 100, page })
        if (!response.success) throw new Error('Falha ao consultar transações')
        all.push(...response.data.transactions)
        if (!response.data.pagination?.hasMore || response.data.transactions.length === 0) break
        page++
      }
      if (alive) setTransactions(all)
    }
    void load().catch(() => { if (alive) setError(true) })
    return () => { alive = false }
  }, [attempt])

  const stats = useMemo(() => {
    const today = startOfDay(new Date())
    const start = { today, '7days': subDays(today, 6), '30days': subDays(today, 29), year: startOfYear(today), all: new Date(0) }[period]
    const end = addDays(today, 1)
    const entries = (transactions ?? []).filter(transaction => {
      const date = new Date(transaction.date)
      return date >= start && date < end
    })
    const counts = { approved: 0, pending: 0, cancelled: 0, other: 0 }
    let income = 0, expense = 0, incomingCount = 0, outgoingCount = 0, pix = 0
    let incomingFees = 0, outgoingFees = 0, hasUnknownFee = false
    const daily = new Map<string, { date: string; Entradas: number; Saídas: number }>()
    for (const transaction of entries) {
      const status = transaction.status.toUpperCase()
      if (!approved(transaction)) {
        if (['PENDING', 'PROCESSING', 'ACTIVE', 'WAITING', 'QUEUED'].includes(status)) counts.pending++
        else if (['CANCELLED', 'CANCELED', 'EXPIRED', 'FAILED', 'REJECTED'].includes(status)) counts.cancelled++
        else counts.other++
        continue
      }
      counts.approved++
      const cents = Math.abs(transaction.amount)
      const fee = feeOf(transaction)
      if (fee === null) hasUnknownFee = true
      if (transaction.type === 'income') {
        income += cents
        incomingCount++
        incomingFees += fee ?? 0
      } else {
        expense += cents
        outgoingCount++
        outgoingFees += fee ?? 0
      }
      if (transaction.transactionType === 'payment') pix++
      const key = format(new Date(transaction.date), 'yyyy-MM-dd')
      const point = daily.get(key) ?? { date: format(new Date(transaction.date), 'dd/MM/yy'), Entradas: 0, Saídas: 0 }
      point[transaction.type === 'income' ? 'Entradas' : 'Saídas'] += cents / 100
      daily.set(key, point)
    }

    const statuses = [
      { label: 'Aprovadas', total: counts.approved },
      { label: 'Pendentes', total: counts.pending },
      { label: 'Canceladas', total: counts.cancelled },
      ...(counts.other ? [{ label: 'Outros', total: counts.other }] : []),
    ]
    const flow = Array.from(daily.keys()).sort().map(key => daily.get(key)!)
    return { income, expense, incomingCount, outgoingCount, pix, incomingFees, outgoingFees, hasUnknownFee, statuses, flow }
  }, [transactions, period])

  const money = (cents: number) => showBalance ? currency.format(cents / 100) : '••••••'
  const count = (value: number) => value.toLocaleString('pt-BR')
  const metrics = [
    { label: 'Volume transacionado', value: money(stats.income + stats.expense), detail: `Entradas: ${money(stats.income)} · Saídas: ${money(stats.expense)}`, icon: Wallet },
    { label: 'Ticket médio', value: money(stats.incomingCount ? stats.income / stats.incomingCount : 0), detail: 'Valor médio por transação de entrada.', icon: ReceiptText },
    { label: 'Taxas da plataforma', value: stats.hasUnknownFee ? '—' : money(stats.incomingFees + stats.outgoingFees), detail: stats.hasUnknownFee ? 'A API não detalha todas as taxas do período.' : `Entradas: ${money(stats.incomingFees)} · Saídas: ${money(stats.outgoingFees)}`, icon: Percent },
    { label: 'Total de transações aprovadas', value: count(stats.incomingCount + stats.outgoingCount), detail: `Entradas: ${count(stats.incomingCount)} · Saídas: ${count(stats.outgoingCount)}`, icon: CheckCircle2, tone: 'green' as const },
  ]

  return <main data-dashboard data-screen="summary">
    <div>
      <DashboardHeader>
        <select className="dash-button" aria-label="Período do resumo" value={period} onChange={event => setPeriod(event.target.value as Period)}>
          {Object.entries(periodLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <Link href="/dashboard/transactions" className="dash-button">Abrir extrato <ArrowRight size={14} /></Link>
      </DashboardHeader>

      <div className="dash-card-stack">
        {error && <p className="dash-panel" role="alert">Não foi possível carregar o resumo. <button className="dash-button" onClick={() => { setError(false); setAttempt(value => value + 1) }}>Tentar novamente</button></p>}
        <dl className="dash-metric-grid">
          {metrics.map(metric => <DashboardMetric key={metric.label} {...metric} value={transactions ? metric.value : error ? '—' : '…'} detail={transactions ? metric.detail : undefined} />)}
        </dl>
        <section className="dash-panel">
          <h2>Métodos de pagamento</h2>
          <div className="summary-method">
            <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="37" fill="none" stroke={stats.pix ? '#f7f7f7' : '#222'} strokeWidth="10" /></svg>
            <span className="text-muted-foreground"><i className="summary-method-dot" /> Pix</span>
            <strong>{transactions ? count(stats.pix) : '—'}</strong>
          </div>
        </section>
        <section className="dash-panel">
          <h2>Distribuição por status</h2>
          {!transactions ? <div className="dash-empty">{error ? 'Dados indisponíveis' : 'Carregando transações…'}</div> : <div className="dash-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={stats.statuses}>
                <CartesianGrid vertical={false} stroke="#242424" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#a3a3a3', fontSize: 11 }} />
                <YAxis width={28} allowDecimals={false} domain={[0, (max: number) => max || 4]} axisLine={false} tickLine={false} tick={{ fill: '#a3a3a3', fontSize: 10 }} />
                <Tooltip cursor={{ fill: '#202020' }} contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 10 }} />
                <Bar dataKey="total" name="Transações" fill="#ebebeb" maxBarSize={48} radius={[5, 5, 0, 0]} animationDuration={400} />
              </BarChart>
            </ResponsiveContainer>
          </div>}
        </section>
        <section className="dash-panel">
          <h2>Evolução do período</h2>
          <p className="dash-caption">Entradas e saídas confirmadas.</p>
          {showBalance && stats.flow.length > 0 ? <div className="dash-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={stats.flow}>
                <CartesianGrid vertical={false} stroke="#262626" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={20} tick={{ fill: '#a3a3a3', fontSize: 10 }} />
                <YAxis width={35} axisLine={false} tickLine={false} tick={{ fill: '#a3a3a3', fontSize: 10 }} />
                <Tooltip formatter={value => currency.format(Number(value))} cursor={{ fill: '#222' }} contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 10 }} />
                <Bar dataKey="Entradas" fill="#ededed" maxBarSize={30} radius={[4, 4, 0, 0]} animationDuration={400} />
                <Bar dataKey="Saídas" fill="#7f92ae" maxBarSize={30} radius={[4, 4, 0, 0]} animationDuration={400} />
              </BarChart>
            </ResponsiveContainer>
          </div> : <div className="dash-empty text-muted-foreground">{!showBalance ? 'Valores ocultos' : error ? 'Dados indisponíveis' : transactions ? 'Nenhuma movimentação no período' : 'Carregando movimentações…'}</div>}
        </section>
      </div>
    </div>
  </main>
}
