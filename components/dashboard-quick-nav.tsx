'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CirclePlus, House, ReceiptText, ArrowUpRight, UserRound } from 'lucide-react'

const links = [
  { href: '/dashboard', label: 'Início', icon: House },
  { href: '/dashboard/transactions', label: 'Extrato', icon: ReceiptText },
  { href: '/dashboard/deposit', label: 'Gerar Pix', icon: CirclePlus },
  { href: '/dashboard/transfer', label: 'Sacar', icon: ArrowUpRight },
  { href: '/dashboard/settings', label: 'Conta', icon: UserRound },
]

export function DashboardQuickNav() {
  const pathname = usePathname()
  if (pathname.startsWith('/dashboard/admin') || pathname.startsWith('/dashboard/ai/authorize')) return null
  return <nav className="dashboard-quick-nav" aria-label="Acesso rápido do painel">
    {links.map(({ href, label, icon: Icon }) => {
      const active = pathname === href
      return <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
        <Icon size={19} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span>
      </Link>
    })}
  </nav>
}
