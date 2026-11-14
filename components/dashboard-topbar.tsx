'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bell, CircleHelp, Eye, EyeOff, Menu } from 'lucide-react'
import { UserMenu } from './user-menu'
import { DashboardSearch } from './dashboard-search'
import { useWallet } from './providers/wallet-provider'
import { useBalanceVisibility } from './dashboard-visibility'

export function DashboardTopbar({ menuOpen, onOpenSidebar }: { menuOpen: boolean; onOpenSidebar: () => void }) {
  const { balance } = useWallet()
  const { showBalance, toggleBalance } = useBalanceVisibility()
  const [hasUnseen, setHasUnseen] = useState(false)
  const amount = balance?.balance.total

  useEffect(() => {
    if (amount === undefined) return
    try {
      const lastSeen = localStorage.getItem('nsp_last_seen_balance')
      setHasUnseen(lastSeen !== null && lastSeen !== String(amount))
      if (lastSeen === null) localStorage.setItem('nsp_last_seen_balance', String(amount))
    } catch {}
  }, [amount])

  function markSeen() {
    setHasUnseen(false)
    try {
      if (amount !== undefined) localStorage.setItem('nsp_last_seen_balance', String(amount))
    } catch {}
  }

  return <header data-dashboard-topbar>
    <button type="button" className="dashboard-menu-trigger dash-button" onClick={onOpenSidebar} aria-label="Abrir menu" aria-expanded={menuOpen}>
      <Menu size={16} /> Menu
    </button>
    <div className="dashboard-desktop-search"><DashboardSearch /></div>
    <div className="dashboard-tools">
      <button type="button" className="dash-button dash-tool" onClick={toggleBalance} aria-label={showBalance ? 'Ocultar valores da visão geral' : 'Mostrar valores da visão geral'}>
        {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
      </button>
      <Link className="dash-button dash-tool" href="/suporte" aria-label="Suporte"><CircleHelp size={16} /></Link>
      <Link className="dash-button dash-tool" href="/dashboard/settings?tab=notifications" onClick={markSeen} aria-label="Notificações">
        <Bell size={16} />{hasUnseen && <span className="dashboard-unseen" />}
      </Link>
      <div className="dashboard-desktop-account"><UserMenu /></div>
    </div>
  </header>
}
