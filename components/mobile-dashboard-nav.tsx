'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChartNoAxesColumnIncreasing, House, QrCode, ReceiptText, UserRound } from 'lucide-react'

// Usa as 5 seções que já existem; nenhum destino novo é criado.
const tabs = [
  { label: 'Início', href: '/dashboard', icon: House },
  { label: 'Pix', href: '/dashboard/deposit', icon: QrCode },
  { label: 'Extrato', href: '/dashboard/summary', icon: ReceiptText },
  { label: 'Vendas', href: '/dashboard/transactions', icon: ChartNoAxesColumnIncreasing },
  { label: 'Conta', href: '/dashboard/settings', icon: UserRound },
]

export function MobileDashboardNav() {
  const pathname = usePathname()
  if (pathname.startsWith('/dashboard/admin')) return null
  return <nav aria-label="Navegação mobile" data-mobile-dashboard-nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#242329] bg-[#09090c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
    <div className="grid h-[66px] grid-cols-5 items-center">
      {tabs.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || (href === '/dashboard/deposit' && pathname.startsWith('/dashboard/transfer'))
        return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] ${active ? 'font-semibold text-[#f7f5fb]' : 'text-[#96949f]'}`}>
          <span className={`flex h-8 min-w-12 items-center justify-center rounded-full transition-colors ${active ? 'bg-[#142c4c] text-[#70acff]' : ''}`}><Icon size={19} strokeWidth={active ? 2.2 : 1.85} /></span>
          <span>{label}</span>
        </Link>
      })}
    </div>
  </nav>
}
