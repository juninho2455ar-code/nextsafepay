'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowLeftRight, BadgeHelp, ChartColumnIncreasing, ChevronLeft,
  ChevronRight, Code2, Gift, House, LogOut,
  ReceiptText, ShieldCheck, Target, UserRound,
  UsersRound, Wallet, X, Bot,
} from 'lucide-react'
import { Logo } from './icons'
import { useAuth } from '@/hooks/useAuth'

interface SidebarDashboardProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Somente URLs que já existiam no projeto; não criamos páginas artificiais.
const sections = [
  {
    title: 'Principal',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: House },
      { label: 'Financeiro', href: '/dashboard/summary', icon: ChartColumnIncreasing },
      { label: 'Transferência interna', href: '/dashboard/transfer?mode=internal', icon: ArrowLeftRight },
      { label: 'Transações', href: '/dashboard/transactions', icon: ReceiptText },
    ],
  },
  {
    title: 'Vendas',
    items: [
      { label: 'Gerar Pix', href: '/dashboard/deposit', icon: Wallet },
      { label: 'Gateway e API', href: '/dashboard/credentials', icon: Code2 },
      { label: 'Assistentes IA', href: '/dashboard/ai', icon: Bot },
    ],
  },
  {
    title: 'Crescer',
    items: [
      { label: 'Metas', href: '/dashboard/goals', icon: Target },
      { label: 'Indique e ganhe', href: '/dashboard/affiliates-program', icon: Gift },
    ],
  },
  {
    title: 'Conta',
    items: [{ label: 'Perfil e segurança', href: '/dashboard/settings', icon: ShieldCheck }],
  },
]

export function SidebarDashboard({ open, onOpenChange }: SidebarDashboardProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const close = () => onOpenChange(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  return (
    <>
      {open && (
        <button type="button" className="fixed inset-0 z-40 bg-black/75 lg:hidden" aria-label="Fechar menu" onClick={close} />
      )}
      <aside data-dashboard-nav data-collapsed={collapsed ? 'true' : 'false'} className={`fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] shrink-0 flex-col border-r border-white/10 bg-[#0a0a0d] transition-transform duration-200 lg:static lg:translate-x-0 ${collapsed ? 'lg:w-[68px]' : 'lg:w-[232px]'} ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[62px] shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Link href="/dashboard" onClick={close} className="flex min-w-0 items-center gap-2.5" aria-label="Início da NextSafePay">
            <Logo size={30} />
            {!collapsed && <span className="truncate text-[15px] font-bold tracking-tight text-white">NextSafe<span className="text-[#70acff]">Pay</span></span>}
          </Link>
          <button type="button" onClick={() => setCollapsed(!collapsed)} className="hidden h-9 w-9 items-center justify-center rounded-lg text-[#868690] transition-colors hover:bg-white/5 hover:text-white lg:flex" aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'} title={collapsed ? 'Expandir menu' : 'Recolher menu'}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button type="button" onClick={close} className="flex h-9 w-9 items-center justify-center text-[#bdbdc5] lg:hidden" aria-label="Fechar menu"><X size={21} /></button>
        </div>

        <div className="px-3 pt-3">
          <Link href="/dashboard/settings" onClick={close} className={`flex items-center gap-2.5 rounded-xl border border-[#29282f] bg-[#101014] p-2.5 transition-colors hover:border-[#347dd8] ${collapsed ? 'lg:justify-center' : ''}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#152e4c] text-[#70acff]"><UserRound size={19} /></div>
            {!collapsed && <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-[#f5f3fb]">{user?.fullName || 'Minha conta'}</p><p className="truncate text-[11px] text-[#92909d]">{user?.admin ? 'Administrador' : 'Minha carteira'}</p></div>}
            {!collapsed && <ChevronRight size={15} className="text-[#777581]" />}
          </Link>
        </div>

        <nav aria-label="Navegação do painel" className="min-h-0 flex-1 overflow-y-auto px-3 pb-5 pt-3 [scrollbar-color:#38343d_transparent] [scrollbar-width:thin]">
          {sections.map(section => (
            <div key={section.title} className="mb-4">
              {!collapsed && <p className="px-3 pb-2 pt-2 text-[11px] font-medium text-[#777581]">{section.title}</p>}
              {collapsed && <div className="my-3 border-t border-white/10" />}
              <div className="space-y-0.5">
                {section.items.map(item => {
                  const active = pathname === item.href || (item.href.startsWith('/dashboard/transfer') && pathname.startsWith('/dashboard/transfer'))
                  const Icon = item.icon
                  return <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} aria-current={active ? 'page' : undefined} onClick={close} className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all ${active ? 'bg-[#152437] text-white' : 'text-[#9795a1] hover:bg-[#19181e] hover:text-white'} ${collapsed ? 'lg:justify-center' : ''}`}>
                    <Icon size={18} strokeWidth={1.9} className={`shrink-0 ${active ? 'text-[#70acff]' : ''}`} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                })}
              </div>
            </div>
          ))}
          {user?.admin === true && <div className="mb-4 border-t border-[#26232d] pt-3">
            {!collapsed && <p className="px-3 pb-2 text-[11px] font-medium text-[#777581]">Administração</p>}
            <Link href="/dashboard/admin" onClick={close} title="Painel administrador" className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium ${pathname.startsWith('/dashboard/admin') ? 'bg-[#142d4e] text-white' : 'text-[#a7a0b2] hover:bg-[#19181e] hover:text-white'}`}>
              <UsersRound size={18} className="shrink-0 text-[#70acff]" />{!collapsed && <span>Painel administrador</span>}
            </Link>
          </div>}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <Link href="/suporte" onClick={close} title="Suporte" className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] text-[#9795a1] hover:bg-white/5 hover:text-white"><BadgeHelp size={18} />{!collapsed && <span>Suporte</span>}</Link>
          <button type="button" onClick={() => { close(); void logout() }} title="Sair" className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-[13px] text-[#9795a1] hover:bg-red-500/10 hover:text-red-400"><LogOut size={18} />{!collapsed && <span>Sair da conta</span>}</button>
        </div>
      </aside>
    </>
  )
}
