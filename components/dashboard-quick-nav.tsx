'use client'

import Link from 'next/link'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import Dock from '@/components/react-bits/Dock'
import type { ComponentType } from 'react'
const AnimatedDock = Dock as ComponentType<any>
import { CirclePlus, LayoutGrid, Wallet, Settings } from 'lucide-react'

const links = [
  { href: '/dashboard', label: 'Início', icon: LayoutGrid },
  { href: '/dashboard/transactions?category=payment', label: 'Cobranças', icon: Wallet },
  { href: '/dashboard/deposit', label: 'Criar', icon: CirclePlus },
  { href: '/dashboard/transfer', label: 'Saques', icon: Wallet },
  { href: '/dashboard/settings', label: 'Conta', icon: Settings },
]

export function DashboardQuickNav() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  if (pathname.startsWith('/dashboard/admin') || pathname.startsWith('/dashboard/ai/authorize')) return null
  return <nav className="dashboard-quick-nav dashboard-dock-nav" aria-label="Acesso rápido do painel"><AnimatedDock items={links.map(({href,label,icon:Icon})=>({label,icon:<Icon size={21} strokeWidth={1.8}/>,active:href.includes('?')?pathname==='/dashboard/transactions'&&params.get('category')==='payment':pathname===href,onClick:()=>router.push(href)}))} baseItemSize={43} magnification={56} panelHeight={62} gap={5} showIndicators accentColor="#39b9b3" className="dashboard-mobile-dock" /></nav>
}
