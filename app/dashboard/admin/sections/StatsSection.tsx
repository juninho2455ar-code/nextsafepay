'use client'
import { useCallback, useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import { Activity, AlertTriangle, ArrowDownLeft, ArrowUpRight, CircleDollarSign, RefreshCw, ShieldCheck, Users, Wallet, CheckCircle2, Clock3 } from 'lucide-react'

type Stats={users:{total:number;active:number;blocked:number;totalBalance:number};payments:{total:number;completed:number;pending:number};withdraws:{total:number;completed:number;failed:number;processing:number};financial:{totalFeesCollected:number;totalReceived:number;totalWithdrawn:number;totalMoneyMoved:number};generatedAt:string}
type Summary={deposits:{count:number;approved:number;grossCents:number;feeCents:number;statuses:Record<string,number>};withdrawals:{count:number;approved:number;grossCents:number;feeCents:number};feesCollectedCents:number;confirmedCredits:number;legacyCreditsUnverified:number;missingFeeRecords:number}
type Attention={unverifiedCount:number;pendingPaymentCount:number;failedWithdrawalCount:number}
const money=(c?:number)=>((Number(c)||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const fmt=(v?:number)=>typeof v==='number'?v.toLocaleString('pt-BR'):'—'
export function StatsSection(){
 const [stats,setStats]=useState<Stats|null>(null)
 const [recent,setRecent]=useState<Summary|null>(null)
 const [attention,setAttention]=useState<Attention|null>(null)
 const [error,setError]=useState('')
 const [loading,setLoading]=useState(true)
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{
  const [s,r,a]=await Promise.all([
   apiGet<{data:Stats}>('/v1/admin/stats'),
   apiGet<{data:Summary}>('/v1/admin/finance/overview?days=7'),
   apiGet<{data:Attention}>('/v1/admin/finance/attention'),
  ]);setStats(s.data);setRecent(r.data);setAttention(a.data)
 }catch(e:any){setError(e.message||'Não foi possível atualizar a visão geral')}finally{setLoading(false)}},[])
 useEffect(()=>{void refresh()},[refresh])
 const kpis=[
  {title:'Tarifas recebidas · 7 dias',value:recent?money(recent.feesCollectedCents):'—',note:'Taxas de operações concluídas',icon:CircleDollarSign,featured:true},
  {title:'Pix aprovados · 7 dias',value:recent?money(recent.deposits.grossCents):'—',note:`${fmt(recent?.deposits.approved)} pagamentos aprovados`,icon:ArrowDownLeft},
  {title:'Saques concluídos · 7 dias',value:recent?money(recent.withdrawals.grossCents):'—',note:`${fmt(recent?.withdrawals.approved)} saques concluídos`,icon:ArrowUpRight},
  {title:'Usuários cadastrados',value:fmt(stats?.users.total),note:`${fmt(stats?.users.active)} ativos · ${fmt(stats?.users.blocked)} bloqueados`,icon:Users},
 ]
 return <div className="space-y-5">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl font-bold tracking-tight">Indicadores principais</h2><p className="admin-note mt-1">Retrato da operação nos últimos 7 dias, com dados diretamente do backend.</p></div><button onClick={()=>void refresh()} disabled={loading} className="admin-btn"><RefreshCw size={15} className={loading?'animate-spin':''}/>Atualizar painel</button></div>
  {error&&<div role="alert" className="rounded-xl border border-red-500/40 bg-red-950/20 p-4 text-sm text-red-200">{error}</div>}
  {loading&&!stats&&<p role="status" className="admin-note">Consultando os indicadores...</p>}
  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{kpis.map(k=><div key={k.title} className={`admin-kpi ${k.featured?'!border-[#5f5f5f] !bg-[#292929]':''}`}><div className="flex items-start justify-between gap-2"><p className="admin-kpi-label">{k.title}</p><k.icon size={18} className="text-[#cecece]"/></div><p className="admin-kpi-value">{k.value}</p><p className="admin-kpi-caption">{k.note}</p></div>)}</div>
  <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
   <section className="admin-surface"><div className="flex items-center justify-between gap-2"><h3 className="text-lg font-bold">Fluxo de caixa registrado</h3><Activity size={18} className="text-[#cbcbcb]"/></div><p className="admin-note mt-1">Entradas e saídas concluídas nos últimos 7 dias.</p>
    {([['Entradas Pix',recent?.deposits.grossCents,'#b7b7b7'],['Saques',recent?.withdrawals.grossCents,'#6edabd']] as const).map(([name,amount,color])=><div key={name} className="mt-6"><div className="flex items-center justify-between"><span className="text-sm text-[#dadada]">{name}</span><strong className="text-sm">{amount==null?'—':money(amount)}</strong></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#404040]"><div className="h-full rounded-full" style={{width:recent?`${Math.min(100,Number(amount||0)*100/Math.max(1,recent.deposits.grossCents,recent.withdrawals.grossCents))}%`:'0%',background:color}}/></div></div>)}
    <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[#444444] pt-5"><div><p className="admin-note">Tarifas Pix</p><p className="mt-1 text-lg font-bold">{recent?money(recent.deposits.feeCents):'—'}</p></div><div><p className="admin-note">Tarifas de saques</p><p className="mt-1 text-lg font-bold">{recent?money(recent.withdrawals.feeCents):'—'}</p></div></div>
   </section>
   <section className="admin-surface"><div className="flex items-center justify-between gap-2"><h3 className="text-lg font-bold">Atenção operacional</h3><AlertTriangle size={18} className="text-[#f3bd76]"/></div><p className="admin-note mt-1">Indicadores que merecem acompanhamento, não crédito automático.</p>
    <div className="mt-5 space-y-3">{[
     {title:'Pix antigos sem comprovação do crédito',value:attention?.unverifiedCount,detail:'Conferir extratos e auditoria antes de qualquer ajuste.',tone:'warning'},
     {title:'Pagamentos Pix ainda pendentes',value:attention?.pendingPaymentCount,detail:'Aguardam confirmação da provedora.',tone:'neutral'},
     {title:'Saques com falha',value:attention?.failedWithdrawalCount,detail:'Revisar logs de transferência e provedora.',tone:'warning'},
     {title:'Taxas sem registro verificável · 7d',value:recent?.missingFeeRecords,detail:'Não recalculadas com tarifas atuais.',tone:'neutral'}
    ].map(r=><div key={r.title} className="flex items-center justify-between gap-3 rounded-xl border border-[#474747] bg-[#181818] p-3"><div><p className="text-xs font-semibold">{r.title}</p><p className="admin-note mt-1">{r.detail}</p></div><span className="shrink-0 rounded-lg bg-[#434343] px-3 py-2 text-lg font-bold">{fmt(r.value)}</span></div>)}</div>
   </section>
  </div>
  <div className="grid gap-4 md:grid-cols-3"><div className="admin-surface"><div className="flex items-center gap-2 text-sm font-bold"><Wallet size={17} className="text-[#cdcdcd]"/> Saldo total de clientes</div><p className="mt-3 text-2xl font-bold">{stats?money(stats.users.totalBalance):'—'}</p><p className="admin-note mt-1">Soma de saldos registrados no sistema</p></div><div className="admin-surface"><div className="flex items-center gap-2 text-sm font-bold"><CheckCircle2 size={17} className="text-[#6dd6a5]"/> Créditos confirmados · 7d</div><p className="mt-3 text-2xl font-bold">{fmt(recent?.confirmedCredits)}</p><p className="admin-note mt-1">Operações com marca transacional de crédito</p></div><div className="admin-surface"><div className="flex items-center gap-2 text-sm font-bold"><Clock3 size={17} className="text-[#f5c17c]"/> Pix em espera</div><p className="mt-3 text-2xl font-bold">{fmt(attention?.pendingPaymentCount)}</p><p className="admin-note mt-1">Verifique pagamentos antes de creditar saldos</p></div></div>
  {stats?.generatedAt&&<p className="admin-note text-right">Dados globais gerados em {new Date(stats.generatedAt).toLocaleString('pt-BR')}</p>}
 </div>
}
