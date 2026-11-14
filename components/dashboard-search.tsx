'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowRight } from 'lucide-react'

const targets = [
  { label: 'Assistentes IA', description: 'Conexões MCP, permissões e aprovação de saques', href: '/dashboard/ai', terms: 'ia mcp assistente inteligência artificial autorizar conexões' },
  { label: 'Dashboard', description: 'Visão geral da conta', href: '/dashboard', terms: 'inicio home painel dashboard' },
  { label: 'Gerar Pix', description: 'Criar uma cobrança Pix', href: '/dashboard/deposit', terms: 'pix receber cobrança gerar' },
  { label: 'Sacar por Pix', description: 'Enviar saldo para uma chave Pix', href: '/dashboard/transfer', terms: 'saque sacar enviar transferir pix' },
  { label: 'Transações', description: 'Vendas, saques e transferências', href: '/dashboard/transactions', terms: 'transacoes vendas extrato movimentacoes' },
  { label: 'Financeiro', description: 'Saldo e resumo da conta', href: '/dashboard/financeiro', terms: 'financeiro saldo dinheiro' },
  { label: 'Resumo', description: 'Volume, taxas e desempenho', href: '/dashboard/summary', terms: 'estatísticas relatório' },
  { label: 'Links de pagamento', description: 'Criar e gerenciar links Pix', href: '/dashboard/links-pagamento', terms: 'links vendas pagamentos' },
  { label: 'Gateway e API', description: 'Chaves, webhooks e documentação', href: '/dashboard/credentials', terms: 'api gateway chave webhook documentação' },
  { label: 'Perfil e segurança', description: 'Foto, senha e preferências', href: '/dashboard/settings', terms: 'perfil conta foto senha segurança notificações' },
]

export function DashboardSearch({ compact = false }: { compact?: boolean }) {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return targets.slice(0, 5)
    return targets.filter(item => `${item.label} ${item.description} ${item.terms}`.toLowerCase().includes(q))
  }, [query])

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
        ref.current?.querySelector('input')?.focus()
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', shortcut)
    }
  }, [])

  const go = (href: string) => {
    setOpen(false)
    setQuery('')
    router.push(href)
  }

  return <div ref={ref} className={`relative ${compact ? 'block min-w-0 flex-1' : 'hidden md:block'}`}>
    <div className={`flex h-9 ${compact ? 'w-full' : 'w-[220px]'} items-center gap-2 rounded-xl border border-[#303030] bg-[#111111] px-3 text-[#aeb4c4] focus-within:border-[#bcbcbc]`}>
      <Search size={15} />
      <input aria-label="Pesquisar no dashboard" value={query} onChange={e => { setQuery(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={e => { if (e.key === 'Enter' && results[0]) go(results[0].href); if (e.key === 'Escape') setOpen(false) }} placeholder="Buscar" className="min-w-0 flex-1 bg-transparent text-[12px] text-white outline-none placeholder:text-[#777d8d]" />
      {!compact && <kbd className="rounded-md border border-[#34313c] px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>}
    </div>
    {open && <div className="absolute right-0 top-11 z-50 w-[300px] overflow-hidden rounded-xl border border-[#303030] bg-[#151515] p-1.5 shadow-2xl">
      {results.length ? results.map(item => <button key={item.href} type="button" onClick={() => go(item.href)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#262626]">
        <span className="min-w-0 flex-1"><strong className="block text-xs text-white">{item.label}</strong><small className="block text-[11px] text-[#8d99aa]">{item.description}</small></span><ArrowRight size={14} className="text-[#dedede]" />
      </button>) : <p className="px-3 py-4 text-xs text-[#8d99aa]">Nenhuma página encontrada.</p>}
    </div>}
  </div>
}
