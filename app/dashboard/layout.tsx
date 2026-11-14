'use client'

import { Suspense, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { ProtectedRoute } from '@/components/protected-route'
import { GlobalAnnouncement } from '@/components/global-announcement'
import { DashboardQuickNav } from '@/components/dashboard-quick-nav'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { BalanceVisibility } from '@/components/dashboard-visibility'
import './dashboard.css'

function Workspace({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  if (pathname === '/dashboard/admin' || pathname === '/dashboard/ai/authorize') {
    return <div data-dashboard-shell>{children}</div>
  }

  return <div data-dashboard-shell className="dashboard-workspace">
    <SidebarDashboard open={menuOpen} onOpenChange={setMenuOpen} />
    <div className="dashboard-column">
      <DashboardTopbar menuOpen={menuOpen} onOpenSidebar={() => setMenuOpen(true)} />
      <div className="dashboard-scroll" key={pathname}>
        <GlobalAnnouncement />
        {children}
      </div>
      <DashboardQuickNav />
    </div>
  </div>
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute>
    <Suspense fallback={<div className="min-h-dvh bg-[#0c0c0c]" />}>
      <BalanceVisibility><Workspace>{children}</Workspace></BalanceVisibility>
    </Suspense>
  </ProtectedRoute>
}
