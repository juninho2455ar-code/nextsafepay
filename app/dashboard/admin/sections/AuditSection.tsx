'use client'
import { useCallback, useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import { ClipboardList, Clock3, Filter, RefreshCw, Search, ShieldCheck } from 'lucide-react'

type AuditLog={id:string;action:string;entity:string;entityId:string;userId?:string;userEmail?:string;description?:string;metadata?:{action?:string;reason?:string;amount?:number;field?:string;provider?:string};createdAt:string}
const niceAction:Record<string,string>={USER_CREATED:'Conta criada',USER_UPDATED:'Conta atualizada',USER_BLOCKED:'Conta bloqueada',USER_UNBLOCKED:'Conta desbloqueada',BALANCE_CREDITED:'Saldo adicionado',BALANCE_DEBITED:'Saldo removido',BALANCE_FROZEN:'Saldo congelado',BALANCE_UNFROZEN:'Saldo desbloqueado',BALANCE_ADJUSTED:'Saldo ajustado',PROVIDER_BALANCE_RECONCILED:'Origem conciliada',PAYMENT_COMPLETED:'Pagamento conciliado',CONFIG_UPDATED:'Configuração alterada',PLAN_CHANGED:'Plano alterado',WITHDRAW_COMPLETED:'Saque concluído',WITHDRAW_RECONCILED:'Saque conciliado',ADMIN_PROMOTED:'Administrador adicionado',ADMIN_REMOVED:'Administrador removido'}
const niceEntity:Record<string,string>={USER:'Conta',PAYMENT:'Pagamento',WITHDRAW:'Saque',PLAN:'Plano',BALANCE:'Saldo',CONFIG:'Configuração',SYSTEM:'Sistema'}
const date=(v?:string)=>v?new Date(v).toLocaleString('pt-BR'):'—'
export function AuditSection(){
 const [rows,setRows]=useState<AuditLog[]>([])
 const [total,setTotal]=useState(0)
 const [page,setPage]=useState(1)
 const [entity,setEntity]=useState('')
 const [user,setUser]=useState('')
 const [query,setQuery]=useState('')
 const [start,setStart]=useState('')
 const [end,setEnd]=useState('')
 const [filters,setFilters]=useState(false)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const load=useCallback(async()=>{
  setLoading(true);setError('')
  try{
   const params=new URLSearchParams({limit:'25',offset:String((page-1)*25)})
   if(entity)params.set('entity',entity);if(query)params.set('userId',query)
   if(start)params.set('startDate',start);if(end)params.set('endDate',end)
   const resp=await apiGet<{data:{logs:AuditLog[];pagination:{total:number}}}>(`/v1/admin/audit?${params}`)
   setRows(resp.data.logs||[]);setTotal(resp.data.pagination?.total||0)
  }catch(e:any){setError(e.message||'Falha ao carregar o histórico de auditoria.')}finally{setLoading(false)}
 },[page,entity,query,start,end])
 useEffect(()=>{void load()},[load])
 return <div className="mx-auto max-w-[1400px] space-y-5">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Histórico administrativo</h2><p className="admin-note mt-1">Veja quem alterou dados, quando aconteceu e por qual motivo.</p></div><div className="flex gap-2"><button className="admin-btn" aria-expanded={filters} onClick={()=>setFilters(v=>!v)}><Filter size={15}/>Filtros</button><button className="admin-btn" onClick={()=>void load()}><RefreshCw size={15} className={loading?'animate-spin':''}/>Atualizar</button></div></div>
  {filters&&<section className="admin-surface"><h3 className="text-sm font-bold">Filtrar registros</h3><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><label><span className="admin-label">Área afetada</span><select className="admin-select" value={entity} onChange={e=>{setEntity(e.target.value);setPage(1)}}><option value="">Todas as áreas</option><option value="BALANCE">Saldos e carteiras</option><option value="PAYMENT">Pagamentos</option><option value="WITHDRAW">Saques</option><option value="USER">Contas</option><option value="CONFIG">Configurações</option><option value="PLAN">Planos</option><option value="SYSTEM">Sistema</option></select></label><label><span className="admin-label">ID do responsável</span><div className="flex gap-2"><input className="admin-input" placeholder="Identificador do administrador" value={user} onChange={e=>setUser(e.target.value)}/><button className="admin-btn admin-btn-primary" type="button" onClick={()=>{setPage(1);setQuery(user.trim())}} aria-label="Pesquisar responsável"><Search size={15}/></button></div></label><label><span className="admin-label">Data inicial</span><input className="admin-input" type="date" value={start} onChange={e=>{setStart(e.target.value);setPage(1)}}/></label><label><span className="admin-label">Data final</span><input className="admin-input" type="date" value={end} onChange={e=>{setEnd(e.target.value);setPage(1)}}/></label></div><button className="admin-btn mt-3" onClick={()=>{setEntity('');setStart('');setEnd('');setUser('');setQuery('');setPage(1)}}>Limpar filtros</button></section>}
  <section className="admin-surface"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><div className="rounded-lg bg-[#3e3e3e] p-2 text-[#d2d2d2]"><ClipboardList size={19}/></div><h3 className="font-bold">Registro de atividades</h3></div><span className="admin-note">{total} registros encontrados</span></div>
   {error&&<p role="alert" className="mt-4 rounded-xl border border-red-500/30 p-3 text-sm text-red-200">{error}</p>}
   <div className="mt-5 space-y-2">{loading&&<p role="status" className="admin-note py-6 text-center">Carregando registros...</p>}{!loading&&rows.length===0&&<p className="admin-note py-6 text-center">Nenhuma atividade encontrada para esse filtro.</p>}
    {rows.map(log=>{const action=log.metadata?.action||log.action;const label=niceAction[action]||niceAction[log.action]||action.replace(/_/g,' ').toLowerCase();const amount=typeof log.metadata?.amount==='number'?(Math.abs(log.metadata.amount)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):null
     return <article key={log.id} className="rounded-xl border border-[#424242] bg-[#191919] px-4 py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-3"><div className="rounded-xl bg-[#3a3a3a] p-2.5 text-[#cbcbcb]"><ShieldCheck size={17}/></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="text-sm font-bold">{label}</h4><span className="rounded-md bg-[#3e3e3e] px-2 py-0.5 text-[10px] font-semibold text-[#e3e3e3]">{niceEntity[log.entity]||log.entity}</span></div><p className="admin-note mt-1 break-words">{log.description||'Operação registrada no sistema'}</p>{amount&&<p className="mt-2 text-xs font-semibold text-[#eeeeee]">Valor da operação: {amount}</p>}</div></div><time className="flex shrink-0 items-center gap-1 text-[11px] text-[#c7c7c7]"><Clock3 size={13}/>{date(log.createdAt)}</time></div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-[#434343] pt-3 text-[11px] text-[#b4b4b4]"><span>Responsável: <strong className="text-[#eeeeee]">{log.userEmail||log.userId||'Sistema'}</strong></span><span className="break-all">Registro: {log.entityId}</span>{log.metadata?.provider&&<span>Provedora: {log.metadata.provider}</span>}{log.metadata?.reason&&<span className="basis-full">Justificativa: {log.metadata.reason}</span>}</div></article>})}
   </div>
   <div className="mt-5 flex items-center justify-between border-t border-[#424242] pt-4"><button className="admin-btn" disabled={page===1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Anterior</button><span className="admin-note">Página {page} de {Math.max(1,Math.ceil(total/25))}</span><button className="admin-btn" disabled={page*25>=total} onClick={()=>setPage(p=>p+1)}>Próxima</button></div>
  </section>
 </div>
}
