'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Menu, Wallet } from 'lucide-react'
import { UserMenu } from './user-menu'
import { DashboardSearch } from './dashboard-search'
import { useWallet } from './providers/wallet-provider'

const SEEN_KEY = 'nsp_notifications_seen_at'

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
  '/dashboard/links-pagamento': 'Links de Pagamento',
}

export function DashboardTopbar({ onOpenSidebar }: DashboardTopbarProps) {
  const pathname = usePathname()
  const { balance } = useWallet()
  const title = pageTitles[pathname] || 'Painel'
  const amount = (balance?.balance.total ?? 0) / 100
  const formatted = amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  // Indicador visual de notificações não vistas (local, sem backend de notificações).
  // Acende quando o saldo muda desde a última visita ao sino — sinal simples e honesto,
  // em vez de simular uma contagem que o backend ainda não fornece.
  const [hasUnseen, setHasUnseen] = useState(false)
  useEffect(() => {
    if (balance == null) return
    try {
      const lastSeenBalance = window.localStorage.getItem('nsp_last_seen_balance')
      const current = String(balance.balance.total)
      if (lastSeenBalance !== null && lastSeenBalance !== current) setHasUnseen(true)
      if (lastSeenBalance === null) window.localStorage.setItem('nsp_last_seen_balance', current)
    } catch { /* localStorage indisponível */ }
  }, [balance])

  const handleBellClick = () => {
    setHasUnseen(false)
    try { if (balance) window.localStorage.setItem('nsp_last_seen_balance', String(balance.balance.total)) } catch {}
  }

  return <header data-dashboard-topbar className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center justify-between border-b border-[#252525] bg-[#0c0c0c] px-4 lg:px-8">
    <div className="flex min-w-0 items-center gap-3">
      <button type="button" onClick={onOpenSidebar} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white transition-transform active:scale-90 lg:hidden" aria-label="Abrir menu"><Menu size={22} /></button>
      <span className="truncate text-[14px] font-semibold text-[#f5f5f7]">{title}</span>
    </div>
    <div className="flex items-center gap-2 sm:gap-4">
      <Link href="/dashboard/summary" className="hidden items-center gap-2 text-[12px] text-[#96949f] transition-colors hover:text-white sm:flex" title="Ver saldo no financeiro"><Wallet size={15} /><span>Saldo <strong className="font-semibold text-[#f0eef5]">{formatted}</strong></span></Link>
      <DashboardSearch />
      <Link
        href="/dashboard/settings?tab=notifications"
        onClick={handleBellClick}
        aria-label="Notificações"
        title="Notificações"
        className="relative hidden h-9 w-9 items-center justify-center rounded-full text-[#a3a0ad] transition-all duration-200 hover:bg-white/5 hover:text-white hover:scale-105 active:scale-95 sm:flex"
      >
        <Bell size={17} className={hasUnseen ? 'nsp-bell-ring' : undefined} />
        {hasUnseen && <span className="nsp-bell-badge" aria-hidden="true" />}
      </Link>
      <UserMenu />
    </div>
  </header>
}
