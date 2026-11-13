'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { getToken } from '@/lib/auth'

type Incident = { id: string; title: string; description: string; component?: string; severity: string; status: string; createdAt?: string; updatedAt?: string }
type Component = { key: string; name: string; status: string; detail?: string; manuallyManaged?: boolean }
const statusLabels: Record<string,string> = { operational: 'Operacional', degraded: 'Degradado', outage: 'Offline', unknown: 'Aguardando dados', investigating: 'Investigando', identified: 'Causa identificada', monitoring: 'Monitorando', resolved: 'Resolvido' }
const statusOptions = ['operational','degraded','outage','unknown']
async function api(path: string, init: RequestInit = {}) {
  // Reutiliza automaticamente o JWT obtido no login; nunca pede token manual ao administrador.
  const token = getToken()
  const response = await fetch(`/api/proxy/status${path}`, {
    ...init,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    },
    cache: 'no-store',
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || data.error || `Falha HTTP ${response.status}`)
  return data
}
export function StatusIncidentesSection() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [components, setComponents] = useState<Component[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [component, setComponent] = useState('Geral')
  const [severity, setSeverity] = useState('major')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const load = useCallback(async () => {
    try {
      const [i, c] = await Promise.all([api('/incidents?limit=100'), api('/components')])
      setIncidents(i.incidents || []); setComponents(c.components || []); setError('')
    } catch (e: any) { setError(e.message || 'Não foi possível carregar o monitoramento.') }
  }, [])
  useEffect(() => { load() }, [load])
  async function createIncident(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      await api('/incidents', { method: 'POST', body: JSON.stringify({ title, description, component, severity }) })
      setTitle(''); setDescription(''); setNotice('Incidente publicado com sucesso.'); await load()
    } catch (e: any) { setError(e.message || 'Não foi possível criar o incidente.') } finally { setBusy(false) }
  }
  async function updateIncident(id: string, patch: Partial<Incident>) {
    setBusy(true); setError(''); setNotice('')
    try { await api(`/incidents/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) }); setNotice('Incidente atualizado.'); await load() }
    catch (e: any) { setError(e.message || 'Não foi possível atualizar o incidente.') } finally { setBusy(false) }
  }
  async function deleteIncident(id: string) {
    if (!window.confirm('Excluir este incidente permanentemente?')) return
    setBusy(true); setError(''); setNotice('')
    try { await api(`/incidents/${encodeURIComponent(id)}`, { method: 'DELETE' }); setNotice('Incidente excluído.'); await load() }
    catch (e: any) { setError(e.message || 'Não foi possível excluir o incidente.') } finally { setBusy(false) }
  }
  async function updateComponent(key: string, status: string) {
    setBusy(true); setError(''); setNotice('')
    try { await api(`/components/${encodeURIComponent(key)}`, { method: 'PATCH', body: JSON.stringify({ status, detail: `Status definido manualmente pelo painel administrativo: ${statusLabels[status] || status}.` }) }); setNotice('Status do sistema atualizado.'); await load() }
    catch (e: any) { setError(e.message || 'Não foi possível atualizar o sistema.') } finally { setBusy(false) }
  }
  async function resetComponent(key: string) {
    setBusy(true); setError(''); setNotice('')
    try { await api(`/components/${encodeURIComponent(key)}/override`, { method: 'DELETE' }); setNotice('Status manual removido; monitoramento automático retomado.'); await load() }
    catch (e: any) { setError(e.message || 'Não foi possível retomar o monitoramento.') } finally { setBusy(false) }
  }
  return <div className="space-y-6 max-w-6xl">
    <div><h2 className="text-xl font-bold">Status e incidentes</h2><p className="text-sm text-muted-foreground mt-1">Gerencie o estado público dos sistemas e publique comunicados que aparecem na página de status.</p></div>
    {error && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
    {notice && <div role="status" className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800">{notice}</div>}
    <section className="rounded-xl border border-foreground/10 bg-background p-4 md:p-5 space-y-4">
      <div><h3 className="font-semibold">Estado dos sistemas</h3><p className="text-xs text-muted-foreground mt-1">Você pode definir Operacional, Degradado ou Offline. Use “Automático” para voltar a usar a verificação real.</p></div>
      <div className="grid gap-3 md:grid-cols-2">{components.map(c => <div key={c.key} className="rounded-lg border border-foreground/10 p-3 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3"><div><p className="font-medium text-sm">{c.name}</p><p className="text-xs text-muted-foreground mt-1">{c.detail || 'Sem detalhes'}</p></div><span className={`text-xs font-semibold rounded-full px-2 py-1 ${c.status==='operational'?'bg-green-100 text-green-800':c.status==='degraded'?'bg-amber-100 text-amber-800':c.status==='outage'?'bg-red-100 text-red-800':'bg-slate-100 text-slate-700'}`}>{statusLabels[c.status] || c.status}</span></div>
        <div className="flex flex-wrap items-center gap-2"><select aria-label={`Estado de ${c.name}`} defaultValue={c.status} onChange={e => updateComponent(c.key,e.target.value)} disabled={busy} className="rounded-md border border-foreground/15 bg-background px-2 py-2 text-sm">{statusOptions.map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select><button onClick={() => resetComponent(c.key)} disabled={busy || !c.manuallyManaged} className="rounded-md border border-foreground/15 px-3 py-2 text-sm disabled:opacity-40">Automático</button></div>
      </div>)}</div>
    </section>
    <section className="rounded-xl border border-foreground/10 bg-background p-4 md:p-5 space-y-4">
      <div><h3 className="font-semibold">Criar incidente</h3><p className="text-xs text-muted-foreground mt-1">O incidente ficará visível na aba pública de incidentes.</p></div>
      <form onSubmit={createIncident} className="grid gap-3 md:grid-cols-2">
        <label className="text-sm space-y-1"><span>Título</span><input required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} className="w-full rounded-md border border-foreground/15 bg-background p-2.5" placeholder="Ex.: Instabilidade na API" /></label>
        <label className="text-sm space-y-1"><span>Sistema</span><input value={component} onChange={e=>setComponent(e.target.value)} maxLength={100} className="w-full rounded-md border border-foreground/15 bg-background p-2.5" placeholder="API e backend" /></label>
        <label className="text-sm space-y-1"><span>Severidade</span><select value={severity} onChange={e=>setSeverity(e.target.value)} className="w-full rounded-md border border-foreground/15 bg-background p-2.5"><option value="minor">Baixa</option><option value="major">Alta</option><option value="critical">Crítica</option></select></label>
        <label className="text-sm space-y-1 md:col-span-2"><span>Descrição</span><textarea required maxLength={2000} rows={3} value={description} onChange={e=>setDescription(e.target.value)} className="w-full rounded-md border border-foreground/15 bg-background p-2.5" placeholder="Descreva o problema e o impacto..." /></label>
        <div><button disabled={busy} className="rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? 'Salvando…' : 'Publicar incidente'}</button></div>
      </form>
    </section>
    <section className="rounded-xl border border-foreground/10 bg-background p-4 md:p-5 space-y-4">
      <div><h3 className="font-semibold">Incidentes publicados</h3><p className="text-xs text-muted-foreground mt-1">Edite o status, o título ou a descrição; também é possível excluir.</p></div>
      {incidents.length === 0 ? <p className="text-sm text-muted-foreground py-6 text-center">Nenhum incidente registrado.</p> : <div className="space-y-3">{incidents.map(i=><article key={i.id} className="rounded-lg border border-foreground/10 p-3 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold text-sm">{i.title}</p><p className="text-xs text-muted-foreground mt-1">{i.component || 'Geral'} · {i.id}</p></div><span className="text-xs rounded-full bg-foreground/5 px-2 py-1">{statusLabels[i.status] || i.status}</span></div>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{i.description}</p>
        <div className="flex flex-wrap gap-2"><select aria-label={`Status do incidente ${i.title}`} value={i.status} onChange={e=>updateIncident(i.id,{status:e.target.value})} disabled={busy} className="rounded-md border border-foreground/15 bg-background px-2 py-2 text-sm"><option value="investigating">Investigando</option><option value="identified">Causa identificada</option><option value="monitoring">Monitorando</option><option value="resolved">Resolvido</option></select><button onClick={()=>{const next=window.prompt('Novo título do incidente:',i.title);if(next?.trim()) updateIncident(i.id,{title:next.trim()})}} disabled={busy} className="rounded-md border border-foreground/15 px-3 py-2 text-sm">Editar título</button><button onClick={()=>{const next=window.prompt('Nova descrição do incidente:',i.description);if(next?.trim()) updateIncident(i.id,{description:next.trim()})}} disabled={busy} className="rounded-md border border-foreground/15 px-3 py-2 text-sm">Editar descrição</button><button onClick={()=>deleteIncident(i.id)} disabled={busy} className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-700">Excluir</button></div>
      </article>)}</div>}
    </section>
  </div>
}
