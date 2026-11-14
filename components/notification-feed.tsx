'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, CheckCircle2, CircleAlert, Inbox, Wallet, X } from 'lucide-react'
import { listTransactions, type Transaction } from '@/lib/wallet'
import { useAuthContext } from '@/components/providers/auth-provider'
import './notification-feed.css'

type Filter = 'all'|'unread'|'archived'
export function NotificationFeed(){
  const {user}=useAuthContext();const key=`nsp_activity_${user?._id||'account'}`
  const [open,setOpen]=useState(false),[filter,setFilter]=useState<Filter>('all'),[items,setItems]=useState<Transaction[]>([]),[read,setRead]=useState<string[]>([]),[archived,setArchived]=useState<string[]>([]),[error,setError]=useState(false)
  const root=useRef<HTMLDivElement>(null)
  useEffect(()=>{try{const state=JSON.parse(localStorage.getItem(key)||'{}');setRead(Array.isArray(state.read)?state.read:[]);setArchived(Array.isArray(state.archived)?state.archived:[])}catch{setRead([]);setArchived([])}},[key])
  useEffect(()=>{if(!open)return;let mounted=true;listTransactions({page:1,limit:20}).then(r=>{if(mounted){setItems(r.data?.transactions||[]);setError(false)}}).catch(()=>{if(mounted)setError(true)});return()=>{mounted=false}},[open])
  useEffect(()=>{if(!open)return;function outside(e:MouseEvent){if(!root.current?.contains(e.target as Node))setOpen(false)}function escape(e:KeyboardEvent){if(e.key==='Escape')setOpen(false)}document.addEventListener('mousedown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('mousedown',outside);document.removeEventListener('keydown',escape)}},[open])
  function persist(nextRead:string[],nextArchived:string[]){setRead(nextRead);setArchived(nextArchived);try{localStorage.setItem(key,JSON.stringify({read:nextRead.slice(-150),archived:nextArchived.slice(-150)}))}catch{}}
  const visible=items.filter(x=>filter==='archived'?archived.includes(x.id):filter==='unread'?!archived.includes(x.id)&&!read.includes(x.id):!archived.includes(x.id))
  const unread=items.filter(x=>!read.includes(x.id)&&!archived.includes(x.id)).length
  return <div className="ns-feed-root" ref={root}><button type="button" className="dash-button dash-tool" aria-label="Notificações" aria-expanded={open} aria-haspopup="dialog" onClick={()=>setOpen(!open)}><Bell size={16}/>{unread>0&&<span className="dashboard-unseen"/>}</button>
    {open&&<div className="ns-feed" role="dialog" aria-label="Notificações"><div className="ns-feed-header"><div><strong>Atividade</strong><span>Atualizações das suas transações</span></div><button onClick={()=>setOpen(false)} aria-label="Fechar notificações"><X size={17}/></button></div><div className="ns-feed-tabs" role="tablist" aria-label="Filtro de notificações">{([['all','Todas'],['unread','Não lidas'],['archived','Arquivadas']] as const).map(([value,label])=><button type="button" role="tab" aria-selected={filter===value} className={filter===value?'selected':''} key={value} onClick={()=>setFilter(value)}>{label}</button>)}</div>
    <div className="ns-feed-list">{error?<div className="ns-feed-empty"><CircleAlert size={26}/><p>Não foi possível carregar as movimentações.</p><button onClick={()=>{setOpen(false);setTimeout(()=>setOpen(true),0)}}>Tentar novamente</button></div>:visible.length===0?<div className="ns-feed-empty"><Inbox size={28}/><p>{filter==='unread'?'Tudo em dia por aqui.':filter==='archived'?'Nenhuma atividade arquivada.':'Suas movimentações aparecerão aqui.'}</p></div>:visible.map(item=><div className="ns-feed-item" key={item.id}><div className="ns-feed-icon">{item.status?.toLowerCase().includes('fail')?<CircleAlert size={19}/>:item.type==='income'?<CheckCircle2 size={19}/>:<Wallet size={19}/>}</div><div className="ns-feed-body"><div className="ns-feed-title"><strong>{item.description|| (item.type==='income'?'Pagamento recebido':'Movimentação')}</strong>{!read.includes(item.id)&&<i aria-label="Não lida"/>}</div><p>{new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(item.amount)} · {item.status}</p><time>{new Date(item.date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</time><div className="ns-feed-actions">{!read.includes(item.id)&&<button onClick={()=>persist([...read,item.id],archived)}>Marcar como lida</button>}<button onClick={()=>persist(read,archived.includes(item.id)?archived.filter(id=>id!==item.id):[...archived,item.id])}>{archived.includes(item.id)?'Restaurar':'Arquivar'}</button></div></div></div>)}</div>
    <div className="ns-feed-footer"><button onClick={()=>persist([...new Set([...read,...items.map(x=>x.id)])],archived)} disabled={!unread}>Marcar todas como lidas</button><Link href="/dashboard/transactions" onClick={()=>setOpen(false)}>Ver extrato</Link></div></div>}</div>
}
