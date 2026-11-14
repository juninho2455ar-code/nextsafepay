'use client'

import Link from 'next/link'
import { CircleHelp, Eye, EyeOff, Menu } from 'lucide-react'
import { UserMenu } from './user-menu'
import { DashboardSearch } from './dashboard-search'
import { useBalanceVisibility } from './dashboard-visibility'
import { NotificationFeed } from './notification-feed'

export function DashboardTopbar({ menuOpen, onOpenSidebar }: { menuOpen: boolean; onOpenSidebar: () => void }) {
  const { showBalance, toggleBalance } = useBalanceVisibility()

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
      <NotificationFeed />
      <div className="dashboard-desktop-account"><UserMenu /></div>
    </div>
  </header>
}
