'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faSave, faSpinner, faTrash, faPen, faXmark, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api'
import { getTypeLabel, getTypeColor, type ChangelogType } from '@/lib/changelogs'

type Row = {
  _id: string
  version: string
  date: string
  title: string
  description: string
  banner?: string
  type: ChangelogType | 'rocket'
  changes: string[]
  published: boolean
}

type FormState = { id: string | null; version: string; date: string; title: string; description: string; banner: string; type: string; changes: string; published: boolean }

const TYPES = ['feature', 'improvement', 'fix', 'security', 'style', 'rocket'] as const
const today = () => new Date().toISOString().slice(0, 10)
const empty = (): FormState => ({ id: null, version: '', date: today(), title: '', description: '', banner: '', type: 'feature', changes: '', published: true })

const field = 'w-full rounded-lg border border-foreground/10 bg-background px-3 py-3 text-foreground outline-none focus:border-primary'

export function ChangelogsSection() {
  const [rows, setRows] = useState<Row[]>([])
  const [form, setForm] = useState<FormState | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const res = await apiGet<{ success: boolean; data: Row[] }>('/v1/admin/changelogs')
      setRows(res.data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar os changelogs.')
    } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  const edit = (r: Row) => {
    setSuccess(''); setError('')
    setForm({ id: r._id, version: r.version, date: r.date.slice(0, 10), title: r.title, description: r.description || '', banner: r.banner || '', type: r.type, changes: (r.changes || []).join('\n'), published: r.published !== false })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!form) return
    setSaving(true); setError(''); setSuccess('')
    const payload = {
      version: form.version.trim(),
      date: form.date,
      title: form.title.trim(),
      description: form.description.trim(),
      banner: form.banner,
      type: form.type,
      published: form.published,
      changes: form.changes.split('\n').map((l) => l.trim()).filter(Boolean),
    }
    try {
      if (form.id) await apiPut(`/v1/admin/changelogs/${form.id}`, payload)
      else await apiPost('/v1/admin/changelogs', payload)
      setSuccess(form.id ? 'Atualização editada.' : 'Atualização publicada.')
      setForm(null)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar.')
    } finally { setSaving(false) }
  }

  const remove = async (r: Row) => {
    if (!window.confirm(`Excluir a versão ${r.version}? Isso não dá para desfazer.`)) return
    setError(''); setSuccess('')
    try {
      await apiDelete(`/v1/admin/changelogs/${r._id}`)
      setSuccess('Atualização excluída.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível excluir.')
    }
  }

  return <div className="mx-auto max-w-4xl space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Conteúdo do site</p>
        <h2 className="mt-1 text-2xl font-bold text-foreground">Atualizações (changelogs)</h2>
        <p className="mt-1 text-sm text-muted-foreground">O que for criado aqui aparece na página pública de changelogs do site.</p>
      </div>
      {!form && <button onClick={() => { setForm(empty()); setSuccess(''); setError('') }} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"><FontAwesomeIcon icon={faPlus} /> Nova atualização</button>}
    </div>

    {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">{error}</div>}
    {success && <div role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-500">{success}</div>}

    {form && <form onSubmit={save} className="space-y-4 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 md:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">{form.id ? `Editar versão ${form.version}` : 'Nova atualização'}</h3>
        <button type="button" onClick={() => setForm(null)} className="rounded-lg p-2 text-foreground/60 hover:bg-foreground/10" aria-label="Fechar"><FontAwesomeIcon icon={faXmark} /></button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="space-y-2"><span className="block text-sm font-medium text-foreground">Versão</span><input className={field} value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} placeholder="1.4.0" maxLength={30} required /></label>
        <label className="space-y-2"><span className="block text-sm font-medium text-foreground">Data</span><input type="date" className={field} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
        <label className="space-y-2"><span className="block text-sm font-medium text-foreground">Tipo</span>
          <select className={field} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TYPES.map((t) => <option key={t} value={t}>{getTypeLabel(t)}</option>)}
          </select>
        </label>
      </div>
      <label className="block space-y-2"><span className="block text-sm font-medium text-foreground">Título</span><input className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={140} required /></label>
      <label className="block space-y-2"><span className="block text-sm font-medium text-foreground">Resumo</span><textarea className={field + ' resize-y'} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={1000} /></label>
      <label className="block space-y-2"><span className="block text-sm font-medium text-foreground">Banner da atualização</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className={field + ' file:mr-3 file:rounded-lg file:border-0 file:bg-foreground/10 file:px-3 file:py-2'} onChange={(e) => { const input=e.currentTarget; const file=input.files?.[0]; if (!file) return; if (file.size > 2_500_000) { setError('O banner precisa ter até 2,5 MB.'); input.value=''; return } const reader=new FileReader(); reader.onload=()=>{setForm(current=>current?{...current,banner:String(reader.result||'')}:current);setError('')}; reader.readAsDataURL(file) }} /><span className="block text-xs text-muted-foreground">Imagem horizontal, PNG/JPG/WebP/GIF, até 2,5 MB.</span>{form.banner && <div className="overflow-hidden rounded-xl border border-foreground/10"><img src={form.banner} alt="Prévia do banner do changelog" className="max-h-56 w-full object-cover"/><button type="button" onClick={()=>setForm({...form,banner:''})} className="px-3 py-2 text-xs text-muted-foreground">Remover banner</button></div>}</label>
      <label className="block space-y-2"><span className="block text-sm font-medium text-foreground">O que mudou (uma linha por item)</span><textarea className={field + ' resize-y'} rows={6} value={form.changes} onChange={(e) => setForm({ ...form, changes: e.target.value })} placeholder={'Novo painel de limites\nCorreção na tela de transferir'} /></label>
      <label className="flex items-center gap-2 text-sm text-foreground"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Publicado (visível no site)</label>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => setForm(null)} className="rounded-lg border border-foreground/10 px-4 py-3 text-sm hover:bg-foreground/5">Cancelar</button>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"><FontAwesomeIcon icon={saving ? faSpinner : faSave} className={saving ? 'animate-spin' : ''} />{saving ? 'Salvando...' : 'Salvar'}</button>
      </div>
    </form>}

    {loading ? <div className="flex h-32 items-center justify-center text-primary"><FontAwesomeIcon icon={faSpinner} className="animate-spin text-2xl" /></div> : (
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r._id} className="flex flex-col gap-3 rounded-xl border border-foreground/10 bg-card p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1">{r.banner && <img src={r.banner} alt="Banner do changelog" className="mb-3 max-h-32 w-full rounded-lg object-cover"/>}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-primary">v{r.version}</span>
                <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getTypeColor(r.type)}`}>{getTypeLabel(r.type)}</span>
                {!r.published && <span className="inline-flex items-center gap-1 rounded bg-foreground/10 px-2 py-0.5 text-[10px] text-foreground/60"><FontAwesomeIcon icon={faEyeSlash} /> Oculto</span>}
                {r.published && <span className="inline-flex items-center gap-1 text-[10px] text-foreground/40"><FontAwesomeIcon icon={faEye} /> Público</span>}
              </div>
              <p className="font-semibold text-foreground">{r.title}</p>
              <p className="text-xs text-muted-foreground">{new Date(r.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })} · {r.changes?.length || 0} itens</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => edit(r)} className="inline-flex items-center gap-2 rounded-lg border border-foreground/10 px-3 py-2 text-sm hover:bg-foreground/5"><FontAwesomeIcon icon={faPen} /> Editar</button>
              <button onClick={() => void remove(r)} className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10"><FontAwesomeIcon icon={faTrash} /> Excluir</button>
            </div>
          </div>
        ))}
        {!rows.length && <p className="rounded-xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">Nenhuma atualização cadastrada ainda. Clique em “Nova atualização”.</p>}
      </div>
    )}
  </div>
}
