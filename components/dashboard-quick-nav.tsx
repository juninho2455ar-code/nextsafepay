'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { CirclePlus, LayoutGrid, Wallet, Settings } from 'lucide-react'

const links = [
  { href: '/dashboard', label: 'Início', icon: LayoutGrid },
  { href: '/dashboard/transactions?category=payment', label: 'Cobranças', icon: Wallet },
  { href: '/dashboard/deposit', label: 'Criar', icon: CirclePlus },
  { href: '/dashboard/transfer', label: 'Saques', icon: Wallet },
  { href: '/dashboard/settings', label: 'Conta', icon: Settings },
]

export function DashboardQuickNav() {
  const pathname = usePathname()
  const params = useSearchParams()
  if (pathname.startsWith('/dashboard/admin') || pathname.startsWith('/dashboard/ai/authorize')) return null
  return <nav className="dashboard-quick-nav" aria-label="Acesso rápido do painel">
    {links.map(({ href, label, icon: Icon }) => {
      const active = href.includes('?') ? pathname === '/dashboard/transactions' && params.get('category') === 'payment' : pathname === href
      return <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
        <Icon size={21} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span>
      </Link>
    })}
  </nav>
}
