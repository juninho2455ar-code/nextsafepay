'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download, ReceiptText } from 'lucide-react'
import { addDays, differenceInCalendarDays, format, startOfDay, startOfMonth, subDays } from 'date-fns'
import { listPayments, type Payment } from '@/lib/wallet'
import { useWallet } from './providers/wallet-provider'
import { useBalanceVisibility } from './dashboard-visibility'
import { DashboardMetric } from './dashboard-metric'

const periods = [
  { id: 'today', label: 'Hoje' },
  { id: 'week', label: '7 dias' },
  { id: 'month', label: '30 dias' },
  { id: 'calendar', label: 'Este mês' },
] as const

type Period = typeof periods[number]['id']
const isPaid = (payment: Payment) => ['PAID', 'COMPLETED'].includes(payment.status.toUpperCase())
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })

function summarize(payments: Payment[], start: Date, end: Date) {
  const created = payments.filter(payment => new Date(payment.createdAt) >= start && new Date(payment.createdAt) < end)
  const paid = payments.filter(payment => {
    const date = new Date(payment.paidAt || payment.updatedAt || payment.createdAt)
    return isPaid(payment) && date >= start && date < end
  })
  const volume = paid.reduce((total, payment) => total + payment.value, 0)
  const cost = paid.reduce((total, payment) => total + (payment.fee ?? (payment.netValue === undefined ? 0 : payment.value - payment.netValue)), 0)
  return {
    paid, volume, cost,
    approval: created.length ? created.filter(isPaid).length / created.length : 0,
    ticket: paid.length ? volume / paid.length : 0,
  }
}

export function DashboardPerformance() {
  const { payments: recent } = useWallet()
  const { showBalance } = useBalanceVisibility()
  const [period, setPeriod] = useState<Period>('week')
  const [payments, setPayments] = useState<Payment[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null)

  useEffect(() => {
    let active = true
    async function load() {
      const result: Payment[] = []
      const cutoff = subDays(startOfDay(new Date()), 60)
      let offset = 0
      let more = true
      while (active && more) {
        const response = await listPayments({ limit: 100, offset })
        if (!response.success) throw new Error('Falha ao consultar pagamentos')
        const { payments: batch, pagination } = response.data
        result.push(...batch)
        offset += batch.length
        // Continue through the loaded history so older charges paid late are counted.
        more = batch.length > 0 && (pagination?.hasMore ?? false) && offset < (pagination?.total ?? Infinity)
      }
      if (active) {
        setPayments(result.filter(payment => new Date(payment.createdAt) >= cutoff ||
          new Date(payment.paidAt || payment.updatedAt || payment.createdAt) >= cutoff))
        setFailed(false)
        setLastLoaded(new Date())
      }
    }
    void load().catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [])

  const { current, previous, chart, days } = useMemo(() => {
    const byId = new Map((payments ?? []).map(payment => [payment.id, payment]))
    recent.forEach(payment => byId.set(payment.id, payment))
    const all = Array.from(byId.values())
    const today = startOfDay(new Date())
    const start = period === 'calendar' ? startOfMonth(today) : subDays(today, period === 'today' ? 0 : period === 'week' ? 6 : 29)
    const end = addDays(today, 1)
    const days = differenceInCalendarDays(end, start)
    const previousStart = subDays(start, days)
    const current = summarize(all, start, end)
    const previous = summarize(all, previousStart, start)
    const chart = Array.from({ length: days === 1 ? 24 : days }, (_, index) => {
      function volumeAt(items: Payment[], first: Date) {
        return items.reduce((sum, payment) => {
          const date = new Date(payment.paidAt || payment.updatedAt || payment.createdAt)
          const match = days === 1 ? date.getHours() === index : differenceInCalendarDays(date, first) === index
          return match ? sum + payment.value / 100 : sum
        }, 0)
      }
      return {
        label: days === 1 ? `${String(index).padStart(2, '0')}:00` : format(addDays(start, index), 'dd/MM'),
        pix: volumeAt(current.paid, start),
        previous: volumeAt(previous.paid, previousStart),
      }
    })
    return { current, previous, chart, days }
  }, [payments, recent, period])

  const money = (cents: number) => !showBalance ? '••••••' : currency.format(cents / 100)
  const loading = payments === null && !failed
  const comparison = (delta: number, display: (value: number) => string) =>
    `${delta === 0 ? '—' : `${delta > 0 ? '+' : '−'}${display(Math.abs(delta))}`} vs ${days === 1 ? 'ontem' : `${days} dias antes`}`
  const metrics = [
    { label: 'Volume total', value: money(current.volume), detail: comparison(current.volume - previous.volume, money) },
    { label: 'Taxa de aprovação', value: percent.format(current.approval), detail: comparison(current.approval - previous.approval, percent.format) },
    { label: 'Ticket médio', value: money(current.ticket), detail: comparison(current.ticket - previous.ticket, money) },
    { label: 'Custo total', value: money(current.cost), detail: `${percent.format(current.volume ? current.cost / current.volume : 0)} do volume` },
  ]

  function exportCsv() {
    const decimal = (value: number) => value.toFixed(2).replace('.', ',')
    const content = ['Data;Pix (R$);Período anterior (R$)', ...chart.map(point => `${point.label};${decimal(point.pix)};${decimal(point.previous)}`)].join('\r\n')
    const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `nextsafepay-desempenho-${period}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <section className="home-performance" aria-labelledby="performance-heading">
    <div className="home-performance-heading">
      <h2 id="performance-heading">Desempenho</h2>
      {lastLoaded && <time className="home-update" dateTime={lastLoaded.toISOString()}>Atualizado às {format(lastLoaded, 'HH:mm')}</time>}
    </div>
    <div className="home-period-tools">
      <div className="dash-segments" role="group" aria-label="Período do desempenho">
        {periods.map(item => <button key={item.id} type="button" aria-pressed={period === item.id} onClick={() => setPeriod(item.id)}>{item.label}</button>)}
      </div>
      <button type="button" className="dash-button" disabled={loading || !showBalance} onClick={exportCsv}><Download size={13} /> Exportar CSV</button>
    </div>
    {failed && <p className="dash-caption" role="status">Exibindo os pagamentos recentes. O histórico completo está temporariamente indisponível.</p>}
    <dl className="dash-metric-grid dash-metric-compact">
      {metrics.map(metric => <DashboardMetric key={metric.label} {...metric} value={loading ? '…' : metric.value} detail={loading || !showBalance ? undefined : metric.detail} />)}
    </dl>
    <section className="dash-panel" aria-label="Volume de Pix">
      <div className="dash-panel-heading">
        <h2>Volume</h2>
        <div className="dashboard-legend"><span><i /> Pix</span><span><i className="is-previous" /> período anterior</span></div>
      </div>
      {showBalance && !loading ? <div className="dash-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart accessibilityLayer data={chart} margin={{ top: 7, left: 0, right: 5, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#232323" strokeDasharray="3 5" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={17} tick={{ fill: '#888', fontSize: 10 }} />
            <YAxis width={28} axisLine={false} tickLine={false} domain={[0, (max: number) => max || 4]} tick={{ fill: '#888', fontSize: 10 }} />
            <Tooltip cursor={{ stroke: '#323232' }} content={({ active, label, payload }) => active && payload?.length ? <div className="dash-chart-tip">
              <p className="text-muted-foreground">{label}</p>
              <p className="text-muted-foreground">Período anterior · {currency.format(Number(payload[0].payload.previous))}</p>
              <p>Pix · {currency.format(Number(payload[0].payload.pix))}</p>
            </div> : null} />
            <Line dataKey="previous" stroke="#888" strokeDasharray="4 4" dot={false} isAnimationActive={false} />
            <Line dataKey="pix" stroke="#fff" strokeWidth={2} dot={false} activeDot={{ r: 3 }} animationDuration={420} />
          </LineChart>
        </ResponsiveContainer>
      </div> : <div className="dash-empty">{loading ? 'Carregando volume…' : 'Valores ocultos'}</div>}
    </section>
    <div className="home-breakdown">
      <div className="dash-card-stack">
        <section className="dash-panel">
          <h2>Por método</h2>
          <div className="home-method-bar" data-paid={current.paid.length > 0} />
          <dl>
            <div className="dash-data-row"><dt><span className="text-foreground">Pix</span><small className="block">{current.paid.length ? '100%' : '0,0%'} · {current.paid.length} vendas</small></dt><dd>{loading ? '…' : money(current.volume)}</dd></div>
            <div className="dash-data-row"><dt>Pix gerados que foram pagos</dt><dd>{loading ? '…' : percent.format(current.approval)}</dd></div>
          </dl>
        </section>
        <section className="dash-panel">
          <div className="dash-panel-heading"><h2>Recebíveis Pix</h2><Link href="/dashboard/financeiro">Ver financeiro →</Link></div>
          <div className="dash-empty"><ReceiptText size={20} /><p>Consulte os valores a receber</p><Link href="/dashboard/transactions?category=payment">Ver cobranças</Link></div>
        </section>
      </div>
      <section className="dash-panel">
        <div className="dash-panel-heading"><h2>Vendas por região</h2><span className="dash-caption">{periods.find(item => item.id === period)?.label}</span></div>
        <figure className="home-region-map">
          <Image src="/dashboard/brazil.svg" alt="Mapa do Brasil dividido por estado" width={613} height={639} unoptimized />
        </figure>
        <div className="dash-empty">
          <p>{loading ? 'Carregando vendas…' : current.paid.length ? 'Região indisponível' : 'Sem vendas no período'}</p>
          <small>A carteira ainda não disponibiliza a localização dos pagamentos Pix.</small>
          <a className="text-muted-foreground" href="https://mapsvg.com/maps/brazil" target="_blank" rel="noreferrer">Mapa por MapSVG · CC BY 4.0</a>
        </div>
      </section>
    </div>
  </section>
}
