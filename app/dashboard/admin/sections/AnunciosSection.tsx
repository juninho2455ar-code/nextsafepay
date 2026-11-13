'use client'
import { FormEvent, useEffect, useState } from 'react'
import { apiGet, apiPost, apiRequest } from '@/lib/api'

type Notice = { id: string; title: string; message: string; active: boolean; createdAt?: string; expiresAt?: string | null }
export function AnunciosSection() {
  const [rows, setRows] = useState<Notice[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const load = async () => { setLoading(true); try { const r = await apiGet<{data: Notice[]}>('/v1/admin/operations/announcements'); setRows(r.data || []) } catch (e) { setFeedback(e instanceof Error ? e.message : 'Falha ao carregar avisos.') } finally { setLoading(false) } }
  useEffect(() => { void load() }, [])
  const publish = async (e: FormEvent) => { e.preventDefault(); setSaving(true); setFeedback(''); try { await apiPost('/v1/admin/operations/announcements', { title, message, expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null }); setTitle(''); setMessage(''); setExpiresAt(''); setFeedback('Aviso publicado para a dashboard inteira.'); await load() } catch (err) { setFeedback(err instanceof Error ? err.message : 'Falha ao publicar.') } finally { setSaving(false) } }
  const toggle = async (row: Notice) => { try { await apiRequest(`/v1/admin/operations/announcements/${row.id}`, { method: 'PATCH', body: JSON.stringify({ active: !row.active }) }); await load() } catch (err) { setFeedback(err instanceof Error ? err.message : 'Falha ao atualizar aviso.') } }
  return <div className="mx-auto max-w-4xl space-y-6">
    <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Comunicação global</p><h2 className="mt-1 text-2xl font-bold">Anúncios da dashboard</h2><p className="mt-1 text-sm text-muted-foreground">O aviso ativo aparece em todas as páginas da dashboard. Cada usuário pode dispensar um aviso; um novo aviso aparece normalmente.</p></div>
    {feedback && <p role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">{feedback}</p>}
    <form onSubmit={publish} className="space-y-4 rounded-2xl border border-foreground/10 p-5">
      <label className="block space-y-2 text-sm"><span className="font-medium">Título</span><input value={title} onChange={e=>setTitle(e.target.value)} required minLength={3} maxLength={120} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" placeholder="Ex.: Manutenção programada" /></label>
      <label className="block space-y-2 text-sm"><span className="font-medium">Mensagem</span><textarea value={message} onChange={e=>setMessage(e.target.value)} required minLength={3} maxLength={1200} rows={4} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" placeholder="Escreva o aviso que será mostrado a todos os usuários..." /></label>
      <label className="block space-y-2 text-sm"><span className="font-medium">Expiração (opcional)</span><input type="datetime-local" value={expiresAt} onChange={e=>setExpiresAt(e.target.value)} className="w-full rounded-xl border border-foreground/10 bg-background px-3 py-3" /></label>
      <button disabled={saving} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? 'Publicando...' : 'Publicar anúncio global'}</button>
    </form>
    <div className="space-y-3"><h3 className="font-semibold">Histórico de anúncios</h3>{loading ? <p className="text-sm text-muted-foreground">Carregando...</p> : rows.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum anúncio publicado.</p> : rows.map(row=><article key={row.id} className="flex flex-col gap-3 rounded-2xl border border-foreground/10 p-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold">{row.title}</h4><span className={`rounded-full px-2 py-1 text-xs ${row.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-foreground/10 text-muted-foreground'}`}>{row.active ? 'Ativo' : 'Inativo'}</span></div><p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{row.message}</p><p className="mt-2 text-xs text-muted-foreground">{row.createdAt ? new Date(row.createdAt).toLocaleString('pt-BR') : ''}</p></div><button onClick={()=>void toggle(row)} className="shrink-0 rounded-lg border border-foreground/15 px-3 py-2 text-sm hover:bg-foreground/5">{row.active ? 'Desativar' : 'Reativar'}</button></article>)}</div>
  </div>
}
