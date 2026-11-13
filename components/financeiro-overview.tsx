'use client'

import Link from 'next/link'
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { useWallet } from './providers/wallet-provider'

const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/** Uses the real wallet data, without creating new pages or simulating values. */
export function FinanceiroOverview() {
  const { balance, loading } = useWallet()
  const items = [
    { title: 'Saldo disponível', value: balance?.balance.total ?? 0, subtitle: 'Pronto para transferir' },
    { title: 'Cobranças pendentes', value: balance?.balance.pendingPayments ?? 0, subtitle: 'Aguardando pagamento' },
    { title: 'Saldo bloqueado', value: balance?.disputes.totalBlockedAmount ?? 0, subtitle: 'Em análise pela plataforma' },
    { title: 'Total recebido', value: balance?.statistics.totalReceived ?? 0, subtitle: 'Recebimentos confirmados' },
    { title: 'Taxas pagas', value: balance?.statistics.totalFees ?? 0, subtitle: 'Acumulado da carteira' },
  ]
  return <div className="finance-overview space-y-5">
    <div className="finance-summary-grid grid grid-cols-2 overflow-hidden rounded-2xl border border-[#2a2831] bg-[#111115] md:grid-cols-3 xl:grid-cols-5" aria-label="Saldos e indicadores">
      {items.map((item) => <div key={item.title} className="finance-metric border-b border-[#292830] p-5 last:border-b-0 xl:border-b-0 xl:border-r xl:last:border-r-0">
        <p className="text-xs text-[#a7a4b0]">{item.title}</p>
        <p className="mt-2 text-[22px] font-bold tracking-tight text-white tabular-nums">{loading ? '…' : brl(item.value)}</p>
        <p className="mt-1 text-[11px] text-[#898591]">{item.subtitle}</p>
      </div>)}
    </div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,.75fr)]">
      <section className="rounded-2xl border border-[#292830] bg-[#111115] p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-white">Saque</h2>
        <p className="mt-1 text-[13px] text-[#aaa7b2]">Escolha como quer receber o saldo disponível.</p>
        <Link href="/dashboard/transfer" className="mt-6 flex min-h-[72px] items-center gap-4 rounded-xl border border-[#293e58] bg-[#111a25] p-4 transition-colors hover:border-[#4b93ef]">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#17375f] text-[#78b4ff]"><ArrowUpRight size={21} /></div>
          <span className="flex-1"><strong className="block text-sm text-white">Sacar por Pix</strong><small className="mt-1 block text-xs text-[#a9a4b0]">Envie para uma chave Pix cadastrada</small></span>
          <ArrowUpRight size={18} className="text-[#9995a0]" />
        </Link>
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#2a2831] pt-5 sm:grid-cols-3">
          <div><p className="text-xs text-[#9d99a6]">Saldo disponível</p><p className="mt-1 text-lg font-semibold tabular-nums text-white">{brl(balance?.balance.total ?? 0)}</p></div>
          <div><p className="text-xs text-[#9d99a6]">Saques</p><Link href="/dashboard/transactions" className="mt-1 inline-block text-[13px] font-semibold text-[#78b4ff] hover:underline">Ver histórico</Link></div>
          <div><p className="text-xs text-[#9d99a6]">Taxa por saque</p><p className="mt-1 text-[13px] font-medium text-white">Conforme valor da operação</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-[#292830] bg-[#111115] p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-white">Resumo operacional</h2>
        <p className="mt-1 text-[13px] text-[#aaa7b2]">Acumulado da sua conta.</p>
        <dl className="mt-6 divide-y divide-[#28262e] text-[13px]">
          <div className="flex justify-between gap-2 py-3"><dt className="text-[#a19eaa]">Recebido via Pix</dt><dd className="font-semibold tabular-nums text-white">{brl(balance?.statistics.totalReceived ?? 0)}</dd></div>
          <div className="flex justify-between gap-2 py-3"><dt className="text-[#a19eaa]">Pagamentos aprovados</dt><dd className="font-semibold tabular-nums text-white">{balance?.statistics.completedPayments ?? 0}</dd></div>
          <div className="flex justify-between gap-2 py-3"><dt className="text-[#a19eaa]">Pendentes</dt><dd className="font-semibold tabular-nums text-white">{balance?.statistics.pendingPayments ?? 0}</dd></div>
          <div className="flex justify-between gap-2 py-3"><dt className="text-[#a19eaa]">Taxas pagas</dt><dd className="font-semibold tabular-nums text-white">{brl(balance?.statistics.totalFees ?? 0)}</dd></div>
        </dl>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href="/dashboard/deposit" className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#34303a] px-2 py-3 text-xs font-medium text-white hover:bg-[#24202a]"><ArrowDownLeft size={16} /> Gerar Pix</Link>
          <Link href="/dashboard/transactions" className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#34303a] px-2 py-3 text-xs font-medium text-white hover:bg-[#24202a]"><Wallet size={16} /> Extrato</Link>
        </div>
      </section>
    </div>
  </div>
}
