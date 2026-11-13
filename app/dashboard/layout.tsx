'use client'

import { Suspense } from 'react'
import { ProtectedRoute } from '@/components/protected-route'
import { GlobalAnnouncement } from '@/components/global-announcement'
import './midnight.css'
import './mobile-reference.css'
import { MobileDashboardNav } from '@/components/mobile-dashboard-nav'
import { MobileWalletScreens } from '@/components/mobile-wallet-screens'
import { usePathname, useSearchParams } from 'next/navigation'

function DashboardContent({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const params = useSearchParams()
  const mobileReplaced = ['/dashboard','/dashboard/deposit','/dashboard/summary','/dashboard/transactions','/dashboard/settings'].includes(path) && !(path === '/dashboard/deposit' && params.get('create') === '1') && !(path === '/dashboard/settings' && params.get('tab'))
  return <div data-dashboard-shell data-mobile-replaced={mobileReplaced ? 'true' : 'false'} className="min-h-screen"><GlobalAnnouncement /><MobileWalletScreens />{children}<MobileDashboardNav /></div>
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute><Suspense fallback={<div className="min-h-screen bg-[#09090c]"/>}><DashboardContent>{children}</DashboardContent></Suspense></ProtectedRoute>
}
