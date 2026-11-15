'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'next/navigation'
import { ShieldCheck, Copy, Check, Loader2, Clock, CircleCheck, CircleAlert } from 'lucide-react'
import { Logo } from '@/components/icons'
import { PixQrImage } from '@/components/pix-qr-image'
import {
  getPaymentLinkBySlug, createPaymentLinkCharge, getPaymentLinkChargeStatus,
  type PaymentLink,
} from '@/lib/wallet'
import './checkout.css'

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

type Step = 'loading' | 'not_found' | 'form' | 'generating' | 'pix' | 'paid' | 'error'

export default function CheckoutPage() {
  const params = useParams<{ slug: string }>()
  const slug = params?.slug

  const [step, setStep] = useState<Step>('loading')
  const [link, setLink] = useState<(PaymentLink & { merchantName: string }) | null>(null)
  const [name, setName] = useState('')
  const [document, setDocument] = useState('')
  const [email, setEmail] = useState('')
  const [copyPaste, setCopyPaste] = useState('')
  const [qrcodeUrl, setQrcodeUrl] = useState('')
  const [paymentId, setPaymentId] = useState('')
  const [copied, setCopied] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(15 * 60)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!slug) return
    getPaymentLinkBySlug(slug).then(res => {
      if (res.success && res.data) { setLink(res.data); setStep('form') }
      else setStep('not_found')
    }).catch(() => setStep('not_found'))
  }, [slug])

  useEffect(() => {
    if (step !== 'pix') return
    setSecondsLeft(15 * 60)
    const timer = setInterval(() => setSecondsLeft(s => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(timer)
  }, [step])

  const stopPolling = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
  }, [])

  useEffect(() => {
    if (step !== 'pix' || !slug || !paymentId) return
    pollRef.current = setInterval(async () => {
      try {
        const res = await getPaymentLinkChargeStatus(slug, paymentId)
        const status = res?.data?.status?.toUpperCase()
        if (status === 'COMPLETED' || status === 'PAID') { setStep('paid'); stopPolling() }
      } catch { /* mantém tentando */ }
    }, 4000)
    return () => stopPolling()
  }, [step, slug, paymentId, stopPolling])

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug) return
    setStep('generating')
    setErrorMsg('')
    try {
      const res = await createPaymentLinkCharge(slug, { name, document, email })
      if (res.success) {
        const pixPayload = /^000201/.test(String(res.data.copyPaste || '').trim()) ? String(res.data.copyPaste).trim() : ''
        const qrImage = res.data.qrcodeUrl || ''
        if (!pixPayload && !qrImage) {
          setErrorMsg('A provedora não entregou um QR Pix válido. Não faça o pagamento; tente novamente ou contate o suporte.')
          setStep('error')
          return
        }
        setCopyPaste(pixPayload)
        setQrcodeUrl(qrImage)
        setPaymentId(res.data.id)
        setStep('pix')
      } else {
        setErrorMsg(res.message || 'Não foi possível gerar o PIX.')
        setStep('error')
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao gerar o pagamento. Tente novamente.')
      setStep('error')
    }
  }

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(copyPaste); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {}
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="ckt-page">
      <header className="ckt-top">
        <Logo size={26} />
        <span className="ckt-brand">NextSafe<span className="ckt-brand-accent">Pay</span></span>
        <span className="ckt-secure"><ShieldCheck size={13} /> Ambiente seguro</span>
      </header>

      <main className="ckt-main">
        {step === 'loading' && (
          <div className="ckt-card ckt-center"><Loader2 className="ckt-spin" size={22} /><p className="ckt-muted">Carregando cobrança...</p></div>
        )}

        {step === 'not_found' && (
          <div className="ckt-card ckt-center">
            <CircleAlert size={28} className="ckt-icon-warn" />
            <p className="ckt-title">Link não encontrado</p>
            <p className="ckt-muted">Esse link de pagamento não existe mais ou foi desativado.</p>
          </div>
        )}

        {link && step !== 'loading' && step !== 'not_found' && (
          <div className="ckt-card ckt-fade">
            <div className="ckt-summary">
              <p className="ckt-merchant">{link.merchantName}</p>
              <h1 className="ckt-item-name">{link.name}</h1>
              {link.description && <p className="ckt-item-desc">{link.description}</p>}
              <p className="ckt-value">{money.format(link.value / 100)}</p>
            </div>

            {step === 'form' && (
              <form onSubmit={handleGenerate} className="ckt-form">
                <label className="ckt-field"><span>Nome completo</span>
                  <input value={name} onChange={e => setName(e.target.value)} required placeholder="Seu nome" className="ckt-input" />
                </label>
                <label className="ckt-field"><span>CPF</span>
                  <input value={document} onChange={e => setDocument(e.target.value)} required placeholder="000.000.000-00" className="ckt-input" inputMode="numeric" />
                </label>
                <label className="ckt-field"><span>E-mail</span>
                  <input value={email} onChange={e => setEmail(e.target.value)} required type="email" placeholder="voce@email.com" className="ckt-input" />
                </label>
                <button type="submit" className="ckt-btn-primary">Gerar PIX</button>
                <p className="ckt-footnote"><ShieldCheck size={12} /> Pagamento processado com segurança</p>
              </form>
            )}

            {step === 'generating' && (
              <div className="ckt-center ckt-pad"><Loader2 className="ckt-spin" size={22} /><p className="ckt-muted">Gerando seu PIX...</p></div>
            )}

            {step === 'error' && (
              <div className="ckt-center ckt-pad">
                <CircleAlert size={24} className="ckt-icon-warn" />
                <p className="ckt-muted">{errorMsg}</p>
                <button type="button" onClick={() => setStep('form')} className="ckt-btn-secondary">Tentar novamente</button>
              </div>
            )}

            {step === 'pix' && (
              <div className="ckt-pix">
                <div className="ckt-timer"><Clock size={13} /> Expira em {mm}:{ss}</div>
                {(copyPaste || qrcodeUrl) && (
                  <div className="ckt-qr-wrap">
                    <PixQrImage payload={copyPaste} fallbackUrl={qrcodeUrl} className="ckt-qr" />
                  </div>
                )}
                <p className="ckt-muted ckt-small">Escaneie o QR Code ou copie o código abaixo no app do seu banco.</p>
                {copyPaste && <div className="ckt-copypaste">
                  <span className="ckt-copypaste-text">{copyPaste || '••••••••••••••••••••••••••••••••'}</span>
                  <button type="button" onClick={handleCopy} className="ckt-copy-btn" aria-label="Copiar código PIX">
                    {copied ? <Check size={15} className="ckt-copied" /> : <Copy size={15} />}
                  </button>
                </div>}
                <div className="ckt-waiting"><span className="ckt-waiting-dot" />Aguardando confirmação do pagamento...</div>
              </div>
            )}

            {step === 'paid' && (
              <div className="ckt-center ckt-pad ckt-paid-anim">
                <div className="ckt-paid-circle"><CircleCheck size={30} /></div>
                <p className="ckt-title">Pagamento confirmado!</p>
                <p className="ckt-muted">Obrigado, {name || 'cliente'}. Seu pagamento de {money.format(link.value / 100)} foi recebido.</p>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="ckt-footer">Processado por NextSafePay</footer>
    </div>
  )
}
