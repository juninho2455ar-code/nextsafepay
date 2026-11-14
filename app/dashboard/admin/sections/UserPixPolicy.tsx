'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { apiGet, apiPut } from '@/lib/api'

type Provider = 'misticpay' | 'nakenpay'
type Policy = {
  receiptFixedCents?: number | null
  withdrawalFixedCents?: number | null
  provider?: Provider | null
  allowPausedProvider?: boolean
}
type Reply = { success: boolean; data: Policy }
const asInput = (amount?: number | null) => amount == null ? '' : (amount / 100).toFixed(2)

export function UserPixPolicy({ userId }: { userId: string }) {
  const endpoint = '/v1/admin/users/' + encodeURIComponent(userId) + '/pix-policy'
  const [receipt, setReceipt] = useState('')
  const [withdrawal, setWithdrawal] = useState('')
  const [provider, setProvider] = useState<Provider | ''>('')
  const [allowPaused, setAllowPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    let active = true
    apiGet<Reply>(endpoint).then(reply => {
      if (!active) return
      if (!reply.success || !reply.data) throw new Error('Configuração Pix indisponível.')
      setReceipt(asInput(reply.data.receiptFixedCents))
      setWithdrawal(asInput(reply.data.withdrawalFixedCents))
      setProvider(reply.data.provider ?? '')
      setAllowPaused(reply.data.allowPausedProvider === true)
      setReady(true)
    }).catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível carregar as condições Pix.') })
    return () => { active = false }
  }, [endpoint])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready || saving) return
    setSaving(true)
    setError('')
    setStatus('')
    try {
      const reply = await apiPut<Reply>(endpoint, {
        receiptFixedCents: receipt === '' ? null : Math.round(Number(receipt) * 100),
        withdrawalFixedCents: withdrawal === '' ? null : Math.round(Number(withdrawal) * 100),
        provider: provider || null,
        allowPausedProvider: Boolean(provider) && allowPaused,
      })
      if (!reply.success) throw new Error('O servidor não confirmou a gravação.')
      setStatus('Condições Pix gravadas para esta conta.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível salvar as condições Pix.')
    } finally { setSaving(false) }
  }

  return <section className="admin-surface space-y-4">
    <h3 className="text-lg font-semibold">Condições Pix da conta</h3>
    <p className="admin-note">Taxas fixas para o painel, links e API. Deixe o valor em branco para usar a taxa padrão.</p>
    {ready ? <form className="space-y-4" onSubmit={save}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="admin-label">Recebimento Pix (R$)<input className="admin-input mt-2" type="number" inputMode="decimal" min="0" max="1000" step="0.01" value={receipt} onChange={event => setReceipt(event.target.value)} placeholder="Taxa padrão" /></label>
        <label className="admin-label">Saque Pix (R$)<input className="admin-input mt-2" type="number" inputMode="decimal" min="0" max="1000" step="0.01" value={withdrawal} onChange={event => setWithdrawal(event.target.value)} placeholder="Taxa padrão" /></label>
      </div>
      <label className="admin-label">Provedora das cobranças<select className="admin-select mt-2" value={provider} onChange={event => { const value = event.target.value as Provider | ''; setProvider(value); setAllowPaused(false) }}>
        <option value="">Roteamento padrão</option><option value="misticpay">Mistic Pay</option><option value="nakenpay">NakenPay</option>
      </select></label>
      {provider && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={allowPaused} onChange={event => setAllowPaused(event.target.checked)} /> Permitir esta provedora quando pausada globalmente</label>}
      <p className="admin-note">Cada saque usa a provedora de origem do saldo. A exceção exige integração configurada.</p>
      <button className="admin-btn admin-btn-primary" disabled={saving} type="submit">{saving ? 'Salvando…' : 'Salvar condições Pix'}</button>
    </form> : !error && <p role="status">Carregando condições Pix…</p>}
    {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    {status && <p role="status" className="text-sm text-emerald-400">{status}</p>}
  </section>
}
