'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

const pages: Record<string, { title: string; description: string; action?: string; actionHref?: string }> = {
  '/dashboard': { title: 'Dashboard', description: 'Acompanhe seu saldo, recebimentos e movimentações.', action: 'Gerar Pix', actionHref: '/dashboard/deposit' },
  '/dashboard/summary': { title: 'Financeiro', description: 'Saldos e desempenho financeiro em um só lugar.', action: 'Ver transações', actionHref: '/dashboard/transactions' },
  '/dashboard/transactions': { title: 'Transações', description: 'Vendas recebidas, saques e transferências da sua conta.', action: 'Gerar Pix', actionHref: '/dashboard/deposit' },
  '/dashboard/goals': { title: 'Metas', description: 'Acompanhe a evolução dos seus objetivos.', action: 'Gerar Pix', actionHref: '/dashboard/deposit' },
  '/dashboard/affiliates-program': { title: 'Indique e ganhe', description: 'Acompanhe suas indicações e recompensas.' },
  '/dashboard/transfer': { title: 'Enviar dinheiro', description: 'Transfira para uma chave Pix ou outra conta com segurança.', action: 'Ver extrato', actionHref: '/dashboard/transactions' },
  '/dashboard/deposit': { title: 'Gerar Pix', description: 'Crie uma cobrança e compartilhe por QR Code ou copia e cola.', action: 'Enviar dinheiro', actionHref: '/dashboard/transfer' },
  '/dashboard/credentials': { title: 'Gateway e API', description: 'Gerencie as credenciais das suas integrações.' },
  '/dashboard/settings': { title: 'Perfil e segurança', description: 'Seus dados, preferências e proteção da conta.' },
}

export function DashboardHeader({ loading = false, titleOverride, descriptionOverride }: { loading?: boolean; titleOverride?: string; descriptionOverride?: string }) {
  const pathname = usePathname()
  const page = pages[pathname] ?? { title: 'Painel', description: 'Gerencie sua conta.' }
  return <div className="dashboard-page-heading mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      {loading ? <><Skeleton className="mb-2 h-8 w-48" /><Skeleton className="h-4 w-72 max-w-full" /></> : <>
        <h1 className="text-[29px] font-semibold leading-tight tracking-tight text-white sm:text-[31px]">{titleOverride ?? page.title}</h1>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-[#a19fab]">{descriptionOverride ?? page.description}</p>
      </>}
    </div>
    {!loading && page.action && page.actionHref && <Link href={page.actionHref} className="dashboard-header-action inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#34303d] px-4 text-[13px] font-semibold text-[#efeaf6] transition-colors hover:bg-[#211a2b]"><span>{page.action}</span><ArrowUpRight size={16}/></Link>}
  </div>
}
