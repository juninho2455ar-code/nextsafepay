'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Menu, Wallet } from 'lucide-react'
import { UserMenu } from './user-menu'
import { DashboardSearch } from './dashboard-search'
import { useWallet } from './providers/wallet-provider'

interface DashboardTopbarProps { onOpenSidebar?: () => void }

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/summary': 'Financeiro',
  '/dashboard/transactions': 'Transações',
  '/dashboard/deposit': 'Gerar Pix',
  '/dashboard/transfer': 'Transferências',
  '/dashboard/credentials': 'Gateway e API',
  '/dashboard/ai': 'Assistentes IA',
  '/dashboard/goals': 'Metas',
  '/dashboard/affiliates-program': 'Indique e ganhe',
  '/dashboard/settings': 'Perfil e segurança',
}

export function DashboardTopbar({ onOpenSidebar }: DashboardTopbarProps) {
  const pathname = usePathname()
  const { balance } = useWallet()
  const title = pageTitles[pathname] || 'Painel'
  const amount = (balance?.balance.total ?? 0) / 100
  const formatted = amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return <header data-dashboard-topbar className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center justify-between border-b border-[#25242a] bg-[#0b0b0e] px-4 lg:px-8">
    <div className="flex min-w-0 items-center gap-3">
      <button type="button" onClick={onOpenSidebar} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white lg:hidden" aria-label="Abrir menu"><Menu size={22} /></button>
      <span className="truncate text-[14px] font-semibold text-[#f5f5f7]">{title}</span>
    </div>
    <div className="flex items-center gap-2 sm:gap-4">
      <Link href="/dashboard/summary" className="hidden items-center gap-2 text-[12px] text-[#96949f] transition-colors hover:text-white sm:flex" title="Ver saldo no financeiro"><Wallet size={15} /><span>Saldo <strong className="font-semibold text-[#f0eef5]">{formatted}</strong></span></Link>
      <DashboardSearch />
      <Link href="/dashboard/settings?tab=notifications" aria-label="Configurações de notificações" title="Notificações" className="hidden h-9 w-9 items-center justify-center rounded-full text-[#a3a0ad] hover:bg-white/5 sm:flex"><Bell size={17}/></Link>
      <UserMenu />
    </div>
  </header>
}
