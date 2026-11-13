'use client'

import { useState } from 'react'
import { apiPut } from '@/lib/api'

export function WithdrawalPinSetup() {
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (pin !== confirmPin) {
      setMessage('Os PINs não conferem. Confira os dois campos.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await apiPut('/v1/user/withdrawal-pin', { pin, currentPassword: password })
      setMessage('PIN salvo. Ele será pedido antes de cada transferência.')
      setPin('')
      setConfirmPin('')
      setPassword('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível salvar o PIN. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="settings-card" aria-labelledby="withdrawal-pin-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="withdrawal-pin-heading" className="text-base font-semibold">PIN de transferências</h3>
          <p className="mt-1 text-sm text-muted-foreground">Crie um PIN de 6 dígitos para confirmar envios PIX e internos.</p>
        </div>
      </div>
      <form onSubmit={save} className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="text-sm font-medium">Senha atual
          <input name="currentPassword" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} className="field mt-2" />
        </label>
        <label className="text-sm font-medium">Novo PIN
          <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="new-password" required value={pin} onChange={event => setPin(event.target.value.replace(/\D/g, ''))} className="field mt-2" />
        </label>
        <label className="text-sm font-medium">Confirmar PIN
          <input name="confirmPin" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="new-password" required value={confirmPin} onChange={event => setConfirmPin(event.target.value.replace(/\D/g, ''))} className="field mt-2" />
        </label>
        <div className="flex flex-wrap items-center gap-3 md:col-span-3">
          <button type="submit" disabled={busy} className="primary-button">{busy ? 'Salvando…' : 'Salvar PIN'}</button>
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground">{message}</p>
        </div>
      </form>
    </section>
  )
}
