'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiGet, apiPost } from '@/lib/api'
import { AlertCircle, ArrowDownRight, ArrowUpRight, CheckCircle2, ClipboardList, Eye, LockKeyhole, RefreshCw, Search, ShieldCheck, Wallet, X } from 'lucide-react'

type Account = {id:string;name:string;email:string;balance:number;saldo_split:number;providerBalances?:{nakenpay:number;misticpay:number};balanceFrozen?:boolean;splitBalanceFrozen?:boolean;blocked?:boolean;status?:string;createdAt?:string}
type Movement = {id:string;type:string;value:number;fee?:number;status:string;description?:string;createdAt:string}
const money=(cents:number|undefined)=>((Number(cents)||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const date=(value?:string)=>value?new Date(value).toLocaleString('pt-BR'):'—'
function centsFromInput(value:string):number|null {const normalized=value.trim().replace(/\s/g,'').replace(',','.');if(!/^(?:\d{1,9})(?:\.\d{1,2})?$/.test(normalized))return null;const [a,b='']=normalized.split('.');const result=Number(a)*100+Number(b.padEnd(2,'0'));return Number.isSafeInteger(result)&&result>0&&result<=100000000?result:null}

export function CarteirasSection(){
 const [users,setUsers]=useState<Account[]>([])
 const [total,setTotal]=useState(0)
 const [page,setPage]=useState(1)
 const [input,setInput]=useState('')
 const [search,setSearch]=useState('')
 const [selected,setSelected]=useState<Account|null>(null)
 const [history,setHistory]=useState<Movement[]>([])
 const [loading,setLoading]=useState(false)
 const [working,setWorking]=useState(false)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 const [mode,setMode]=useState<'adjust'|'freeze'|'origin'>('adjust')
 const [direction,setDirection]=useState<'credit'|'debit'>('credit')
 const [field,setField]=useState<'balance'|'saldo_split'>('balance')
 const [amount,setAmount]=useState('')
 const [reason,setReason]=useState('')
 const [confirmation,setConfirmation]=useState('')
 const [provider,setProvider]=useState<'nakenpay'|'misticpay'>('nakenpay')
 const amountCents=centsFromInput(amount)
 const selectedId=selected?.id
 const loadUsers=useCallback(async()=>{
   setLoading(true);try{const q=new URLSearchParams({limit:'15',offset:String((page-1)*15)});if(search)q.set('search',search)
    const resp=await apiGet<{data:{users:Account[];pagination:{total:number}}}>(`/v1/admin/users?${q}`)
    setUsers(resp.data.users||[]);setTotal(resp.data.pagination.total||0)
   }catch(e:any){setError(e?.message||'Falha ao carregar contas')}finally{setLoading(false)}
 },[page,search])
 const refreshSelected=useCallback(async(id:string)=>{
   const [result,tx]=await Promise.all([
    apiGet<{data:{user:Account}}>(`/v1/admin/users/${encodeURIComponent(id)}`),
    apiGet<{data:{transactions:Movement[]}}>(`/v1/admin/users/${encodeURIComponent(id)}/transactions?type=all&limit=30&offset=0`)
   ]);
   setSelected(result.data.user);setHistory(tx.data.transactions||[])
 },[])
 useEffect(()=>{void loadUsers()},[loadUsers])
 async function pick(user:Account){setError('');setSuccess('');setSelected(user);setMode('adjust');setConfirmation('');try{await refreshSelected(user.id)}catch(e:any){setError(e.message||'Não foi possível consultar esta conta')}}
 const resetForm=()=>{setAmount('');setReason('');setConfirmation('')}
 async function execute(action:'adjust'|'freeze'|'origin', freezeField?:'balanceFrozen'|'splitBalanceFrozen', frozen?:boolean){
  if(!selected)return
  const isDebit=direction==='debit'
  if(!reason.trim()||reason.trim().length<(action==='origin'?10:5)){setError('Informe um motivo claro e verificável.');return}
  if((action==='adjust'||action==='origin')&&(!amountCents||confirmation!=='CONFIRMAR')){setError('Informe valor válido em reais e digite CONFIRMAR.');return}
  if(action==='freeze'&&confirmation!=='CONFIRMAR'){setError('Digite CONFIRMAR para autorizar o bloqueio ou desbloqueio.');return}
  const actionText=action==='adjust'?`${isDebit?'Retirar':'Adicionar'} ${money(amountCents||0)} de ${field==='balance'?'saldo principal':'saldo split'}`:action==='origin'?`Conciliar ${money(amountCents||0)} da ${provider}`:`${frozen?'Congelar':'Descongelar'} ${freezeField==='balanceFrozen'?'saldo principal':'saldo split'}`
  if(!window.confirm(`${actionText} para ${selected.name} (${selected.email})?\n\nMotivo: ${reason.trim()}`))return
  setWorking(true);setError('');setSuccess('')
  try {
   let endpoint:string;let payload:object
   if(action==='adjust'){
    endpoint=`/v1/admin/operations/users/${encodeURIComponent(selected.id)}/adjust-balance`
    payload={field,amount:amountCents!*(isDebit?-1:1),reason:reason.trim(),confirmation:'CONFIRMAR'}
   }else if(action==='origin'){
    endpoint=`/v1/admin/operations/users/${encodeURIComponent(selected.id)}/assign-provider-balance`
    payload={provider,amount:amountCents!,reason:reason.trim(),confirmation:'CONFIRMAR'}
   }else{
    endpoint=`/v1/admin/operations/users/${encodeURIComponent(selected.id)}/freeze`
    payload={field:freezeField,frozen,reason:reason.trim()}
   }
   await apiPost(endpoint,payload)
   setSuccess(`${actionText} — ação registrada.`);resetForm();await Promise.all([refreshSelected(selected.id),loadUsers()])
  }catch(e:any){setError(e?.message||'Não foi possível confirmar a operação. Consulte a auditoria antes de repetir.')}
  finally{setWorking(false)}
 }
 const attributed=(selected?.providerBalances?.nakenpay||0)+(selected?.providerBalances?.misticpay||0)
 const unattributed=Math.max(0,(selected?.balance||0)-attributed)
 return <div className="space-y-5">
  <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
   <section className="admin-surface h-fit"><div className="flex items-center justify-between"><h3 className="text-base font-bold">Encontrar cliente</h3><button className="admin-btn !min-h-9 !px-2" title="Atualizar usuários" aria-label="Atualizar usuários" onClick={()=>void loadUsers()}><RefreshCw size={15}/></button></div>
    <p className="admin-note mt-2">Pesquise pelo nome, e-mail ou identificador da conta.</p>
    <form className="mt-4 flex gap-2" onSubmit={e=>{e.preventDefault();setPage(1);setSearch(input.trim())}}><input className="admin-input min-w-0 flex-1" aria-label="Buscar cliente" placeholder="Nome, e-mail ou ID" value={input} onChange={e=>setInput(e.target.value)}/><button className="admin-btn admin-btn-primary" type="submit" aria-label="Pesquisar"><Search size={17}/></button></form>
    <div className="mt-4 space-y-2">{loading&&<p className="admin-note">Carregando contas...</p>}{!loading&&users.length===0&&<p className="admin-note">Nenhuma conta encontrada.</p>}{users.map(u=><button type="button" key={u.id} onClick={()=>void pick(u)} className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-3 text-left transition-colors ${selectedId===u.id?'border-[#3f9fce] bg-[#1a3646]':'border-[#2a3844] bg-[#121f28] hover:border-[#4a6576]'}`}><div className="min-w-0"><p className="truncate text-sm font-bold">{u.name}</p><p className="truncate text-[11px] text-[#94a9b8]">{u.email}</p><p className="mt-1 text-[11px] font-semibold text-[#8bdbff]">{money(u.balance)}</p></div><Eye size={17} className="shrink-0 text-[#94b6c9]"/></button>)}</div>
    <div className="mt-4 flex items-center justify-between border-t border-[#2b3944] pt-4 text-xs text-[#a2b8c8]"><span>{total} contas</span><div className="flex items-center gap-2"><button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="admin-btn !min-h-8 !px-2">Anterior</button><span>{page}</span><button disabled={page*15>=total} onClick={()=>setPage(p=>p+1)} className="admin-btn !min-h-8 !px-2">Próximo</button></div></div>
   </section>
   {!selected?<div className="admin-surface flex min-h-[390px] flex-col items-center justify-center gap-4 text-center"><div className="rounded-2xl border border-[#31566c] bg-[#172e3c] p-5 text-[#76cdf7]"><Wallet size={31}/></div><div><h3 className="text-lg font-bold">Selecione uma carteira</h3><p className="admin-note mt-2 max-w-sm">Os saldos, provedora de origem, funções de ajuste e histórico de movimentação aparecerão aqui.</p></div></div>:
   <div className="min-w-0 space-y-5">
     <div className="admin-surface"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="admin-eyebrow">CONTA SELECIONADA</p><h3 className="mt-1 text-xl font-bold">{selected.name}</h3><p className="admin-note break-all">{selected.email} · ID: {selected.id}</p></div><span className="admin-status" data-tone={selected.blocked||selected.balanceFrozen?'warning':undefined}>{selected.blocked?'Conta bloqueada':selected.balanceFrozen?'Saldo congelado':'Conta ativa'}</span></div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{[['Saldo principal',selected.balance],['Saldo split',selected.saldo_split],['NakenPay',selected.providerBalances?.nakenpay],['MisticPay',selected.providerBalances?.misticpay]].map(([label,value])=><div key={String(label)} className="rounded-xl border border-[#2a3844] bg-[#0e171e] p-3"><p className="text-[11px] text-[#a5bac9]">{label}</p><p className="mt-2 break-words text-lg font-bold tabular-nums">{money(Number(value||0))}</p></div>)}</div>
      <p className="admin-note mt-3">Saldo sem provedora atribuída: <strong className="text-[#ffd399]">{money(unattributed)}</strong>. Esse valor não pode ser sacado por Pix até a origem ser conciliada.</p>
     </div>
     <section className="admin-surface"><div className="mb-4"><h3 className="text-lg font-bold">Ações da carteira</h3><p className="admin-note mt-1">Operações administrativas com motivo obrigatório e confirmação explícita.</p></div>
      <div className="mb-5 flex flex-wrap gap-2"><button type="button" aria-pressed={mode==='adjust'} className="admin-tab" onClick={()=>{setMode('adjust');resetForm()}}>Adicionar / remover saldo</button><button type="button" aria-pressed={mode==='freeze'} className="admin-tab" onClick={()=>{setMode('freeze');resetForm()}}>Bloquear saldo</button><button type="button" aria-pressed={mode==='origin'} className="admin-tab" onClick={()=>{setMode('origin');resetForm()}}>Conciliar origem</button></div>
      {mode==='adjust'&&<div className="space-y-4"><div className="grid gap-3 sm:grid-cols-2"><div><span className="admin-label">Tipo de operação</span><div className="grid grid-cols-2 gap-2"><button type="button" onClick={()=>setDirection('credit')} aria-pressed={direction==='credit'} className="admin-tab flex items-center justify-center gap-1"><ArrowDownRight size={16}/> Adicionar</button><button type="button" onClick={()=>setDirection('debit')} aria-pressed={direction==='debit'} className="admin-tab flex items-center justify-center gap-1"><ArrowUpRight size={16}/> Remover</button></div></div><label><span className="admin-label">Tipo de saldo</span><select className="admin-select" value={field} onChange={e=>setField(e.target.value as typeof field)}><option value="balance">Saldo principal</option><option value="saldo_split">Saldo split</option></select></label></div>
       <label className="block"><span className="admin-label">Valor em reais (R$)</span><input inputMode="decimal" className="admin-input" placeholder="Ex.: 6,00" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
       <p className="admin-note">{direction==='credit'?'O crédito manual no saldo principal fica sem origem de provedora até uma conciliação documental.':'A remoção respeita o saldo disponível e não permite que o total fique negativo.'}</p></div>}
      {mode==='origin'&&<div className="space-y-4"><p className="admin-note">Use somente após conferir o comprovante real de entrada. Não adiciona dinheiro: identifica a origem de saldo já existente.</p><div className="grid gap-3 sm:grid-cols-2"><label><span className="admin-label">Provedora comprovada</span><select className="admin-select" value={provider} onChange={e=>setProvider(e.target.value as typeof provider)}><option value="nakenpay">NakenPay</option><option value="misticpay">MisticPay</option></select></label><label><span className="admin-label">Valor a atribuir (R$)</span><input inputMode="decimal" className="admin-input" placeholder="Ex.: 6,00" value={amount} onChange={e=>setAmount(e.target.value)}/></label></div><p className="admin-note">Disponível sem origem: <strong>{money(unattributed)}</strong></p></div>}
      {mode==='freeze'&&<div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-[#344653] p-4"><LockKeyhole size={19} className="text-[#89cbea]"/><h4 className="mt-2 font-bold">Saldo principal</h4><p className="admin-note my-2">{selected.balanceFrozen?'Congelado':'Disponível'} para operações.</p><button className="admin-btn w-full" disabled={working} onClick={()=>void execute('freeze','balanceFrozen',!selected.balanceFrozen)}>{selected.balanceFrozen?'Descongelar principal':'Congelar principal'}</button></div><div className="rounded-xl border border-[#344653] p-4"><ShieldCheck size={19} className="text-[#89cbea]"/><h4 className="mt-2 font-bold">Saldo split</h4><p className="admin-note my-2">{selected.splitBalanceFrozen?'Congelado':'Disponível'} para operações.</p><button className="admin-btn w-full" disabled={working} onClick={()=>void execute('freeze','splitBalanceFrozen',!selected.splitBalanceFrozen)}>{selected.splitBalanceFrozen?'Descongelar split':'Congelar split'}</button></div></div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="sm:col-span-2"><span className="admin-label">{mode==='origin'?'Comprovante / referência / motivo':'Motivo obrigatório para auditoria'}</span><textarea rows={2} className="admin-textarea" placeholder="Explique o motivo e informe o documento ou ID correspondente" value={reason} maxLength={2000} onChange={e=>setReason(e.target.value)}/></label><label><span className="admin-label">Confirmação da ação</span><input className="admin-input" autoComplete="off" placeholder="Digite CONFIRMAR" value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label>{mode!=='freeze'&&<button type="button" disabled={working||!amountCents||reason.trim().length<(mode==='origin'?10:5)||confirmation!=='CONFIRMAR'||(mode==='origin'&&amountCents>unattributed)} className={`admin-btn self-end ${mode==='adjust'&&direction==='debit'?'admin-btn-danger':'admin-btn-primary'}`} onClick={()=>void execute(mode)}>{working?'Processando...':mode==='origin'?'Conciliar origem':direction==='credit'?'Confirmar adição':'Confirmar remoção'}</button>}</div>
      {error&&<p role="alert" className="mt-4 flex gap-2 rounded-xl border border-red-500/35 bg-red-950/30 p-3 text-sm text-red-200"><AlertCircle size={17} className="shrink-0"/>{error}</p>}{success&&<p role="status" className="mt-4 flex gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3 text-sm text-emerald-200"><CheckCircle2 size={17} className="shrink-0"/>{success}</p>}
     </section>
     <section className="admin-surface"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="flex items-center gap-2 text-lg font-bold"><ClipboardList size={19}/> Movimentações da conta</h3><p className="admin-note mt-1">Histórico de depósitos, saques e ajustes administrativos.</p></div><button className="admin-btn" onClick={()=>void refreshSelected(selected.id)}><RefreshCw size={14}/>Atualizar</button></div><div className="mt-4 overflow-x-auto"><table><thead><tr><th>Quando</th><th>Tipo</th><th>Valor</th><th>Situação</th><th>Motivo</th></tr></thead><tbody>{history.map((item,i)=><tr key={`${item.id}-${i}`}><td>{date(item.createdAt)}</td><td>{item.type==='payment'?'Recebimento':item.type==='withdraw'?'Saque':'Ajuste manual'}</td><td className="whitespace-nowrap font-bold">{money(item.value)}</td><td>{item.status}</td><td>{item.description||'—'}</td></tr>)}</tbody></table>{!history.length&&<p className="admin-note py-5 text-center">Nenhuma movimentação encontrada.</p>}</div></section>
   </div>}
  </div>
  {error&&!selected&&<p role="alert" className="rounded-xl border border-red-500/30 p-3 text-red-200">{error}</p>}
 </div>
}
