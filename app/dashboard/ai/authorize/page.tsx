'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShieldCheck, Link2 } from 'lucide-react'
import { AiPermissions } from '@/components/ai-access'
import { apiGet, apiPost } from '@/lib/api'
import SlideCommit from '@/components/react-bits/SlideCommit'
import '../ai.css'
type Consent = { name: string; redirectUri: string; scopes: string[] }
export default function AuthorizePage() {
  const [request, setRequest] = useState('')
  const [consent, setConsent] = useState<Consent | null>(null)
  const [scopes, setScopes] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [completed, setCompleted] = useState(false)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('request')
    if (!id || !/^[A-Za-z0-9_-]{43}$/.test(id)) { setError('Link de autorização inválido. Inicie a conexão pelo seu aplicativo de IA.'); return }
    setRequest(id)
    apiGet<Consent>(`/v1/ai/consent/${id}`).then(c => { setConsent(c); setScopes(c.scopes) }).catch(e => setError(e.message))
  }, [])
  async function decide(decision: string) {
    setBusy(true); setError('')
    try {
      const result = await apiPost<{ redirect: string }>(`/v1/ai/consent/${request}`, { decision, scopes: scopes.join(' ') })
      window.location.assign(result.redirect)
    } catch (e) { setError(e instanceof Error ? e.message : 'Falha na autorização. Reinicie a conexão.'); setBusy(false); if (decision === 'allow') throw e }
  }
  return <main className="ai-page h-screen overflow-y-auto"><div className="ai-consent">
    <div className="ai-consent-brand"><ShieldCheck size={29}/>NextSafePay</div>
    <Link href="/dashboard/ai" className="ai-back"><ArrowLeft size={16}/>Voltar para minhas conexões</Link>
    <h1>{consent ? `${consent.name} quer se conectar à sua conta` : 'Autorizar uma conexão'}</h1>
    <p>Revise o aplicativo e escolha o que ele pode fazer. Você poderá revogar este acesso a qualquer momento.</p>
    {error && <div className="ai-alert" role="alert" style={{ marginTop: 24 }}>{error}</div>}
    {!consent && !error && <p className="ai-loading" role="status">Carregando pedido de autorização…</p>}
    {consent && <section className="ai-panel"><div className="flex items-center gap-3"><Link2 size={22}/><h2 style={{ margin: 0 }}>{consent.name}</h2></div><p style={{ marginTop: 12 }}>Nome informado pelo aplicativo, sem verificação de identidade. Autorize apenas se você iniciou esta conexão.</p><p style={{ marginTop: 12, overflowWrap: 'anywhere' }}>Ao terminar, você voltará para:<br/><strong>{consent.redirectUri}</strong></p>
      <AiPermissions available={consent.scopes} selected={scopes} onChange={setScopes}/>
      <div className="ai-alert ai-notice"><ShieldCheck size={18} className="inline mr-2"/>Saques exigem confirmação no painel. Nunca informe seu PIN ou códigos ao assistente.</div>
      <p>O acesso dura até 30 dias. As tarifas e os limites da sua conta continuam valendo.</p>
      <div className="ai-actions ai-actions-slide"><SlideCommit label="Deslize para autorizar" doneLabel="Acesso autorizado" errorLabel="Não foi possível autorizar" onConfirm={() => decide('allow')} onDone={() => setCompleted(true)} onError={(reason: unknown) => setError(reason instanceof Error ? reason.message : 'Não foi possível autorizar.')} disabled={busy || completed || !scopes.length} trackColor="#262626" handleColor="#f5f5f5" successColor="#22c55e" dangerColor="#e5484d" width={280} height={56} radius={28} speed={50} returnBounce={0.38} landingDip={0.026} holdMs={1500}/><button className="ai-btn" disabled={busy} onClick={() => void decide('deny')}>Não autorizar</button></div>
    </section>}
  </div></main>
}
