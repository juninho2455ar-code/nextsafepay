'use client'

import { Suspense } from 'react'
import { ProtectedRoute } from '@/components/protected-route'
import { GlobalAnnouncement } from '@/components/global-announcement'
import './midnight.css'
import './dashboard-polish.css'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute><Suspense fallback={<div className="min-h-screen bg-[#09090c]" />}><div data-dashboard-shell className="min-h-screen"><GlobalAnnouncement />{children}</div></Suspense></ProtectedRoute>
}
