'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const pages: Record<string, { title: string; description: string; action?: string; actionHref?: string }> = {
  '/dashboard/financeiro': { title: 'Financeiro', description: 'Visão financeira do seu negócio: saldo, recebíveis e taxas.', action: 'Saque (Transferir)', actionHref: '/dashboard/transfer' },
  '/dashboard/summary': { title: 'Resumo', description: 'Acompanhe volume, taxas e desempenho das suas transações.' },
  '/dashboard/transactions': { title: 'Extrato', description: 'Vendas recebidas, saques e transferências da sua conta.', action: 'Gerar Pix', actionHref: '/dashboard/deposit' },
  '/dashboard/goals': { title: 'Metas', description: 'Acompanhe a evolução dos seus objetivos.' },
  '/dashboard/transfer': { title: 'Saque (Transferir)', description: 'Retire saldo por Pix ou transfira para outra conta NextSafePay.', action: 'Ver extrato', actionHref: '/dashboard/transactions' },
  '/dashboard/deposit': { title: 'Gerar Pix', description: 'Crie uma cobrança e compartilhe por QR Code ou copia e cola.' },
  '/dashboard/credentials': { title: 'Gateway e API', description: 'Gerencie as credenciais das suas integrações.' },
  '/dashboard/settings': { title: 'Perfil e segurança', description: 'Seus dados, preferências e proteção da conta.' },
}

export function DashboardHeader({ titleOverride, descriptionOverride, children }: {
  titleOverride?: string
  descriptionOverride?: string
  children?: ReactNode
}) {
  const pathname = usePathname()
  const page = pages[pathname] ?? { title: 'Painel', description: 'Gerencie sua conta.' }
  return <header className="dashboard-page-heading">
    <h1>{titleOverride ?? page.title}</h1>
    <p>{descriptionOverride ?? page.description}</p>
    {(children || page.action) && <div className="dashboard-page-actions">
      {children}
      {page.action && page.actionHref && <Link href={page.actionHref} className="dash-button">{page.action}<ArrowRight size={14} /></Link>}
    </div>}
  </header>
}
