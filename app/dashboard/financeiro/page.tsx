'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Percent, PiggyBank, ReceiptText, TrendingUp, Wallet } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard-header'
import { DashboardMetric } from '@/components/dashboard-metric'
import { useBalanceVisibility } from '@/components/dashboard-visibility'
import { useWallet } from '@/components/providers/wallet-provider'
import { getMyPlan, type UserPlanInfo } from '@/lib/user-plan'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export default function FinanceiroPage() {
  const { balance, loading, payments, withdraws, internalTransfers } = useWallet()
  const { showBalance } = useBalanceVisibility()
  const [fees, setFees] = useState<UserPlanInfo['fees']>()
  const [loadingFees, setLoadingFees] = useState(true)

  useEffect(() => {
    let alive = true
    void getMyPlan().then(result => {
      if (alive && result.success) setFees(result.data.fees)
    }).catch(() => {}).finally(() => { if (alive) setLoadingFees(false) })
    return () => { alive = false }
  }, [])

  const available = balance?.balance.total
  const blocked = balance?.disputes.totalBlockedAmount
  const pending = balance?.balance.pendingPayments
  const amount = (cents: number | undefined) => !showBalance ? '••••••' : loading ? '…' : cents == null ? '—' : brl.format(cents / 100)
  const receiptFee = loadingFees ? '…' : fees?.transactionFeeInReais || 'Conforme o valor'
  const withdrawFee = loadingFees ? '…' : fees?.withdrawFeeInReais || 'Conforme o valor'
  const movements = [
    ...payments.map(payment => ({ id: payment.id, label: payment.description || 'Cobrança Pix', date: payment.paidAt || payment.createdAt, amount: payment.value, sign: '+' })),
    ...withdraws.map(withdraw => ({ id: withdraw.id, label: withdraw.description || 'Saque Pix', date: withdraw.createdAt, amount: withdraw.value, sign: '−' })),
    ...internalTransfers.map(transfer => ({ id: transfer.id, label: 'Transferência interna', date: transfer.date, amount: Math.abs(transfer.amount), sign: transfer.type === 'income' ? '+' : '−' })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)

  return <main data-dashboard data-screen="financeiro">
    <div>
      <DashboardHeader />
      <div className="dash-card-stack">
        <dl className="dash-metric-grid">
          <DashboardMetric label="Saldo disponível" value={amount(available)} detail="Pronto para saque." icon={Wallet} />
          <DashboardMetric label="Saldo bloqueado" value={amount(blocked)} detail="Em processamento ou disputa." icon={PiggyBank} tone="amber" />
          <DashboardMetric label="Total" value={amount(available === undefined || blocked === undefined ? undefined : available + blocked)} detail="Soma dos saldos disponível e bloqueado." icon={TrendingUp} tone="green" />
          <DashboardMetric label="Taxa por transação" value={receiptFee} detail="Tarifa de recebimento Pix." icon={Percent} />
        </dl>

        <section className="dash-panel">
          <h2>Resumo financeiro</h2>
          <p className="dash-caption">Visão geral das suas finanças.</p>
          <dl className="mt-2">
            <div className="dash-data-row"><dt>Saldo disponível</dt><dd className="dash-positive">{amount(available)}</dd></div>
            <div className="dash-data-row"><dt>Saldo bloqueado</dt><dd className="dash-warning">{amount(blocked)}</dd></div>
            <div className="dash-data-row"><dt>A receber</dt><dd>{amount(pending)}</dd></div>
            <div className="dash-data-row"><dt>Taxa da plataforma</dt><dd>{receiptFee}</dd></div>
            <div className="dash-data-row"><dt>Taxa de saque</dt><dd>{withdrawFee}</dd></div>
          </dl>
        </section>

        <section className="dash-panel">
          <div className="dash-panel-heading"><h2>Movimentações recentes</h2><Link className="inline-flex items-center gap-1" href="/dashboard/transactions">Abrir extrato <ArrowRight size={13} /></Link></div>
          <p className="dash-caption">Últimas transações financeiras.</p>
          {movements.length ? <dl className="mt-2">{movements.map(movement => <div className="dash-data-row" key={`${movement.sign}-${movement.id}`}>
            <dt>{movement.label}</dt><dd>{showBalance ? `${movement.sign}${amount(movement.amount)}` : '••••••'}</dd>
          </div>)}</dl> : <div className="dash-empty text-muted-foreground"><ReceiptText size={26} /><p>{loading ? 'Carregando movimentações…' : 'Nenhum dado encontrado'}</p></div>}
        </section>
      </div>
    </div>
  </main>
}
