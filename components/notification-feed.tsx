'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, CheckCircle2, CircleAlert, Inbox, Wallet, X, Megaphone, Trash2 } from 'lucide-react'
import { listTransactions, type Transaction } from '@/lib/wallet'
import { apiGet } from '@/lib/api'
import { useAuthContext } from '@/components/providers/auth-provider'
import SwipeRow from '@/components/react-bits/SwipeRow'
import type { ComponentType } from 'react'
const AnimatedSwipeRow = SwipeRow as ComponentType<any>
import './notification-feed.css'

type Filter = 'all'|'unread'
type Notice = { id: string; title: string; message: string; type: string; createdAt: string }
type FeedItem = { id: string; title: string; detail: string; date: string; kind: 'paid'|'pending'|'error'|'notice' }
type SavedState = { read: string[]; deleted: string[] }

export function NotificationFeed(){
  const {user}=useAuthContext()
  const key=`nsp_activity_${user?._id||'account'}`
  const [open,setOpen]=useState(false)
  const [filter,setFilter]=useState<Filter>('all')
  const [items,setItems]=useState<FeedItem[]>([])
  const [read,setRead]=useState<string[]>([])
  const [deleted,setDeleted]=useState<string[]>([])
  const [error,setError]=useState(false)
  const root=useRef<HTMLDivElement>(null)

  useEffect(()=>{try{const state=JSON.parse(localStorage.getItem(key)||'{}') as Partial<SavedState>;setRead(Array.isArray(state.read)?state.read:[]);setDeleted(Array.isArray(state.deleted)?state.deleted:[])}catch{setRead([]);setDeleted([])}},[key])
  useEffect(()=>{
    let mounted=true
    const load=async()=>{
      const [tx,notices]=await Promise.allSettled([listTransactions({page:1,limit:20}),apiGet<{data:Notice[]}>('/v1/announcements')])
      if(!mounted)return
      const transactions=tx.status==='fulfilled'?tx.value.data?.transactions||[]:[]
      const announcements=notices.status==='fulfilled'?notices.value.data||[]:[]
      setError(tx.status==='rejected'&&notices.status==='rejected')
      setItems([...transactions.map((t:Transaction)=>({id:`tx:${t.id}`,title:t.status?.toLowerCase().match(/paid|complete|aprov|confirm|sucesso/)?'Pagamento confirmado':t.transactionType==='payment'?'Cobrança Pix criada':t.type==='income'?'Valor recebido':'Movimentação da conta',detail:`${new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(t.amount/100)} · ${t.description||t.status}`,date:t.date,kind:(t.status?.toLowerCase().match(/fail|erro|cancel/)?'error':t.status?.toLowerCase().match(/paid|complete|aprov|confirm|sucesso/)?'paid':'pending') as FeedItem['kind']})),...announcements.map(n=>({id:`notice:${n.id}`,title:n.title,detail:n.message,date:n.createdAt,kind:'notice' as const}))].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()))
    }
    void load();const interval=setInterval(()=>void load(),60000)
    return()=>{mounted=false;clearInterval(interval)}
  },[user?._id])
  useEffect(()=>{if(!open)return;function outside(e:MouseEvent){if(!root.current?.contains(e.target as Node))setOpen(false)}function escape(e:KeyboardEvent){if(e.key==='Escape')setOpen(false)}document.addEventListener('mousedown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('mousedown',outside);document.removeEventListener('keydown',escape)}},[open])

  function persist(nextRead:string[],nextDeleted:string[]){setRead(nextRead);setDeleted(nextDeleted);try{localStorage.setItem(key,JSON.stringify({read:nextRead.slice(-150),deleted:nextDeleted.slice(-300)}))}catch{}}
  function markRead(id:string){persist([...new Set([...read,id])],deleted)}
  function deleteItem(id:string){persist(read,[...new Set([...deleted,id])])}
  const visible=items.filter(x=>!deleted.includes(x.id)&&(filter==='all'||!read.includes(x.id)))
  const unread=items.filter(x=>!read.includes(x.id)&&!deleted.includes(x.id)).length

  return <div className="ns-feed-root" ref={root}>
    <button type="button" className="dash-button dash-tool" aria-label={`Notificações${unread?`, ${unread} não lidas`:''}`} aria-expanded={open} aria-haspopup="dialog" onClick={()=>setOpen(!open)}><Bell size={16}/>{unread>0&&<span className="dashboard-unseen"/>}</button>
    {open&&<div className="ns-feed" role="dialog" aria-label="Notificações">
      <div className="ns-feed-header"><div><strong>Atividade</strong><span>Pagamentos e avisos da plataforma</span></div><button onClick={()=>setOpen(false)} aria-label="Fechar notificações"><X size={17}/></button></div>
      <div className="ns-feed-tabs" role="tablist" aria-label="Filtro de notificações">{([['all','Todas'],['unread','Não lidas']] as const).map(([value,label])=><button type="button" role="tab" aria-selected={filter===value} className={filter===value?'selected':''} key={value} onClick={()=>setFilter(value)}>{label}</button>)}</div>
      <div className="ns-feed-list">{error?<div className="ns-feed-empty"><CircleAlert size={26}/><p>Não foi possível carregar as atualizações.</p></div>:visible.length===0?<div className="ns-feed-empty"><Inbox size={28}/><p>{filter==='unread'?'Tudo em dia por aqui.':'Suas movimentações aparecerão aqui.'}</p></div>:visible.map(item=><AnimatedSwipeRow key={item.id} label={item.title} height={106} radius={12} actionWidth={88} actionColor="#292d30" drawerColor="#292d30" rowColor="#141719" textColor="#f5f5f5" fullSwipe={false} actions={[{id:'delete',label:'Excluir',icon:<Trash2 size={18}/>},{id:'read',label:'Lida',icon:<CheckCircle2 size={18}/>}]} onAction={(action:{id:string})=>action.id==='delete'?deleteItem(item.id):markRead(item.id)}><div className="ns-feed-item"><div className="ns-feed-icon">{item.kind==='notice'?<Megaphone size={19}/>:item.kind==='error'?<CircleAlert size={19}/>:item.kind==='paid'?<CheckCircle2 size={19}/>:<Wallet size={19}/>}</div><div className="ns-feed-body"><div className="ns-feed-title"><strong>{item.title}</strong>{!read.includes(item.id)&&<i aria-label="Não lida"/>}</div><p>{item.detail}</p><time>{new Date(item.date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</time></div><button type="button" className="ns-feed-delete" aria-label={`Excluir ${item.title}`} title="Excluir notificação" onClick={()=>deleteItem(item.id)}><Trash2 size={15}/></button></div></AnimatedSwipeRow>)}</div>
      <div className="ns-feed-footer"><button onClick={()=>persist([...new Set([...read,...items.map(x=>x.id)])],deleted)} disabled={!unread}>Marcar todas como lidas</button><Link href="/dashboard/transactions" onClick={()=>setOpen(false)}>Ver extrato</Link></div>
    </div>}
  </div>
}
