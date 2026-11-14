'use client'

import { useState, useMemo, useEffect } from 'react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { DashboardHeader } from '@/components/dashboard-header'
import { FinanceiroOverview } from '@/components/financeiro-overview'
import { RippleButton } from '@/components/ripple-button'
import { Skeleton } from '@/components/ui/skeleton'
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { format, subDays, startOfDay, endOfDay, startOfYear, parseISO, eachDayOfInterval, isSameDay, eachHourOfInterval, isSameHour } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { listPayments, listWithdraws, getBalance, listTransactions } from '@/lib/wallet'
import { useAuth } from '@/hooks/useAuth'
import { CalendarIcon, Wallet, TrendingUp, TrendingDown } from 'lucide-react'

type PeriodFilter = 'today' | '7days' | '30days' | 'year' | 'all'

interface Transaction {
  id: string
  date: Date
  description: string
  amount: number
  type: 'income' | 'expense'
  status: string
}

export default function SummaryPage() {
  const { user } = useAuth() // Usar useAuth para manter estado do usuário sincronizado
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('30days')
  const [loading, setLoading] = useState(true)
  const [payments, setPayments] = useState<any[]>([])
  const [withdraws, setWithdraws] = useState<any[]>([])
  const [balance, setBalance] = useState<number | null>(null)

  // Carregar dados reais
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        // Buscar todas as transações (pagamentos, saques, transferências)
        const [transactionsRes, balanceRes] = await Promise.all([
          listTransactions({ limit: 1000 }),
          getBalance()
        ])

        const rawTransactions = transactionsRes.data.transactions || []

        // Converter para o formato interno usado pela página
        const mappedTransactions: Transaction[] = rawTransactions.map(t => {
          const amountInReais = t.amount / 100
          // t.date pode ser Date ou string ISO dependendo da resposta
          const dateValue = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)

          return {
            id: t.id,
            date: dateValue,
            description: t.description,
            // Para despesas, manter negativo conforme lógica existente da página
            amount: t.type === 'expense' ? -amountInReais : amountInReais,
            type: t.type,
            status: t.status
          }
        })

        // Filtrar apenas completadas/pagas
        const completedTransactions = mappedTransactions.filter(t =>
          t.status === 'COMPLETED' || t.status === 'PAID'
        )

        // Ordenar por data
        completedTransactions.sort((a, b) => a.date.getTime() - b.date.getTime())

        setPayments(completedTransactions) // Usando state 'payments' temporariamente para armazenar tudo ou refatorar state
        setWithdraws([]) // Não usado mais separadamente

        // Atualizar state de balance
        setBalance(balanceRes.data.balance.total / 100)
      } catch (error) {
        console.error('Erro ao carregar dados:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // State simplificado: 'payments' agora contém todas as transações processadas
  const allTransactions = useMemo(() => {
    return payments // Já formatado e ordenado no useEffect
  }, [payments])

  // Filtrar transações baseado no período selecionado
  const filteredTransactions = useMemo(() => {
    const now = new Date()
    let startDate: Date

    switch (periodFilter) {
      case 'today':
        startDate = startOfDay(now)
        break
      case '7days':
        startDate = startOfDay(subDays(now, 7))
        break
      case '30days':
        startDate = startOfDay(subDays(now, 30))
        break
      case 'year':
        startDate = startOfYear(now)
        break
      case 'all':
        startDate = new Date(2020, 0, 1) // Data muito antiga para pegar tudo
        break
    }

    return allTransactions.filter(t => t.date >= startDate && t.date <= endOfDay(now))
  }, [periodFilter, allTransactions])

  // Calcular estatísticas
  const stats = useMemo(() => {
    const now = new Date()
    let startDate: Date
    switch (periodFilter) {
      case 'today':
        startDate = startOfDay(now)
        break
      case '7days':
        startDate = startOfDay(subDays(now, 7))
        break
      case '30days':
        startDate = startOfDay(subDays(now, 30))
        break
      case 'year':
        startDate = startOfYear(now)
        break
      case 'all':
        startDate = new Date(2020, 0, 1)
        break
    }

    // Calcular entradas e saídas do período
    const totalIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)

    const totalExpense = Math.abs(filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0))

    // Calcular saldo inicial: soma de todas as transações ANTES do período filtrado
    // Isso nos dá o saldo que existia no início do período
    const transactionsBeforePeriod = allTransactions.filter(t => t.date < startDate)
    const incomeBeforePeriod = transactionsBeforePeriod
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    const expenseBeforePeriod = Math.abs(transactionsBeforePeriod
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0))

    const initialBalance = incomeBeforePeriod - expenseBeforePeriod

    const transactionVolume = totalIncome + totalExpense
    const totalTransactions = filteredTransactions.length
    const averageTicket = totalTransactions > 0 ? transactionVolume / totalTransactions : 0

    return {
      initialBalance,
      totalIncome,
      totalExpense,
      availableBalance: balance || 0,
      transactionVolume,
      totalTransactions,
      averageTicket,
    }
  }, [filteredTransactions, balance, periodFilter, allTransactions])

  // Preparar dados para o gráfico
  const chartData = useMemo(() => {
    const now = new Date()
    let startDate: Date
    let points: Date[] = []
    let mode: 'hour' | 'day' | 'month' = 'day'

    try {
      if (periodFilter === 'today') {
        startDate = startOfDay(now)
        points = eachHourOfInterval({ start: startDate, end: now })
        mode = 'hour'
      } else if (periodFilter === 'year') {
        startDate = startOfYear(now)
        // Usar meses para o filtro de ano
        const { eachMonthOfInterval } = require('date-fns')
        points = eachMonthOfInterval({ start: startDate, end: now })
        mode = 'month'
      } else {
        switch (periodFilter) {
          case '7days':
            startDate = startOfDay(subDays(now, 7))
            break
          case '30days':
            startDate = startOfDay(subDays(now, 30))
            break
          case 'all':
            if (allTransactions.length > 0) {
              startDate = startOfDay(allTransactions[0].date)
            } else {
              startDate = startOfDay(subDays(now, 30))
            }
            break
          default:
            startDate = startOfDay(subDays(now, 30))
        }

        if (startDate > now) startDate = startOfDay(now)
        points = eachDayOfInterval({ start: startDate, end: now })
        mode = 'day'
      }
    } catch (e) {
      console.error('Erro ao gerar pontos do gráfico:', e)
      points = [now]
    }

    let runningBalance = stats.initialBalance

    return points.map(point => {
      let displayDate: string
      if (mode === 'hour') {
        displayDate = format(point, 'HH:mm', { locale: ptBR })
      } else if (mode === 'month') {
        displayDate = format(point, 'MMM/yy', { locale: ptBR })
      } else {
        displayDate = format(point, 'dd/MM', { locale: ptBR })
      }

      // Filtrar transações do ponto
      const { isSameMonth } = require('date-fns')
      const transactionsInPoint = filteredTransactions.filter(t => {
        if (mode === 'hour') return isSameHour(t.date, point)
        if (mode === 'month') return isSameMonth(t.date, point)
        return isSameDay(t.date, point)
      })

      let income = 0
      let expense = 0

      transactionsInPoint.forEach(t => {
        if (t.type === 'income') {
          income += t.amount
        } else {
          expense += Math.abs(t.amount)
        }
      })

      runningBalance += income - expense

      return {
        date: displayDate,
        fullDate: point,
        income,
        expense,
        volume: income + expense,
        runningBalance
      }
    })
  }, [filteredTransactions, stats.initialBalance, periodFilter, allTransactions])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  }

  const periodLabels: Record<PeriodFilter, string> = {
    today: 'Hoje',
    '7days': 'Últimos 7 dias',
    '30days': 'Últimos 30 dias',
    year: 'Último ano',
    all: 'Todo o período',
  }

  return (
    <div className="flex h-screen bg-background">
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main data-dashboard data-screen="summary" className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl p-5 sm:p-6 lg:p-8">
            <DashboardHeader loading={loading} />
            <FinanceiroOverview />

            <section className="mt-8" aria-label="Análise financeira">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">Fluxo financeiro</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Entradas e saídas confirmadas no período escolhido.</p>
                </div>
                {!loading && <p className="text-sm tabular-nums text-muted-foreground">{stats.totalTransactions} {stats.totalTransactions === 1 ? 'movimentação' : 'movimentações'}</p>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Período da análise">
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-9 w-28 rounded-lg" />
                  ))
                ) : (
                  (Object.keys(periodLabels) as PeriodFilter[]).map((period) => (
                    <RippleButton
                      key={period}
                      onClick={() => setPeriodFilter(period)}
                      aria-pressed={periodFilter === period}
                      className={`min-h-10 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${periodFilter === period
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-transparent text-muted-foreground hover:border-foreground/50 hover:text-foreground'
                        }`}
                    >
                      {periodLabels[period]}
                    </RippleButton>
                  ))
                )}
              </div>
              {loading ? <Skeleton className="mt-6 h-48 w-full rounded-xl" /> : (
                <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
                  <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] lg:gap-10">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Resultado do período</p>
                      <p className={`mt-3 break-words text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl ${stats.totalIncome - stats.totalExpense < 0 ? 'text-rose-400' : 'text-foreground'}`}>
                        {formatCurrency(stats.totalIncome - stats.totalExpense)}
                      </p>
                      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">Diferença entre entradas e saídas confirmadas em {periodLabels[periodFilter].toLowerCase()}.</p>
                    </div>
                    <dl className="divide-y divide-border border-t border-border lg:border-t-0">
                      <div className="flex items-center justify-between gap-4 py-3 first:pt-0"><dt className="text-sm text-muted-foreground">Entradas</dt><dd className="font-semibold tabular-nums text-emerald-400">{formatCurrency(stats.totalIncome)}</dd></div>
                      <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm text-muted-foreground">Saídas</dt><dd className="font-semibold tabular-nums text-foreground">{formatCurrency(stats.totalExpense)}</dd></div>
                      <div className="flex items-center justify-between gap-4 py-3 last:pb-0"><dt className="text-sm text-muted-foreground">Volume movimentado</dt><dd className="font-semibold tabular-nums text-foreground">{formatCurrency(stats.transactionVolume)}</dd></div>
                    </dl>
                  </div>
                  <dl className="grid gap-px border-t border-border bg-border sm:grid-cols-3">
                    <div className="bg-card px-6 py-5"><dt className="text-sm text-muted-foreground">Saldo disponível agora</dt><dd className="mt-2 text-xl font-semibold tabular-nums text-foreground">{formatCurrency(stats.availableBalance)}</dd></div>
                    <div className="bg-card px-6 py-5"><dt className="text-sm text-muted-foreground">Ticket médio no período</dt><dd className="mt-2 text-xl font-semibold tabular-nums text-foreground">{formatCurrency(stats.averageTicket)}</dd></div>
                    <div className="bg-card px-6 py-5"><dt className="text-sm text-muted-foreground">Transações confirmadas</dt><dd className="mt-2 text-xl font-semibold tabular-nums text-foreground">{stats.totalTransactions}</dd></div>
                  </dl>
                </div>
              )}
            </section>

            {/* Gráfico */}
            <section className="mt-8 rounded-xl border border-border bg-card p-5 sm:p-7" aria-label="Evolução do fluxo financeiro">
              {loading ? (
                <Skeleton className="h-7 w-48 mb-6 rounded-md" />
              ) : (
                <div className="mb-6"><h2 className="text-lg font-semibold text-foreground">Evolução do período</h2><p className="mt-1 text-sm text-muted-foreground">Valores confirmados por {periodFilter === 'today' ? 'hora' : periodFilter === 'year' ? 'mês' : 'dia'}.</p></div>
              )}

              {loading ? (
                <Skeleton className="h-[260px] sm:h-[320px] w-full rounded-lg" />
              ) : stats.totalTransactions > 0 && chartData.length > 0 ? (
                <div className="h-[260px] w-full sm:h-[320px]" role="img" aria-label={`Gráfico de evolução financeira de ${periodLabels[periodFilter].toLowerCase()}: entradas ${formatCurrency(stats.totalIncome)}, saídas ${formatCurrency(stats.totalExpense)}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                      <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                      <XAxis
                        dataKey="date"
                        stroke="rgba(255,255,255,0.3)"
                        style={{ fontSize: '10px' }}
                        tick={{ fill: 'rgba(255,255,255,0.5)' }}
                        tickLine={false}
                        axisLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        stroke="rgba(255,255,255,0.3)"
                        style={{ fontSize: '10px' }}
                        tick={{ fill: 'rgba(255,255,255,0.5)' }}
                        tickLine={false}
                        axisLine={false}
                        width={50}
                        tickFormatter={(value) => {
                          if (value >= 1000) return `${(value / 1000).toFixed(0)}k`
                          return value.toFixed(0)
                        }}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="min-w-[180px] rounded-lg border border-border bg-background p-3 shadow-lg">
                                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/50">
                                  <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                                  <span className="text-sm font-medium">{label}</span>
                                </div>
                                <div className="space-y-1.5">
                                  {payload.map((entry: any, index: number) => {
                                    let icon = <Wallet className="w-3.5 h-3.5" />
                                    let label = entry.name
                                    if (entry.name === 'runningBalance') {
                                      icon = <Wallet className="w-3.5 h-3.5" />
                                      label = 'Saldo'
                                    } else if (entry.name === 'income') {
                                      icon = <TrendingUp className="w-3.5 h-3.5" />
                                      label = 'Entradas'
                                    } else if (entry.name === 'expense') {
                                      icon = <TrendingDown className="w-3.5 h-3.5" />
                                      label = 'Saídas'
                                    }

                                    return (
                                      <div key={index} className="flex items-center justify-between gap-4 text-xs">
                                        <div className="flex items-center gap-1.5" style={{ color: entry.stroke }}>
                                          {icon}
                                          <span>{label}</span>
                                        </div>
                                        <span className="font-medium tabular-nums">
                                          {formatCurrency(entry.value)}
                                        </span>
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            )
                          }
                          return null
                        }}
                      />
                      {/* Linha de Saldo - Principal */}
                      <Area
                        type="monotone"
                        dataKey="runningBalance"
                        stroke="#3b82f6"
                        fillOpacity={0}
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 4, fill: '#3b82f6' }}
                      />
                      {/* Entradas */}
                      <Area
                        type="monotone"
                        dataKey="income"
                        stroke="#22c55e"
                        fillOpacity={0}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: '#22c55e' }}
                      />
                      {/* Saídas */}
                      <Area
                        type="monotone"
                        dataKey="expense"
                        stroke="#ef4444"
                        fillOpacity={0}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: '#ef4444' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[280px] sm:h-[400px] flex items-center justify-center text-foreground/60">
                  <div className="text-center">
                    <p className="text-lg mb-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-12 h-12 mx-auto text-foreground/40"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M10.5 6a1.5 1.5 0 113 0v6a1.5 1.5 0 11-3 0V6zM3.75 15.75a1.5 1.5 0 113 0v2.25a1.5 1.5 0 11-3 0v-2.25zM16.5 6a1.5 1.5 0 113 0v6a1.5 1.5 0 11-3 0V6zM3.75 6a1.5 1.5 0 113 0v2.25a1.5 1.5 0 11-3 0V6zM10.5 15.75a1.5 1.5 0 113 0v2.25a1.5 1.5 0 11-3 0v-2.25zM16.5 15.75a1.5 1.5 0 113 0v2.25a1.5 1.5 0 11-3 0v-2.25z"
                        />
                      </svg>
                    </p>
                    <p className="text-sm">Nenhum dado disponível para o período selecionado</p>
                  </div>
                </div>
              )}

              {/* Legenda */}
              {chartData.length > 0 && (
                <div className="flex items-center justify-center gap-4 sm:gap-6 mt-4 sm:mt-6 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-xs sm:text-sm text-foreground/70">Saldo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-xs sm:text-sm text-foreground/70">Entradas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-xs sm:text-sm text-foreground/70">Saídas</span>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
