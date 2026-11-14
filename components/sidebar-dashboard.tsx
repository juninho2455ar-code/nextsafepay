'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowLeftRight, BadgeHelp, ChartColumnIncreasing, ChevronLeft,
  ChevronRight, Code2, Gift, LayoutGrid, LogOut, Link2, CirclePlus, BookOpen, Banknote, PiggyBank,
  ReceiptText, ShieldCheck, Target,
  UsersRound, Wallet, X, Bot,
} from 'lucide-react'
import { Logo } from './icons'
import { useAuth } from '@/hooks/useAuth'

interface SidebarDashboardProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const sections = [
  { title: 'Transações', items: [
    { label: 'Cobranças', href: '/dashboard/transactions?category=payment', icon: Wallet },
    { label: 'Gerar Pix', href: '/dashboard/deposit', icon: CirclePlus },
    { label: 'Links de pagamento', href: '/dashboard/links-pagamento', icon: Link2 },
    { label: 'Saque (Transferir)', href: '/dashboard/transfer', icon: Banknote },
  ] },
  { title: 'Geral', items: [
    { label: 'Financeiro', href: '/dashboard/financeiro', icon: PiggyBank },
    { label: 'Transferência interna', href: '/dashboard/transfer?mode=internal', icon: ArrowLeftRight },
  ] },
  { title: 'Gestão', items: [
    { label: 'Extrato', href: '/dashboard/transactions', icon: ReceiptText },
    { label: 'Resumo', href: '/dashboard/summary', icon: ChartColumnIncreasing },
    { label: 'Metas', href: '/dashboard/goals', icon: Target },
    { label: 'Indique e ganhe', href: '/dashboard/affiliates-program', icon: Gift },
  ] },
  { title: 'Inteligência artificial', items: [
    { label: 'Assistentes IA', href: '/dashboard/ai', icon: Bot },
  ] },
  { title: 'Integrações', items: [
    { label: 'Documentação', href: '/docs', icon: BookOpen },
    { label: 'Gateway e API', href: '/dashboard/credentials', icon: Code2 },
  ] },
  { title: 'Conta', items: [
    { label: 'Perfil e segurança', href: '/dashboard/settings', icon: ShieldCheck },
  ] },
]

export function SidebarDashboard({ open, onOpenChange }: SidebarDashboardProps) {
  const pathname = usePathname()
  const params = useSearchParams()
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
        <button type="button" className="dashboard-nav-backdrop" tabIndex={-1} aria-label="Fechar menu" onClick={close} />
      )}
      <aside data-dashboard-nav data-open={open} data-collapsed={collapsed ? 'true' : 'false'} className={`fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] shrink-0 flex-col border-r border-white/10 bg-[#0c0c0c] transition-transform duration-200 lg:static lg:translate-x-0 ${collapsed ? 'lg:w-[68px]' : 'lg:w-[232px]'} ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[62px] shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Link href="/dashboard" onClick={close} className="flex min-w-0 items-center gap-2.5" aria-label="Início da NextSafePay">
            <Logo size={30} />
            {!collapsed && <span className="truncate text-[15px] font-bold tracking-tight text-white">NextSafe<span className="text-[#e0e0e0]">Pay</span></span>}
          </Link>
          <button type="button" onClick={() => setCollapsed(!collapsed)} className="hidden h-9 w-9 items-center justify-center rounded-lg text-[#868690] transition-colors hover:bg-white/5 hover:text-white lg:flex" aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'} title={collapsed ? 'Expandir menu' : 'Recolher menu'}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button type="button" onClick={close} className="flex h-9 w-9 items-center justify-center text-[#bdbdc5] lg:hidden" aria-label="Fechar menu"><X size={21} /></button>
        </div>

        <nav aria-label="Navegação do painel" className="min-h-0 flex-1 overflow-y-auto px-3 pb-5 pt-3 [scrollbar-color:#38343d_transparent] [scrollbar-width:thin]">
          <Link href="/dashboard" onClick={close} aria-label="Dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined} className="dash-nav-link"><LayoutGrid size={16} />{!collapsed && <span>Dashboard</span>}</Link>
          {sections.map(section => (
            <div key={section.title} className="mb-4">
              {!collapsed && <p className="px-3 pb-2 pt-2 text-[11px] font-medium text-[#9b9b9b]">{section.title}</p>}
              {collapsed && <div className="my-3 border-t border-white/10" />}
              <div className="space-y-0.5">
                {section.items.map(item => {
                  const [path, query] = item.href.split('?')
                  const isVariant = pathname === '/dashboard/transfer' && params.get('mode') === 'internal'
                    || pathname === '/dashboard/transactions' && params.get('category') === 'payment'
                  const active = pathname === path && (query ? isVariant : !isVariant)
                  const Icon = item.icon
                  return <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} aria-label={item.label} aria-current={active ? 'page' : undefined} onClick={close} className="dash-nav-link">
                    <Icon size={16} strokeWidth={1.8} className={`shrink-0 ${active ? 'text-[#e0e0e0]' : ''}`} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                })}
              </div>
            </div>
          ))}
          {user?.admin === true && <div className="mb-4 border-t border-[#242424] pt-3">
            {!collapsed && <p className="px-3 pb-2 text-[11px] font-medium text-[#9b9b9b]">Administração</p>}
            <Link href="/dashboard/admin" onClick={close} title="Painel administrador" className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium ${pathname.startsWith('/dashboard/admin') ? 'bg-[#2a2a2a] text-white' : 'text-[#a7a0b2] hover:bg-[#191919] hover:text-white'}`}>
              <UsersRound size={18} className="shrink-0 text-[#e0e0e0]" />{!collapsed && <span>Painel administrador</span>}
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
