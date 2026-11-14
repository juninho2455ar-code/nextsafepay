'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { apiGet, apiPut } from '@/lib/api'
import { refreshCommercialFees, type CommercialTiers, type PixOperation } from '@/lib/commercial-fees'
import { ProvedorasSection } from './ProvedorasSection'

type FeeReply = { success: boolean; data: { tiers: CommercialTiers; receiptDescription: string; withdrawalDescription: string; exactly20: string }; message?: string }
const feeEndpoint = '/v1/admin/fees'
const labels = { receipt: 'Recebimento Pix', withdrawal: 'Saque Pix' }

function fixedInput(tiers: CommercialTiers, kind: PixOperation) {
  const low = tiers.below20[kind]
  const high = tiers.above20[kind]
  return low.basisPoints === 0 && high.basisPoints === 0 && low.fixedCents === high.fixedCents
    ? (low.fixedCents / 100).toFixed(2) : ''
}

export function TaxasSection() {
  const [live, setLive] = useState<FeeReply['data']>()
  const [receipt, setReceipt] = useState('')
  const [withdrawal, setWithdrawal] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    apiGet<FeeReply>(feeEndpoint).then(reply => {
      if (!active) return
      if (!reply.success || !reply.data?.tiers) throw new Error('O servidor não retornou as tarifas.')
      setLive(reply.data)
      setReceipt(fixedInput(reply.data.tiers, 'receipt'))
      setWithdrawal(fixedInput(reply.data.tiers, 'withdrawal'))
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível carregar as tarifas.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!live || saving) return
    const receiptCents = Math.round(Number(receipt) * 100)
    const withdrawalCents = Math.round(Number(withdrawal) * 100)
    if (!receipt || !withdrawal || ![receiptCents, withdrawalCents].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 100000)) {
      setError('Informe as duas tarifas entre R$ 0,00 e R$ 1.000,00.')
      return
    }
    const flat = { receipt: { fixedCents: receiptCents, basisPoints: 0 }, withdrawal: { fixedCents: withdrawalCents, basisPoints: 0 } }
    setSaving(true)
    setError('')
    setStatus('')
    try {
      const reply = await apiPut<FeeReply>(feeEndpoint, { tiers: { above20: flat, below20: flat } })
      if (!reply.success || !reply.data?.tiers) throw new Error('O servidor não confirmou a gravação.')
      setLive(reply.data)
      setReceipt(fixedInput(reply.data.tiers, 'receipt'))
      setWithdrawal(fixedInput(reply.data.tiers, 'withdrawal'))
      void refreshCommercialFees(true).catch(() => {})
      setStatus('Tarifas gravadas no servidor.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível salvar as tarifas.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="mx-auto max-w-6xl space-y-7">
    <div><h2 className="text-xl font-bold">Tarifas comerciais Pix</h2><p className="admin-note mt-2">Taxas padrão para novas cobranças e novos saques. Configure exceções em Usuários.</p></div>
    <form onSubmit={save} className="admin-surface space-y-4">
      <h3 className="text-lg font-semibold">Taxas padrão</h3>
      {loading && <p role="status">Consultando o servidor…</p>}
      {live && <>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="admin-note">Recebimento vigente</dt><dd>{live.receiptDescription}</dd></div>
          <div><dt className="admin-note">Saque vigente</dt><dd>{live.withdrawalDescription}</dd></div>
        </dl>
        {live.exactly20 === 'indefinido' && <p className="admin-note">O servidor em produção usa a versão antiga e ainda rejeita operações de exatamente R$ 20,00.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {([['receipt', receipt, setReceipt], ['withdrawal', withdrawal, setWithdrawal]] as const).map(([kind, value, setValue]) =>
            <label key={kind} className="admin-label">{labels[kind]} (R$)
              <input className="admin-input mt-2" type="number" inputMode="decimal" required min="0" max="1000" step="0.01" value={value} onChange={event => setValue(event.target.value)} />
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={saving} className="admin-btn" onClick={() => { setReceipt('0.65'); setWithdrawal('0.65') }}>Preencher R$ 0,65 em ambas</button>
          <button disabled={saving} className="admin-btn admin-btn-primary" type="submit">{saving ? 'Salvando…' : 'Salvar no servidor'}</button>
        </div>
      </>}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {error && !live && <button type="button" className="admin-btn" onClick={() => { setLoading(true); setError(''); setAttempt(n => n + 1) }}>Tentar novamente</button>}
      {status && <p role="status" className="text-sm text-emerald-400">{status}</p>}
    </form>
    <div><h2 className="mb-4 text-xl font-bold">Roteamento e custos das provedoras</h2><ProvedorasSection /></div>
  </div>
}
