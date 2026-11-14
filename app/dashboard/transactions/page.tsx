'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { DashboardHeader } from '@/components/dashboard-header'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendar, faFileExcel, faChevronLeft, faChevronRight, faArrowDown, faArrowUp } from '@fortawesome/free-solid-svg-icons'
import { RippleButton } from '@/components/ripple-button'
import { format, isWithinInterval, startOfDay, endOfDay, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Skeleton } from '@/components/ui/skeleton'
import { TransactionDetailsModal } from '@/components/transaction-details-modal'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { listPayments, listWithdraws, listTransactions, Payment, Withdraw, Transaction as ApiTransaction } from '@/lib/wallet'

interface Transaction {
  id: string
  date: string
  description: string
  type: 'income' | 'expense'
  transactionType: 'payment' | 'withdraw' | 'internal_transfer_sent' | 'internal_transfer_received' | 'commission'
  amount: number
  status: string
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const getStatusBadge = (status: string) => {
  const statusUpper = status.toUpperCase()
  if (statusUpper === 'COMPLETED' || statusUpper === 'PAID') {
    return (
      <span className="inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
        Completo
      </span>
    )
  }
  if (statusUpper === 'PENDING' || statusUpper === 'PROCESSING' || statusUpper === 'WAITING' || statusUpper === 'ACTIVE') {
    return (
      <span className="inline-flex rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400">
        Pendente
      </span>
    )
  }
  if (statusUpper === 'FAILED' || statusUpper === 'CANCELLED' || statusUpper === 'EXPIRED') {
    return (
      <span className="inline-flex rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-400">
        {statusUpper === 'FAILED' ? 'Falhou' : statusUpper === 'CANCELLED' ? 'Cancelado' : 'Expirado'}
      </span>
    )
  }
  return (
    <span className="inline-flex rounded-full border border-border bg-foreground/5 px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {status}
    </span>
  )
}

export default function TransactionsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [startDate, setStartDate] = useState<Date>(new Date(new Date().getFullYear(), 0, 1))
  const [endDate, setEndDate] = useState<Date>(new Date())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [category, setCategory] = useState<'payment' | 'withdraw' | 'transfer'>('payment')
  const [search, setSearch] = useState('')
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedTransactionId, setSelectedTransactionId] = useState<string>('')
  const [selectedTransactionType, setSelectedTransactionType] = useState<'payment' | 'withdraw' | 'internal_transfer_sent' | 'internal_transfer_received' | 'commission'>('payment')

  // Data state - fetch ALL transactions directly
  const [allPayments, setAllPayments] = useState<Payment[]>([])
  const [allWithdraws, setAllWithdraws] = useState<Withdraw[]>([])
  const [allInternalTransfers, setAllInternalTransfers] = useState<ApiTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [totalCounts, setTotalCounts] = useState({ payments: 0, withdraws: 0, transactions: 0 })

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(25)

  // Fetch all data with higher limits
  const fetchAllTransactions = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch with high limits to get all transactions
      const [paymentsRes, withdrawsRes, transactionsRes] = await Promise.all([
        listPayments({ limit: 1000 }),
        listWithdraws({ limit: 1000 }),
        listTransactions({ limit: 1000 })
      ])

      if (paymentsRes.success) {
        setAllPayments(paymentsRes.data.payments)
        setTotalCounts(prev => ({ ...prev, payments: paymentsRes.data.pagination.total }))
      }
      if (withdrawsRes.success) {
        setAllWithdraws(withdrawsRes.data.withdraws)
        setTotalCounts(prev => ({ ...prev, withdraws: withdrawsRes.data.pagination.total }))
      }
      if (transactionsRes.success) {
        const internal = transactionsRes.data.transactions.filter(t =>
          t.transactionType === 'internal_transfer_sent' || t.transactionType === 'internal_transfer_received'
        )
        setAllInternalTransfers(internal)
        setTotalCounts(prev => ({ ...prev, transactions: transactionsRes.data.pagination.total }))
      }
    } catch (error) {
      console.error('Erro ao carregar transações:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // Load data on mount
  useEffect(() => {
    fetchAllTransactions()
  }, [fetchAllTransactions])

  // Combinar e filtrar transações
  const filteredTransactions = useMemo(() => {
    const allTransactions: Transaction[] = []

    // Adicionar pagamentos como receitas
    allPayments
      .filter(p => p.status === 'COMPLETED' || p.status === 'PAID' || p.status === 'PENDING' || p.status === 'CANCELLED' || p.status === 'FAILED' || p.status === 'ACTIVE')
      .forEach(p => {
        allTransactions.push({
          id: p.id,
          type: 'income',
          transactionType: (p.metadata && p.metadata.type === 'commission') ? 'commission' : 'payment',
          description: (p.metadata && p.metadata.type === 'commission') ? 'Comissão de Afiliado' : (p.description || 'Depósito'),
          amount: p.netValue || p.value,
          date: p.createdAt,
          status: p.status
        })
      })

    // Adicionar saques como despesas
    allWithdraws
      .forEach(w => {
        allTransactions.push({
          id: w.id,
          type: 'expense',
          transactionType: 'withdraw',
          description: w.description || 'Transferência',
          amount: w.value,
          date: w.createdAt,
          status: w.status
        })
      })

    // Adicionar transferências internas
    allInternalTransfers.forEach(t => {
      allTransactions.push({
        id: t.id,
        type: (t.transactionType === 'internal_transfer_received') ? 'income' : 'expense',
        transactionType: t.transactionType as 'internal_transfer_sent' | 'internal_transfer_received',
        description: t.description || (t.transactionType === 'internal_transfer_received' ? 'Transferência recebida' : 'Transferência enviada'),
        amount: t.amount, // amount já vem em centavos do backend/provider
        date: t.date,
        status: t.status
      })
    })

    // Filtrar por data
    let filtered = allTransactions.filter(t => {
      try {
        const transactionDate = new Date(t.date)
        if (isNaN(transactionDate.getTime())) return true // Se data inválida, incluir
        return isWithinInterval(transactionDate, {
          start: startOfDay(startDate),
          end: endOfDay(endDate)
        })
      } catch {
        return true
      }
    })

    // Filtrar por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => {
        const statusUpper = t.status.toUpperCase()
        if (statusFilter === 'completed') return statusUpper === 'COMPLETED' || statusUpper === 'PAID'
        if (statusFilter === 'pending') return statusUpper === 'PENDING' || statusUpper === 'ACTIVE' || statusUpper === 'PROCESSING'
        if (statusFilter === 'failed') return statusUpper === 'FAILED'
        if (statusFilter === 'cancelled') return statusUpper === 'CANCELLED'
        if (statusFilter === 'expired') return statusUpper === 'EXPIRED'
        return true
      })
    }

    // Filtrar por tipo
    if (typeFilter !== 'all') {
      filtered = filtered.filter(t => t.type === typeFilter)
    }
    filtered = filtered.filter(t => category === 'transfer'
      ? t.transactionType === 'internal_transfer_sent' || t.transactionType === 'internal_transfer_received'
      : t.transactionType === category)
    const term = search.trim().toLowerCase()
    if (term) filtered = filtered.filter(t => `${t.id} ${t.description} ${t.status}`.toLowerCase().includes(term))

    // Ordenar por data (mais recente primeiro)
    filtered.sort((a, b) => {
      try {
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      } catch {
        return 0
      }
    })

    return filtered
  }, [allPayments, allWithdraws, allInternalTransfers, startDate, endDate, statusFilter, typeFilter, category, search])

  // Paginação
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage)
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [startDate, endDate, statusFilter, typeFilter, category, search])

  // Refresh quando a aba volta a ficar visível
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchAllTransactions()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchAllTransactions])

  const handleExportExcel = () => {
    const rows = [['data', 'id', 'descricao', 'tipo', 'status', 'valor_centavos'], ...filteredTransactions.map(t => [t.date, t.id, t.description, t.transactionType, t.status, String(t.amount)])]
    const csv = '\uFEFF' + rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'nextsafepay-transacoes.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main data-dashboard data-screen="transactions" className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl p-5 sm:p-6 lg:p-8">
            <DashboardHeader />
            <div className="transaction-category-tabs" role="tablist" aria-label="Tipo de transação">
              {([['payment','Vendas'],['withdraw','Saques'],['transfer','Transferências']] as const).map(([value,label]) => <button key={value} type="button" role="tab" aria-selected={category === value} onClick={() => setCategory(value)}>{label}</button>)}
            </div>
            <div className="transaction-metrics grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumo das transações">
              {(() => {
                const approved = filteredTransactions.filter(t => t.transactionType === 'payment' && ['COMPLETED', 'PAID'].includes(t.status.toUpperCase()))
                const pending = filteredTransactions.filter(t => t.transactionType === 'payment' && ['PENDING', 'ACTIVE', 'PROCESSING'].includes(t.status.toUpperCase()))
                const metrics = [
                  { title: 'Volume aprovado', value: money.format(approved.reduce((sum, t) => sum + t.amount, 0) / 100), description: `${approved.length} vendas pagas` },
                  { title: 'Aguardando', value: pending.length.toLocaleString('pt-BR'), description: 'pagamentos pendentes' },
                  { title: 'Saques', value: filteredTransactions.filter(t => t.transactionType === 'withdraw').length.toLocaleString('pt-BR'), description: 'no período selecionado' },
                  { title: 'Transações', value: filteredTransactions.length.toLocaleString('pt-BR'), description: 'nos filtros atuais' },
                ]
                return metrics.map(metric => <div key={metric.title} className="rounded-xl border border-[#2a2a2a] bg-[#121212] p-5">
                  <p className="text-xs text-muted-foreground">{metric.title}</p>
                  <p className="mt-2 text-[22px] font-semibold tracking-tight tabular-nums text-white">{loading ? '…' : metric.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{metric.description}</p>
                </div>)
              })()}
            </div>

            <section className="mt-5" aria-label="Extrato de movimentações">
            <div className="transaction-intro flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
              <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Movimentações</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Consulte cada lançamento e acompanhe o status dos pagamentos e transferências.</p>
              </div>
              <p className="text-sm tabular-nums text-muted-foreground" aria-live="polite">{loading ? 'Carregando movimentações' : `${filteredTransactions.length} ${filteredTransactions.length === 1 ? 'lançamento' : 'lançamentos'}`}</p>
            </div>

            <div className="transaction-filter mt-6 rounded-xl border border-border bg-card p-4 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">Filtrar extrato</h3>
              </div>
              {/* Primeira linha: Filtros principais */}
              <div className="flex flex-col gap-4">
                {/* Linha 1: Período e Exportação */}
                <div className="transaction-period-row flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  {/* Filtro de Período */}
                  <div className="relative min-w-0">
                    <span className="mb-2 block text-xs font-medium text-muted-foreground">Período</span>
                    <RippleButton
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      aria-expanded={showDatePicker}
                      className="flex min-h-11 w-full items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-left hover:border-foreground/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:w-auto"
                    >
                      <FontAwesomeIcon icon={faCalendar} className="w-4 h-4 text-foreground flex-shrink-0" />
                      <span className="text-sm text-foreground font-medium truncate">
                        {format(startDate, "dd/MM/yyyy", { locale: ptBR })} até {format(endDate, "dd/MM/yyyy", { locale: ptBR })}
                      </span>
                    </RippleButton>

                    {showDatePicker && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setShowDatePicker(false)}
                        />
                        <div className="absolute top-full left-0 right-0 sm:right-auto mt-2 p-4 bg-background border border-foreground/10 rounded-lg shadow-lg z-50 sm:w-auto w-full">
                          <div className="flex flex-col gap-3">
                            <div>
                              <label htmlFor="extrato-inicio" className="text-xs text-muted-foreground mb-1 block">Data inicial</label>
                              <input
                                id="extrato-inicio"
                                name="extrato-inicio"
                                type="date"
                                autoComplete="off"
                                value={format(startDate, 'yyyy-MM-dd')}
                                max={format(endDate, 'yyyy-MM-dd')}
                                onChange={(e) => { if (e.target.value) setStartDate(parseISO(e.target.value)) }}
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                              />
                            </div>
                            <div>
                              <label htmlFor="extrato-fim" className="text-xs text-muted-foreground mb-1 block">Data final</label>
                              <input
                                id="extrato-fim"
                                name="extrato-fim"
                                type="date"
                                autoComplete="off"
                                value={format(endDate, 'yyyy-MM-dd')}
                                min={format(startDate, 'yyyy-MM-dd')}
                                onChange={(e) => { if (e.target.value) setEndDate(parseISO(e.target.value)) }}
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                              />
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Botões de Exportação */}
                  <div className="transaction-export flex items-center gap-2 flex-shrink-0">
                    <RippleButton
                      onClick={handleExportExcel}
                      className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-border px-4 py-2 hover:bg-foreground/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-initial"
                    >
                      <FontAwesomeIcon icon={faFileExcel} className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground font-medium">Exportar CSV</span>
                    </RippleButton>
                  </div>
                </div>

                {/* Linha 2: Status e Tipo */}
                <div className="transaction-selects grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Filtro de Status */}
                  <div className="flex-1 min-w-0">
                    <span className="mb-2 block text-xs font-medium text-muted-foreground">Status</span>
                    <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
                      <SelectTrigger className="w-full" aria-label="Filtrar por status">
                        <SelectValue placeholder="Todos os Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Status</SelectLabel>
                          <SelectItem value="all" textValue="Todos os Status">Todos os Status</SelectItem>
                          <SelectItem value="completed" textValue="Completo">Completo</SelectItem>
                          <SelectItem value="pending" textValue="Pendente">Pendente</SelectItem>
                          <SelectItem value="failed" textValue="Falhou">Falhou</SelectItem>
                          <SelectItem value="cancelled" textValue="Cancelado">Cancelado</SelectItem>
                          <SelectItem value="expired" textValue="Expirado">Expirado</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filtro de Tipo */}
                  <div className="flex-1 min-w-0">
                    <span className="mb-2 block text-xs font-medium text-muted-foreground">Direção</span>
                    <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v)}>
                      <SelectTrigger className="w-full" aria-label="Filtrar por direção">
                        <SelectValue placeholder="Todos os Tipos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Tipo</SelectLabel>
                          <SelectItem value="all" textValue="Todos os Tipos">Todos os Tipos</SelectItem>
                          <SelectItem value="income" textValue="Entrada">Entrada</SelectItem>
                          <SelectItem value="expense" textValue="Saída">Saída</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="transaction-table mt-6 overflow-hidden rounded-xl border border-border bg-card">
              <div className="border-b border-border px-4 py-3"><input aria-label="Buscar transações" placeholder="Buscar por nome, ID ou status" value={search} onChange={event => setSearch(event.target.value)} className="w-full max-w-sm rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" /></div>
              <div>
                {loading ? (
                  <div className="p-6 space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-32 mb-2" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                        <Skeleton className="h-5 w-20" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <table className="hidden w-full table-fixed sm:table">
                      <thead>
                        <tr className="border-b border-border">
                          <th scope="col" className="w-[22%] px-6 py-4 text-left text-xs font-medium text-muted-foreground">Data</th>
                          <th scope="col" className="w-[38%] px-6 py-4 text-left text-xs font-medium text-muted-foreground">Lançamento</th>
                          <th scope="col" className="w-[18%] px-6 py-4 text-left text-xs font-medium text-muted-foreground">Status</th>
                          <th scope="col" className="w-[22%] px-6 py-4 text-right text-xs font-medium text-muted-foreground">Valor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-foreground/10">
                        {paginatedTransactions.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-3 sm:px-6 py-12 text-center text-sm text-foreground/60">
                              Nenhuma transação encontrada no período selecionado
                            </td>
                          </tr>
                        ) : (
                          paginatedTransactions.map((transaction) => {
                            // Formatar data de forma segura
                            let formattedDate = ''
                            let formattedDateShort = ''
                            try {
                              const date = new Date(transaction.date)
                              if (!isNaN(date.getTime())) {
                                formattedDate = format(date, "dd/MM/yyyy HH:mm", { locale: ptBR })
                                formattedDateShort = format(date, "dd/MM/yyyy", { locale: ptBR })
                              } else {
                                formattedDate = '-'
                                formattedDateShort = '-'
                              }
                            } catch {
                              formattedDate = '-'
                              formattedDateShort = '-'
                            }

                            return (
                              <tr key={transaction.id} className="hover:bg-foreground/5">
                                <td className="px-3 sm:px-6 py-4 text-sm text-foreground/80 font-medium whitespace-nowrap">
                                  <span className="hidden sm:inline">{formattedDate}</span>
                                  <span className="sm:hidden">{formattedDateShort}</span>
                                </td>
                                <td className="px-3 sm:px-6 py-4">
                                  <button type="button" onClick={() => { setSelectedTransactionId(transaction.id); setSelectedTransactionType(transaction.transactionType); setDetailsModalOpen(true) }} className="block min-w-0 max-w-full rounded-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label={`Ver detalhes: ${transaction.description}`}><span className="block truncate text-sm font-medium text-foreground underline-offset-4 hover:underline">{transaction.description}</span><span className="mt-1 block text-xs text-muted-foreground">{transaction.transactionType === 'commission' ? 'Comissão de afiliado' : transaction.type === 'income' ? 'Entrada' : 'Saída'}</span></button>
                                </td>
                                <td className="px-3 sm:px-6 py-4">
                                  {getStatusBadge(transaction.status)}
                                </td>
                                <td className={`px-3 sm:px-6 py-4 text-right text-sm font-semibold tabular-nums whitespace-nowrap ${transaction.type === 'income' ? 'text-emerald-400' : 'text-foreground'
                                  }`}>
                                  {transaction.type === 'income' ? '+' : '-'}{money.format(Math.abs(transaction.amount) / 100)}
                                </td>
                              </tr>
                            )
                          })
                        )}
                      </tbody>
                    </table>

                    <div className="divide-y divide-border sm:hidden" aria-label="Lançamentos">
                      {paginatedTransactions.length === 0 ? (
                        <p className="px-5 py-12 text-center text-sm text-muted-foreground">Nenhuma transação encontrada para estes filtros.</p>
                      ) : paginatedTransactions.map((transaction) => {
                        const date = new Date(transaction.date)
                        const dateLabel = Number.isNaN(date.getTime()) ? 'Data indisponível' : format(date, 'dd/MM/yyyy · HH:mm', { locale: ptBR })
                        return (
                          <button
                            key={transaction.id}
                            type="button"
                            onClick={() => {
                              setSelectedTransactionId(transaction.id)
                              setSelectedTransactionType(transaction.transactionType)
                              setDetailsModalOpen(true)
                            }}
                            className="transaction-mobile-row flex w-full flex-col gap-3 px-5 py-5 text-left hover:bg-foreground/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                            aria-label={`Ver detalhes: ${transaction.description}, ${dateLabel}`}
                          >
                            <span className="flex w-full items-start justify-between gap-3">
                              <span className="flex min-w-0 items-center gap-3"><span className={`transaction-direction-icon ${transaction.type === 'income' ? 'is-income' : 'is-expense'}`}><FontAwesomeIcon icon={transaction.type === 'income' ? faArrowDown : faArrowUp} aria-hidden="true" /></span><span className="min-w-0 break-words text-sm font-semibold text-foreground">{transaction.description}</span></span>
                              <span className={`shrink-0 text-sm font-semibold tabular-nums ${transaction.type === 'income' ? 'text-emerald-400' : 'text-foreground'}`}>
                                {transaction.type === 'income' ? '+' : '-'}{money.format(Math.abs(transaction.amount) / 100)}
                              </span>
                            </span>
                            <span className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>{dateLabel}</span>{getStatusBadge(transaction.status)}</span>
                          </button>
                        )
                      })}
                    </div>

                    {/* Paginação */}
                    {filteredTransactions.length > 0 && (
                      <div className="px-6 py-4 border-t border-foreground/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="text-sm text-foreground/60 text-center sm:text-left">
                          Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} de {filteredTransactions.length} transações
                        </div>
                        {totalPages > 1 && (
                          <div className="flex items-center gap-2">
                            <RippleButton
                              onClick={() => handlePageChange(1)}
                              disabled={currentPage === 1}
                              className={`px-2 py-1 text-sm rounded-lg border transition-colors ${currentPage === 1
                                ? 'border-foreground/10 text-foreground/40 cursor-not-allowed'
                                : 'border-foreground/20 text-foreground hover:bg-foreground/10'
                                }`}
                            >
                              <FontAwesomeIcon icon={faChevronLeft} className="w-3 h-3" />
                              <FontAwesomeIcon icon={faChevronLeft} className="w-3 h-3 -ml-1" />
                            </RippleButton>
                            <RippleButton
                              onClick={() => handlePageChange(currentPage - 1)}
                              disabled={currentPage === 1}
                              className={`px-3 py-1 text-sm rounded-lg border transition-colors ${currentPage === 1
                                ? 'border-foreground/10 text-foreground/40 cursor-not-allowed'
                                : 'border-foreground/20 text-foreground hover:bg-foreground/10'
                                }`}
                            >
                              Anterior
                            </RippleButton>
                            <span className="text-sm text-foreground/60 px-2">
                              {currentPage} / {totalPages}
                            </span>
                            <RippleButton
                              onClick={() => handlePageChange(currentPage + 1)}
                              disabled={currentPage === totalPages}
                              className={`px-3 py-1 text-sm rounded-lg border transition-colors ${currentPage === totalPages
                                ? 'border-foreground/10 text-foreground/40 cursor-not-allowed'
                                : 'border-foreground/20 text-foreground hover:bg-foreground/10'
                                }`}
                            >
                              Próxima
                            </RippleButton>
                            <RippleButton
                              onClick={() => handlePageChange(totalPages)}
                              disabled={currentPage === totalPages}
                              className={`px-2 py-1 text-sm rounded-lg border transition-colors ${currentPage === totalPages
                                ? 'border-foreground/10 text-foreground/40 cursor-not-allowed'
                                : 'border-foreground/20 text-foreground hover:bg-foreground/10'
                                }`}
                            >
                              <FontAwesomeIcon icon={faChevronRight} className="w-3 h-3" />
                              <FontAwesomeIcon icon={faChevronRight} className="w-3 h-3 -ml-1" />
                            </RippleButton>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            </section>

          </div>
        </main>
      </div >

      <TransactionDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        transactionId={selectedTransactionId}
        transactionType={selectedTransactionType}
      />
    </div >
  )
}
