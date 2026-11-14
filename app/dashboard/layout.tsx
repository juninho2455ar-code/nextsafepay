'use client'

import { Suspense } from 'react'
import { ProtectedRoute } from '@/components/protected-route'
import { GlobalAnnouncement } from '@/components/global-announcement'
import { DashboardMotion } from '@/components/dashboard-motion'
import { DashboardQuickNav } from '@/components/dashboard-quick-nav'
import './dashboard-polish.css'
import './animations-aggressive.css'
// Para a versão com animações mais agressivas/marcantes, troque a linha acima por:
// import './animations-aggressive.css'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute><Suspense fallback={<div className="min-h-screen bg-[#0c0c0c]" />}><div data-dashboard-shell className="min-h-screen"><GlobalAnnouncement /><DashboardMotion />{children}<DashboardQuickNav /></div></Suspense></ProtectedRoute>
}
