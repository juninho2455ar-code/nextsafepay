'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSave, faSpinner, faRotate, faRotateLeft } from '@fortawesome/free-solid-svg-icons'
import { apiGet, apiPut } from '@/lib/api'

type LimitKey =
  | 'minWithdraw' | 'maxWithdraw'
  | 'minInternalTransfer' | 'maxInternalTransfer'
  | 'minDeposit' | 'maxDeposit'
  | 'minCryptoWithdraw' | 'maxCryptoWithdraw'

type LimitsData = Record<LimitKey, number> & {
  blockWithdrawals: boolean
  blockTransfers: boolean
  pauseCryptoWithdrawals: boolean
  defaults: Record<LimitKey, number> & { blockWithdrawals: boolean; blockTransfers: boolean; pauseCryptoWithdrawals: boolean }
  updatedBy?: string
  updatedAt?: string | null
}

const GROUPS: { title: string; hint: string; min: LimitKey; max: LimitKey }[] = [
  { title: 'Saque PIX / transferir', hint: 'Vale para a tela Transferir (PIX) e para a API de saque.', min: 'minWithdraw', max: 'maxWithdraw' },
  { title: 'Transferência interna', hint: 'Entre contas da própria plataforma, por e-mail.', min: 'minInternalTransfer', max: 'maxInternalTransfer' },
  { title: 'Depósito / cobrança PIX', hint: 'Valor de cada cobrança criada na tela Depositar ou pela API.', min: 'minDeposit', max: 'maxDeposit' },
  { title: 'Saque crypto', hint: 'Valor em reais debitado no saque crypto.', min: 'minCryptoWithdraw', max: 'maxCryptoWithdraw' },
]

const toInput = (cents: number) => (cents / 100).toFixed(2).replace('.', ',')
const toCents = (v: string) => {
  let s = v.trim().replace(/\s/g, '').replace(/^R\$/i, '')
  if (!s) return NaN
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')            // 1.000,50 -> 1000.50
  else if (!/^\d+\.\d{1,2}$/.test(s)) s = s.replace(/\./g, '')              // 1.000 -> 1000 (milhar); 1000.50 fica decimal
  const n = Number(s)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN
}
const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function LimitesSection() {
  const [data, setData] = useState<LimitsData | null>(null)
  const [form, setForm] = useState<Record<LimitKey, string> | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [pending, setPending] = useState<{ payload: Record<string, number | boolean>; resumo: string } | null>(null)

  const fill = (src: Record<LimitKey, number>) =>
    setForm(Object.fromEntries((Object.keys(src) as LimitKey[]).filter((k) => typeof src[k] === 'number').map((k) => [k, toInput(src[k])])) as Record<LimitKey, string>)

  const load = async () => {
    setLoading(true); setError(''); setSuccess('')
    try {
      const res = await apiGet<{ success: boolean; data: LimitsData }>('/v1/admin/limits')
      setData(res.data)
      fill(res.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar os limites.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!form) return
    const payload: Partial<Record<LimitKey, number>> & { blockWithdrawals: boolean; blockTransfers: boolean; pauseCryptoWithdrawals: boolean } = { blockWithdrawals: !!data?.blockWithdrawals, blockTransfers: !!data?.blockTransfers, pauseCryptoWithdrawals: !!data?.pauseCryptoWithdrawals }
    for (const g of GROUPS) {
      for (const k of [g.min, g.max]) {
        const cents = toCents(form[k])
        if (!Number.isInteger(cents)) { setError(`Valor inválido em "${g.title}". Use números como 2,00.`); return }
        payload[k] = cents
      }
    }
    const resumo = GROUPS.map((g) => `${g.title}: mín ${brl(payload[g.min]!)} • máx ${payload[g.max] ? brl(payload[g.max]!) : 'sem limite'}`).join('\n')
    const flagsResumo = `\nBloqueios: saques ${payload.blockWithdrawals ? 'BLOQUEADOS' : 'liberados'} • transferências internas ${payload.blockTransfers ? 'BLOQUEADAS' : 'liberadas'} • saques crypto ${payload.pauseCryptoWithdrawals ? 'PAUSADOS' : 'liberados'}`
    setError(''); setSuccess('')
    setPending({ payload, resumo: resumo + flagsResumo })
  }

  const commit = async () => {
    if (!pending) return
    const payload = pending.payload
    setPending(null)
    setSaving(true); setError(''); setSuccess('')
    try {
      const res = await apiPut<{ success: boolean; message?: string; data: LimitsData }>('/v1/admin/limits', payload)
      setData(res.data); fill(res.data)
      setSuccess(res.message || 'Limites atualizados e registrados na auditoria.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar os limites.')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="flex h-48 items-center justify-center text-primary"><FontAwesomeIcon icon={faSpinner} className="animate-spin text-2xl" /></div>

  const input = 'w-full rounded-lg border border-foreground/10 bg-background py-3 pl-10 pr-3 text-foreground outline-none focus:border-primary'

  return <div className="mx-auto max-w-4xl space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Regras do sistema</p>
        <h2 className="mt-1 text-2xl font-bold text-foreground">Limites e valores mínimos</h2>
        <p className="mt-1 text-sm text-muted-foreground">O que for salvo aqui vale na hora, no site e na API. No campo de máximo, <strong>0,00 = sem limite</strong>.</p>
      </div>
      <button onClick={() => void load()} className="inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/10 px-4 py-2 text-sm hover:bg-foreground/5"><FontAwesomeIcon icon={faRotate} /> Atualizar</button>
    </div>

    {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">{error}</div>}
    {success && <div role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-500">{success}</div>}

    {form && data && <form onSubmit={save} className="space-y-5">
      <div className="space-y-4 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5 md:p-6">
        <div><h3 className="text-lg font-semibold text-foreground">Bloqueios globais de segurança</h3><p className="mt-1 text-sm text-muted-foreground">Valem no servidor e na API, não apenas na tela. Ficam desligados por padrão: só bloqueia quando você marcar e salvar.</p></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {([['blockWithdrawals', 'Bloquear todos os saques'], ['blockTransfers', 'Bloquear transferências internas'], ['pauseCryptoWithdrawals', 'Pausar saques em crypto']] as const).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-foreground/10 p-3 text-sm"><input type="checkbox" checked={!!data[key]} onChange={(e) => setData({ ...data, [key]: e.target.checked })} className="h-4 w-4 accent-primary"/><span>{label}</span></label>
          ))}
        </div>
      </div>
      {GROUPS.map((g) => (
        <div key={g.title} className="space-y-4 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 md:p-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">{g.title}</h3>
            <p className="text-xs text-muted-foreground">{g.hint}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {([['Valor mínimo (R$)', g.min], ['Valor máximo (R$)', g.max]] as [string, LimitKey][]).map(([label, key]) => (
              <label key={key} className="space-y-2">
                <span className="block text-sm font-medium text-foreground">{label}</span>
                <span className="relative block">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                  <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} inputMode="decimal" required className={input} />
                </span>
                <span className="block text-xs text-muted-foreground">Padrão: {data.defaults[key] ? brl(data.defaults[key]) : 'sem limite'}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      {pending && <div role="alertdialog" className="space-y-3 rounded-2xl border border-primary/30 bg-primary/5 p-5">
        <p className="font-semibold text-foreground">Confirmar alteração dos limites?</p>
        <pre className="whitespace-pre-wrap text-sm text-muted-foreground">{pending.resumo}</pre>
        <div className="flex gap-3">
          <button type="button" onClick={() => void commit()} className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Confirmar e salvar</button>
          <button type="button" onClick={() => setPending(null)} className="rounded-lg border border-foreground/10 px-4 py-3 text-sm hover:bg-foreground/5">Cancelar</button>
        </div>
      </div>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">Última atualização: {data.updatedAt ? new Date(data.updatedAt).toLocaleString('pt-BR') : 'valores padrão do sistema'} · Responsável: {data.updatedBy || 'Sistema'}</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => data && fill(data.defaults)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/10 px-4 py-3 text-sm hover:bg-foreground/5"><FontAwesomeIcon icon={faRotateLeft} /> Carregar padrão</button>
          <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"><FontAwesomeIcon icon={saving ? faSpinner : faSave} className={saving ? 'animate-spin' : ''} />{saving ? 'Salvando...' : 'Salvar limites'}</button>
        </div>
      </div>
    </form>}
  </div>
}
