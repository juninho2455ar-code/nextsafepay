'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRequireAdmin } from '@/hooks/useAdmin'
import { ArrowLeft, ArrowRight, BarChart3, BookOpen, CircleDollarSign, ClipboardList, CreditCard, FileClock, FileText, Gauge, Landmark, LayoutDashboard, LockKeyhole, Menu, Megaphone, Percent, RefreshCw, Settings2, ShieldCheck, SlidersHorizontal, Users, Wallet, X, Zap, AlertTriangle } from 'lucide-react'
import './admin-console.css'

const UsuariosSection = dynamic(() => import('./sections/UsuariosSection').then(m => m.UsuariosSection), { ssr: false })
const StatsSection = dynamic(() => import('./sections/StatsSection').then(m => m.StatsSection), { ssr: false })
const AuditSection = dynamic(() => import('./sections/AuditSection').then(m => m.AuditSection), { ssr: false })
const PlanosSection = dynamic(() => import('./sections/PlanosSection').then(m => m.PlanosSection), { ssr: false })
const TaxasSection = dynamic(() => import('./sections/TaxasSection').then(m => m.TaxasSection), { ssr: false })
const LimitesSection = dynamic(() => import('./sections/LimitesSection').then(m => m.LimitesSection), { ssr: false })
const ChangelogsSection = dynamic(() => import('./sections/ChangelogsSection').then(m => m.ChangelogsSection), { ssr: false })
const FinanceiroSection = dynamic(() => import('./sections/FinanceiroSection').then(m => m.FinanceiroSection), { ssr: false })
const CarteirasSection = dynamic(() => import('./sections/CarteirasSection').then(m => m.CarteirasSection), { ssr: false })
const OperacoesSection = dynamic(() => import('./sections/OperacoesSection').then(m => m.OperacoesSection), { ssr: false })
const RedesSociaisSection = dynamic(() => import('./sections/RedesSociaisSection').then(m => m.RedesSociaisSection), { ssr: false })
const AnunciosSection = dynamic(() => import('./sections/AnunciosSection').then(m => m.AnunciosSection), { ssr: false })
const StatusIncidentesSection = dynamic(() => import('./sections/StatusIncidentesSection').then(m => m.StatusIncidentesSection), { ssr: false })

type Section = 'overview'|'financeiro'|'pagamentos'|'extrato-taxas'|'alertas'|'carteiras'|'usuarios'|'saques'|'taxas'|'limites'|'planos'|'provedoras'|'administradores'|'afiliados'|'seguranca'|'audit'|'status'|'changelogs'|'anuncios'|'redes'
type Entry = { id:Section; label:string; description:string; icon:typeof Gauge }
const groups: { title:string; entries:Entry[] }[] = [
  {title:'Visão geral',entries:[
    {id:'overview',label:'Central de operações',description:'Indicadores e resumo de toda a operação',icon:LayoutDashboard},
    {id:'status',label:'Saúde do sistema',description:'Status de serviços e incidentes',icon:Gauge},
  ]},
  {title:'Financeiro',entries:[
    {id:'financeiro',label:'Visão financeira',description:'Movimentações e tarifas do período',icon:BarChart3},
    {id:'extrato-taxas',label:'Extrato de taxas',description:'Detalhamento e exportação das tarifas',icon:CircleDollarSign},
    {id:'pagamentos',label:'Pagamentos Pix',description:'Depósitos, crédito e conciliação',icon:CreditCard},
    {id:'carteiras',label:'Carteiras e saldos',description:'Ajustes, bloqueios e extratos dos clientes',icon:Wallet},
    {id:'saques',label:'Saques',description:'Acompanhar saques e solicitações',icon:Landmark},
    {id:'alertas',label:'Pendências financeiras',description:'Pagamentos que exigem conferência',icon:AlertTriangle},
  ]},
  {title:'Contas e regras',entries:[
    {id:'usuarios',label:'Usuários',description:'Consultar contas e planos dos clientes',icon:Users},
    {id:'taxas',label:'Configurar taxas',description:'Taxas comerciais e custos das provedoras',icon:Percent},
    {id:'limites',label:'Limites',description:'Valores mínimos e limites de operação',icon:SlidersHorizontal},
    {id:'planos',label:'Planos',description:'Planos e permissões de acesso',icon:Settings2},
    {id:'administradores',label:'Administradores',description:'Gerenciar o acesso ao painel',icon:LockKeyhole},
    {id:'afiliados',label:'Afiliados',description:'Indicações e comissões',icon:Users},
  ]},
  {title:'Segurança e registros',entries:[
    {id:'seguranca',label:'Segurança',description:'Contas bloqueadas e alertas de segurança',icon:ShieldCheck},
    {id:'audit',label:'Logs e auditoria',description:'Histórico de operações administrativas',icon:FileClock},
  ]},
  {title:'Comunicação',entries:[
    {id:'changelogs',label:'Atualizações',description:'Publicar novidades da plataforma',icon:BookOpen},
    {id:'anuncios',label:'Avisos globais',description:'Mensagens exibidas para os usuários',icon:Megaphone},
    {id:'redes',label:'Redes e suporte',description:'Links e canais oficiais',icon:FileText},
  ]},
]
const shortcuts:Section[]=['financeiro','carteiras','pagamentos','extrato-taxas']

function AdminContent() {
  const { user, loading, isAdmin }=useRequireAdmin()
  const [section,setSection]=useState<Section>('overview')
  const [sidebar,setSidebar]=useState(false)
  const entries=useMemo(()=>groups.flatMap(group=>group.entries),[])
  const current=entries.find(e=>e.id===section)||entries[0]
  const navigate=(next:Section)=>{setSection(next);setSidebar(false);window.scrollTo({top:0,behavior:'auto'})}
  if(loading) return <div className="flex min-h-screen items-center justify-center bg-[#0e0e0e] text-[#eeeeee]"><RefreshCw className="mr-3 h-5 w-5 animate-spin"/>Verificando acesso administrativo...</div>
  if(!isAdmin||!user?.admin) return <div className="flex min-h-screen items-center justify-center bg-[#0e0e0e] text-white">Acesso restrito a administradores.</div>
  return <div className="admin-workspace">
    {sidebar&&<button onClick={()=>setSidebar(false)} aria-label="Fechar menu" className="fixed inset-0 z-50 bg-black/70 lg:hidden"/>}
    <aside className="admin-sidebar" data-open={sidebar} aria-label="Menu administrativo">
      <div className="admin-brand"><div className="admin-brand-mark"><ShieldCheck size={22}/></div><div className="min-w-0 flex-1"><p className="text-base font-extrabold tracking-tight">NextSafePay</p><p className="text-[11px] font-semibold text-[#b2b2b2]">CENTRAL ADMINISTRATIVA</p></div><button aria-label="Fechar navegação" className="lg:hidden" onClick={()=>setSidebar(false)}><X size={19}/></button></div>
      <nav className="admin-navigation">
       {groups.map(group=><div key={group.title}><p className="admin-nav-group">{group.title}</p>{group.entries.map(e=><button key={e.id} type="button" className="admin-nav-item" data-active={section===e.id} aria-current={section===e.id?'page':undefined} onClick={()=>navigate(e.id)}><e.icon size={18} strokeWidth={1.8}/><span className="flex-1">{e.label}</span>{section===e.id&&<span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sky-400"/>}</button>)}</div>)}
      </nav>
      <div className="admin-sidebar-footer"><Link href="/dashboard" className="admin-back"><ArrowLeft size={16}/>Voltar ao painel do usuário</Link></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><div className="flex min-w-0 items-center gap-3"><button aria-label="Abrir menu de administração" className="admin-btn lg:hidden" onClick={()=>setSidebar(true)}><Menu size={19}/></button><div className="min-w-0"><div className="admin-eyebrow">ADMINISTRAÇÃO / {groups.find(g=>g.entries.some(e=>e.id===section))?.title}</div><h1 className="admin-heading truncate">{current.label}</h1></div></div><div className="flex items-center gap-3"><span className="hidden rounded-full border border-[#254b40] bg-[#122b24] px-3 py-1.5 text-xs font-bold text-[#81dcb7] sm:inline-flex">Acesso de administrador</span><Link href="/dashboard" className="admin-btn" aria-label="Ir à dashboard"><ArrowLeft size={15}/><span className="hidden sm:inline">Dashboard</span></Link></div></header>
      <main className="admin-content" id="admin-main"><div className="admin-intro"><div><p className="admin-eyebrow text-[#cacaca]">PAINEL DE CONTROLE</p><h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[29px]">{current.label}</h2><p>{current.description}. Dados consultados diretamente da plataforma; alterações sensíveis são auditadas.</p><div className="admin-shortcuts">{shortcuts.filter(s=>s!==section).slice(0,3).map(id=>{const entry=entries.find(e=>e.id===id)!;return <button type="button" key={id} onClick={()=>navigate(id)}>{entry.label} <ArrowRight className="ml-1 inline" size={12}/></button>})}</div></div><div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-[22px] border border-[#5c5c5c] bg-[#393939] text-[#cecece] sm:flex"><current.icon size={34} strokeWidth={1.5}/></div></div>
      {section==='overview'&&<StatsSection/>}
      {(['financeiro','pagamentos','extrato-taxas','alertas'] as Section[]).includes(section)&&<FinanceiroSection key={section} initialView={section}/>}
      {section==='carteiras'&&<CarteirasSection/>}
      {section==='usuarios'&&<UsuariosSection/>}
      {section==='saques'&&<OperacoesSection initialTab="saques"/>}
      {section==='administradores'&&<OperacoesSection initialTab="administradores"/>}
      {section==='afiliados'&&<OperacoesSection initialTab="afiliados"/>}
      {section==='seguranca'&&<OperacoesSection initialTab="seguranca"/>}
      {section==='audit'&&<AuditSection/>}
      {section==='taxas'&&<TaxasSection/>}
      {section==='limites'&&<LimitesSection/>}
      {section==='planos'&&<PlanosSection/>}
      {section==='status'&&<StatusIncidentesSection/>}
      {section==='changelogs'&&<ChangelogsSection/>}
      {section==='anuncios'&&<AnunciosSection/>}
      {section==='redes'&&<RedesSociaisSection/>}
      </main>
    </div>
  </div>
}
export default function AdminPage(){return <Suspense fallback={<div className="min-h-screen bg-[#0e0e0e]"/>}><AdminContent/></Suspense>}
