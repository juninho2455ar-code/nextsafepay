'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { ErrorBoundary } from '@/components/error-boundary'
import { RippleButton } from '@/components/ripple-button'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, Search, Link2, Copy, Trash2, ToggleRight, ToggleLeft, ExternalLink, Check, ArrowUpRight } from 'lucide-react'
import { listPaymentLinks, updatePaymentLinkStatus, deletePaymentLink, type PaymentLink } from '@/lib/wallet'
import './links-pagamento.css'

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function StatusBadge({ status }: { status: PaymentLink['status'] }) {
  const label = status === 'ACTIVE' ? 'Ativo' : status === 'PAUSED' ? 'Pausado' : 'Expirado'
  return <span className={`lp-badge ${status === 'ACTIVE' ? 'lp-badge-active' : status === 'PAUSED' ? 'lp-badge-paused' : 'lp-badge-expired'}`}><span className="lp-dot" />{label}</span>
}

export default function LinksPagamentoPage() {
  const [links, setLinks] = useState<PaymentLink[]>([])
  const [totals, setTotals] = useState({ count: 0, active: 0, revenue: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'recent'|'oldest'>('recent')
  const [statusFilter, setStatusFilter] = useState<'all'|'ACTIVE'|'PAUSED'|'EXPIRED'>('all')
  const [copiedId, setCopiedId] = useState<string|null>(null)
  const [busyId, setBusyId] = useState<string|null>(null)
  const [feedback, setFeedback] = useState('')
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  const fetchLinks = useCallback(async () => {
    setLoading(true)
    try { const res=await listPaymentLinks({status:statusFilter,search}); if(res.success){setLinks(res.data.links);setTotals(res.data.totals)} }
    catch(error){setFeedback(error instanceof Error?error.message:'Não foi possível carregar os links.')} finally {setLoading(false)}
  },[statusFilter,search])
  useEffect(()=>{void fetchLinks()},[fetchLinks])
  const sortedLinks=useMemo(()=>[...links].sort((a,b)=>{const delta=new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime();return sort==='recent'?delta:-delta}),[links,sort])

  const handleCopy=async(link:PaymentLink)=>{try{await navigator.clipboard.writeText(`${origin}/pagar/${link.slug}`);setCopiedId(link.id);window.setTimeout(()=>setCopiedId(null),1800)}catch{setFeedback('Não foi possível copiar. Confira a permissão da área de transferência.')}}
  const handleToggleStatus=async(link:PaymentLink)=>{
    const next=link.status==='ACTIVE'?'PAUSED':'ACTIVE';setBusyId(link.id);setFeedback('')
    try{const result=await updatePaymentLinkStatus(link.id,next);if(!result.success)throw new Error('O servidor não confirmou a alteração.');setLinks(prev=>prev.map(row=>row.id===link.id?{...row,status:next}:row));setFeedback(next==='PAUSED'?'Link pausado.':'Link reativado.')}
    catch(error){setFeedback(error instanceof Error?error.message:'Falha ao alterar o status. Tente novamente.');void fetchLinks()}
    finally{setBusyId(null)}
  }
  const handleDelete=async(link:PaymentLink)=>{if(!window.confirm(`Excluir o link "${link.name}"? Essa ação não pode ser desfeita.`))return;setBusyId(link.id);setFeedback('');try{const result=await deletePaymentLink(link.id);if(!result.success)throw new Error('Não foi possível excluir o link.');setLinks(prev=>prev.filter(row=>row.id!==link.id));setFeedback('Link excluído.')}catch(error){setFeedback(error instanceof Error?error.message:'Erro ao excluir o link.');void fetchLinks()}finally{setBusyId(null)}}

  return <ErrorBoundary><main data-dashboard data-screen="links-pagamento"><div className="mx-auto w-full max-w-6xl p-5 sm:p-6 lg:p-8">
    <div className="lp-head"><div><h1 className="lp-title">Links de pagamento</h1><p className="lp-subtitle">Gerencie seus links e acompanhe o que cada um recebeu.</p></div><Link href="/dashboard/links-pagamento/novo" className="lp-btn-primary"><Plus size={16}/>Criar link</Link></div>
    {feedback&&<p role="status" className="lp-feedback">{feedback}</p>}
    <div className="lp-stats"><div className="lp-card lp-stat-card"><div className="lp-stat-value">{totals.count}</div><div className="lp-stat-label">Links no filtro</div><div className="lp-stat-sub">Todos os links encontrados</div></div><div className="lp-card lp-stat-card"><div className="lp-stat-value">{totals.active}</div><div className="lp-stat-label">Ativos</div><div className="lp-stat-sub">Disponíveis para pagamento</div></div><div className="lp-card lp-stat-card"><div className="lp-stat-value lp-stat-value-green">{money.format(totals.revenue/100)}</div><div className="lp-stat-label">Receita</div><div className="lp-stat-sub">{links.reduce((n,l)=>n+l.paymentsCount,0)} pagamentos recebidos</div></div></div>
    <div className="lp-filters"><div className="lp-search"><Search size={16} className="lp-search-icon"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome ou slug" className="lp-search-input" aria-label="Buscar por nome ou slug"/></div><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value as typeof statusFilter)} className="lp-select" aria-label="Filtrar por status"><option value="all">Todos os status</option><option value="ACTIVE">Ativos</option><option value="PAUSED">Pausados</option><option value="EXPIRED">Expirados</option></select><select value={sort} onChange={e=>setSort(e.target.value as typeof sort)} className="lp-select" aria-label="Ordenar"><option value="recent">Mais recentes</option><option value="oldest">Mais antigos</option></select></div>
    <div className="lp-list">{loading?Array.from({length:3}).map((_,i)=><Skeleton key={i} className="h-[108px] w-full rounded-2xl"/>):sortedLinks.length===0?<div className="lp-card lp-empty"><Link2 size={26} className="lp-empty-icon"/><p className="lp-empty-title">Nenhum link encontrado</p><p className="lp-empty-sub">Crie um link em uma página própria e volte aqui para gerenciá-lo.</p><Link href="/dashboard/links-pagamento/novo" className="lp-btn-primary"><Plus size={16}/>Criar link</Link></div>:sortedLinks.map(link=><article key={link.id} className="lp-card lp-link-row"><div className="lp-link-main"><div className="lp-link-icon"><Link2 size={16}/></div><div className="lp-link-info"><div className="lp-link-name">{link.name}</div><a href={`/pagar/${link.slug}`} target="_blank" rel="noreferrer" className="lp-link-slug">/{link.slug}<ExternalLink size={11}/></a></div></div><div className="lp-link-values"><span className="lp-link-value">{money.format(link.value/100)}</span><span className="lp-link-revenue">{money.format(link.revenue/100)}</span><StatusBadge status={link.status}/></div><div className="lp-link-actions"><button type="button" disabled={busyId===link.id} onClick={()=>void handleToggleStatus(link)} className="lp-icon-btn" title={link.status==='ACTIVE'?'Pausar link':'Reativar link'} aria-label={link.status==='ACTIVE'?'Pausar link':'Reativar link'}>{link.status==='ACTIVE'?<ToggleRight size={17}/>:<ToggleLeft size={17}/>}</button><button type="button" onClick={()=>void handleCopy(link)} className="lp-icon-btn" title="Copiar link" aria-label="Copiar link">{copiedId===link.id?<Check size={15} className="lp-copied"/>:<Copy size={15}/>}</button><button type="button" disabled={busyId===link.id} onClick={()=>void handleDelete(link)} className="lp-icon-btn lp-icon-btn-danger" title="Excluir link" aria-label="Excluir link"><Trash2 size={15}/></button></div></article>)}</div>
    <div className="lp-list-hint"><ArrowUpRight size={14}/> O checkout abre em uma página separada para o cliente, sem expor a dashboard.</div>
  </div></main></ErrorBoundary>
}
