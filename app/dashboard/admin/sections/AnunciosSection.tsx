'use client'
import { FormEvent, useEffect, useState } from 'react'
import { apiGet, apiPost, apiRequest } from '@/lib/api'
import Counter from '@/components/react-bits/Counter'
import type { ComponentType } from 'react'
const AnimatedCounter = Counter as ComponentType<any>

type Notice = { id: string; title: string; message: string; type: 'notice' | 'maintenance'; active: boolean; createdAt?: string; scheduledAt?: string | null; expiresAt?: string | null }
export function AnunciosSection() {
  const [rows, setRows] = useState<Notice[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [type, setType] = useState<'notice' | 'maintenance'>('notice')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [now, setNow] = useState(Date.now())
  useEffect(() => { if (!scheduledAt) return; const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer) }, [scheduledAt])
  const load = async () => { setLoading(true); try { const r = await apiGet<{data: Notice[]}>('/v1/admin/announcements'); setRows(r.data || []) } catch (e) { setFeedback(e instanceof Error ? e.message : 'Falha ao carregar avisos.') } finally { setLoading(false) } }
  useEffect(() => { void load() }, [])
  const publish = async (e: FormEvent) => { e.preventDefault(); setSaving(true); setFeedback(''); try { await apiPost('/v1/admin/announcements', { title, message, type, scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null, expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null }); setTitle(''); setMessage(''); setExpiresAt(''); setScheduledAt(''); setFeedback('Aviso publicado no sino. Manutenções aparecem também na faixa discreta do painel.'); await load() } catch (err) { setFeedback(err instanceof Error ? err.message : 'Falha ao publicar.') } finally { setSaving(false) } }
  const toggle = async (row: Notice) => { try { await apiRequest(`/v1/admin/announcements/${row.id}`, { method: 'PATCH', body: JSON.stringify({ active: !row.active }) }); await load() } catch (err) { setFeedback(err instanceof Error ? err.message : 'Falha ao atualizar aviso.') } }
  return <div className="mx-auto max-w-4xl space-y-6">
    <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Comunicação global</p><h2 className="mt-1 text-2xl font-bold">Anúncios da dashboard</h2><p className="mt-1 text-sm text-muted-foreground">Avisos aparecem no sino. Apenas manutenções agendadas aparecem em uma faixa discreta acima do conteúdo.</p></div>
    {feedback && <p role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">{feedback}</p>}
    <form onSubmit={publish} className="space-y-4 rounded-2xl border border-foreground/10 p-5">
      <label className="block space-y-2 text-sm"><span className="font-medium">Título</span><input value={title} onChange={e=>setTitle(e.target.value)} required minLength={3} maxLength={120} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" placeholder="Ex.: Manutenção programada" /></label>
      <label className="block space-y-2 text-sm"><span className="font-medium">Mensagem</span><textarea value={message} onChange={e=>setMessage(e.target.value)} required minLength={3} maxLength={1200} rows={4} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" placeholder="Escreva o aviso que será mostrado a todos os usuários..." /></label>
      <label className="block space-y-2 text-sm"><span className="font-medium">Tipo</span><select value={type} onChange={e=>setType(e.target.value as 'notice'|'maintenance')} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3"><option value="notice">Aviso no sino</option><option value="maintenance">Manutenção com contagem regressiva</option></select></label>
      {type === 'maintenance' && <label className="block space-y-2 text-sm"><span className="font-medium">Data e hora da atualização</span><input type="datetime-local" required value={scheduledAt} onChange={e=>setScheduledAt(e.target.value)} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" /></label>}
      {type === 'maintenance' && scheduledAt && <div className="rounded-xl border border-foreground/10 bg-foreground/5 p-4"><span className="block text-xs text-muted-foreground">Horas até a atualização</span><AnimatedCounter value={Math.max(0, Math.ceil((new Date(scheduledAt).getTime()-now)/3600000))} fontSize={40} fontWeight="600" duration={0.7}/></div>}
      <label className="block space-y-2 text-sm"><span className="font-medium">Expiração (opcional)</span><input type="datetime-local" value={expiresAt} onChange={e=>setExpiresAt(e.target.value)} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" /></label>
      <button disabled={saving} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? 'Publicando...' : 'Publicar anúncio global'}</button>
    </form>
    <div className="space-y-3"><h3 className="font-semibold">Histórico de anúncios</h3>{loading ? <p className="text-sm text-muted-foreground">Carregando...</p> : rows.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum anúncio publicado.</p> : rows.map(row=><article key={row.id} className="flex flex-col gap-3 rounded-2xl border border-foreground/10 p-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold">{row.title}</h4><span className={`rounded-full px-2 py-1 text-xs ${row.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-foreground/10 text-muted-foreground'}`}>{row.active ? 'Ativo' : 'Inativo'}</span><span className="text-xs text-muted-foreground">{row.type === 'maintenance' ? 'Manutenção' : 'Sino'}</span></div><p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{row.message}</p><p className="mt-2 text-xs text-muted-foreground">{row.createdAt ? new Date(row.createdAt).toLocaleString('pt-BR') : ''}</p></div><button onClick={()=>void toggle(row)} className="shrink-0 rounded-lg border border-foreground/15 px-3 py-2 text-sm hover:bg-foreground/5">{row.active ? 'Desativar' : 'Reativar'}</button></article>)}</div>
  </div>
}
