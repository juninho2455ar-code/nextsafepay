'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, CircleHelp, Code2, CreditCard, FileText, Gift, House, KeyRound, Plus, QrCode, ReceiptText, ShieldCheck, SlidersHorizontal, UserRound, Wallet } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useWallet } from '@/components/providers/wallet-provider'
import { listPayments, listTransactions, type Payment } from '@/lib/wallet'
import { DashboardSearch } from '@/components/dashboard-search'

const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const sections = [
  { name: 'Conta', items: [
    ['Dados pessoais', '/dashboard/settings?tab=info', UserRound],
    ['Segurança e 2FA', '/dashboard/settings?tab=security', ShieldCheck],
    ['Suas taxas', '/taxas', CreditCard],
    ['Notificações', '/dashboard/settings?tab=notifications', Bell],
  ] },
  { name: 'Vendas', items: [
    ['Checkouts', '/dashboard/transactions', CreditCard],
    ['Gateway e API', '/dashboard/credentials', Code2],
    ['Assistentes IA', '/dashboard/ai', SlidersHorizontal],
    ['Integrações', '/docs', SlidersHorizontal],
  ] },
  { name: 'Crescer', items: [
    ['Indique e ganhe', '/dashboard/affiliates-program', Gift],
    ['Prêmios', '/dashboard/goals', Gift],
  ] },
  { name: 'Ajuda', items: [
    ['Suporte', '/suporte', CircleHelp],
    ['Documentação', '/docs', FileText],
  ] },
] as const

export function MobileWalletScreens() {
  const path = usePathname()
  const params = useSearchParams()
  const { user } = useAuth()
  const { balance, payments, withdraws, internalTransfers } = useWallet()
  const [period, setPeriod] = useState('7 dias')
  const [status, setStatus] = useState('Todas')
  const [query, setQuery] = useState('')
  const [allSalesPayments, setAllSalesPayments] = useState<Payment[] | null>(null)
  const available = balance?.balance.total ?? 0
  useEffect(() => {
    if (path !== '/dashboard/transactions') return
    let live = true
    listPayments({ limit: 1000 }).then(response => {
      if (live && response.success) setAllSalesPayments(response.data.payments)
    }).catch(() => {})
    return () => { live = false }
  }, [path])
  const recentPayments = useMemo(() => (path === '/dashboard/transactions' ? allSalesPayments ?? payments : payments).filter(p => !query || `${p.id} ${p.description || ''} ${p.metadata?.customer?.email || ''}`.toLowerCase().includes(query.toLowerCase())), [path, allSalesPayments, payments, query])
  const sales = useMemo(() => recentPayments.filter(p => {
    if (period === 'Tudo') return true
    const created = new Date(p.createdAt).getTime()
    const days = period === 'Hoje' ? 1 : period === '7 dias' ? 7 : 30
    return created >= Date.now() - days * 86400000
  }), [recentPayments, period])
  const movements = useMemo(() => [
    ...recentPayments.map(p => ({ id:p.id, createdAt:p.createdAt, description:p.description || 'Entrada Pix', status:p.status, value:Number(p.value || 0), type:'income' as const })),
    ...withdraws.filter(w => !query || `${w.id} ${w.description || ''}`.toLowerCase().includes(query.toLowerCase())).map(w => ({ id:w.id, createdAt:w.createdAt, description:w.description || 'Saque Pix', status:w.status, value:Number(w.value || 0), type:'expense' as const })),
    ...internalTransfers.filter(t => !query || `${t.id} ${t.description || ''}`.toLowerCase().includes(query.toLowerCase())).map(t => ({ id:t.id, createdAt:String(t.date), description:t.description || 'Transferência interna', status:t.status, value:Number(t.amount || 0), type:t.transactionType === 'internal_transfer_sent' ? 'expense' as const : 'income' as const }))
  ].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [recentPayments, withdraws, internalTransfers, query])
  const isSettingsDetail = path === '/dashboard/settings' && !!params.get('tab')
  const isPixForm = path === '/dashboard/deposit' && params.get('create') === '1'
  if (isSettingsDetail || isPixForm || !['/dashboard','/dashboard/deposit','/dashboard/summary','/dashboard/transactions','/dashboard/settings'].includes(path)) return null
  const downloadCsv = async () => {
    let rows: string[][] = []
    try {
      const response = await listTransactions({ limit: 1000 })
      if (response.success) rows = response.data.transactions
        .filter(t => status === 'Todas' || (status === 'Entradas' ? t.type === 'income' : t.type === 'expense'))
        .filter(t => !query.trim() || `${t.id} ${t.description} ${t.status}`.toLowerCase().includes(query.trim().toLowerCase()))
        .map(t => [t.date, t.description, t.status, t.transactionType, String(t.amount)])
    } catch {
      rows = movements.map(p => [p.createdAt, p.description, p.status, p.type, String(p.value)])
    }
    const csv = '\uFEFF' + [['data','descricao','status','tipo','valor_centavos'], ...rows]
      .map(row => row.map(value => `"${String(value).replaceAll('"','""')}"`).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'nextsafepay-extrato.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="nsp-mobile-app">
    <div className="nsp-mobile-toolbar"><span className="nsp-mobile-avatar">{user?.fullName?.[0] || 'N'}</span><DashboardSearch compact /><Link href="/dashboard/settings?tab=notifications" aria-label="Notificações"><Bell size={16}/></Link><Link href="/dashboard/settings" aria-label="Conta"><UserRound size={17}/></Link></div>
    {path === '/dashboard' && <>
      <div className="nsp-mobile-wallet"><span>Olá, {user?.fullName?.split(' ')[0] || 'você'}</span><small>Saldo disponível</small><strong>{money(available)}</strong><Link href="/dashboard/summary">Extrato</Link><div className="nsp-mobile-quick"><Link href="/dashboard/deposit?create=1"><Plus/>Receber</Link><Link href="/dashboard/transfer"><ArrowUpRight/>Enviar</Link><Link href="/dashboard/deposit"><QrCode/>Pix</Link><Link href="/dashboard/settings"><SlidersHorizontal/>Mais</Link></div></div>
      <div className="nsp-mobile-body"><section className="nsp-mobile-empty"><ReceiptText size={20}/><b>{payments.length + withdraws.length ? 'Suas movimentações' : 'Nenhuma movimentação ainda'}</b><span>{payments.length + withdraws.length ? 'Acompanhe os detalhes no extrato.' : 'Gere um Pix para receber o primeiro pagamento.'}</span><Link className="nsp-mobile-primary" href="/dashboard/deposit?create=1">Gerar Pix</Link></section><section className="nsp-mobile-activation"><b>Configurações da conta</b><span>Gerencie seu acesso e seus dados para receber pagamentos.</span><Link href="/dashboard/credentials"><KeyRound size={15}/> Gerar chave de API <ChevronRight size={14}/></Link><Link href="/dashboard/settings?tab=info"><House size={15}/> Conferir dados da conta <ChevronRight size={14}/></Link></section></div>
    </>}
    {path === '/dashboard/deposit' && <div className="nsp-mobile-body"><h1>Pix</h1><p>Saldo disponível {money(available)}</p><div className="nsp-mobile-pix-grid"><Link href="/dashboard/transfer"><ArrowUpRight/>Enviar<small>Para uma chave Pix</small></Link><Link href="/dashboard/deposit?create=1"><ArrowDownLeft/>Receber<small>Gerar cobrança com QR</small></Link></div><small>Mais opções</small><Link className="nsp-mobile-row" href="/dashboard/transfer"><Wallet/>Transferir saldo <ChevronRight/></Link></div>}
    {path === '/dashboard/summary' && <div className="nsp-mobile-body">
      <div className="nsp-mobile-heading"><h1>Extrato</h1><button type="button" onClick={downloadCsv}>↓ CSV</button></div>
      <section className="nsp-mobile-balance"><small>Saldo disponível</small><strong>{money(available)}</strong><Link href="/dashboard/transfer">Sacar por Pix ↗</Link></section>
      <input aria-label="Buscar no extrato" placeholder="Buscar por nome, chave ou descrição" value={query} onChange={e => setQuery(e.target.value)}/>
      <div className="nsp-mobile-pills"><button type="button" className={status === 'Todas' ? 'active' : ''} onClick={() => setStatus('Todas')}>Tudo</button><button type="button" className={status === 'Entradas' ? 'active' : ''} onClick={() => setStatus('Entradas')}>Entradas</button><button type="button" className={status === 'Saídas' ? 'active' : ''} onClick={() => setStatus('Saídas')}>Saídas</button></div>
      {movements.filter(p => status === 'Todas' || (status === 'Entradas' ? p.type === 'income' : p.type === 'expense')).length
        ? <section className="nsp-mobile-list">{movements.filter(p => status === 'Todas' || (status === 'Entradas' ? p.type === 'income' : p.type === 'expense')).slice(0,20).map(p => <div key={p.id}><span>{p.description}<small>{new Date(p.createdAt).toLocaleDateString('pt-BR')} · {p.status}</small></span><b>{p.type === 'expense' ? '−' : '+'}{money(p.value)}</b></div>)}</section>
        : <section className="nsp-mobile-empty"><ReceiptText size={18}/><b>Nenhuma movimentação ainda</b><span>Suas vendas, saques e transferências aparecerão aqui.</span></section>}
    </div>}
    {path === '/dashboard/transactions' && <div className="nsp-mobile-body">
      <h1>Vendas</h1>
      <section className="nsp-mobile-balance"><small>Vendido · {period}</small><strong>{money(sales.reduce((sum, p) => sum + (['PAID','COMPLETED'].includes(p.status) ? Number(p.value || 0) : 0), 0))}</strong><span>{sales.length} vendas</span></section>
      <div className="nsp-mobile-pix-grid nsp-mobile-sales"><Link href="/dashboard/deposit?create=1"><QrCode/>Gerar Pix</Link><Link href="/docs"><Code2/>Checkouts</Link><Link href="/dashboard/credentials"><CreditCard/>Gateway</Link></div>
      <input aria-label="Buscar venda" placeholder="Buscar por cliente, e-mail ou ID" value={query} onChange={e => setQuery(e.target.value)}/>
      <div className="nsp-mobile-pills">{['Hoje','7 dias','30 dias','Tudo'].map(p => <button type="button" key={p} className={period === p ? 'active' : ''} onClick={() => setPeriod(p)}>{p}</button>)}<span className="nsp-mobile-filter-label">Todas</span></div>
      {sales.length ? <section className="nsp-mobile-list">{sales.slice(0,20).map(p => <div key={p.id}><span>{p.description || 'Cobrança Pix'}<small>{new Date(p.createdAt).toLocaleDateString('pt-BR')} · {p.status}</small></span><b>{money(Number(p.value || 0))}</b></div>)}</section> : <section className="nsp-mobile-empty"><ReceiptText size={18}/><b>Nenhuma venda no período</b><span>Gere um Pix ou compartilhe um checkout para vender.</span></section>}
    </div>}
    {path === '/dashboard/settings' && <div className="nsp-mobile-body nsp-mobile-settings">{sections.map(section => <section key={section.name}><h2>{section.name}</h2><div>{section.items.map(([label, href, Icon]) => <Link key={href} href={href}><Icon size={16}/>{label}<ChevronRight size={14}/></Link>)}</div></section>)}</div>}
  </div>
}
