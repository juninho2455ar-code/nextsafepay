'use client'

import { useEffect, useState } from 'react'
import { Check, QrCode, ShieldCheck } from 'lucide-react'
import { Logo } from '@/components/icons'

/** Interface ilustrativa, sem conexão com a conta ou dados reais de pagamentos. */
export function PhonePreview() {
  const [step, setStep] = useState(0)
  const payments = [49.9, 89, 120, 35, 199.9, 75]
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setStep(value => Math.min(value + 1, 6)), 850)
    return () => window.clearInterval(timer)
  }, [])
  const balance = payments.slice(0, step).reduce((sum, value) => sum + value, 0)
  const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  return (
    <div className="nsp-device-stage" aria-label="Exemplo visual de notificações de pagamentos Pix">
      <div className="nsp-device-halo" aria-hidden="true" />
      <div className="nsp-device-watermark" aria-hidden="true"><Logo size={154} width={154} height={154} /></div>
      <div className="nsp-device-sticker nsp-sticker-one"><span><Check size={14} /></span><div><b>Pix confirmado</b><small>Exemplo de notificação</small></div></div>
      <div className="nsp-device-sticker nsp-sticker-two"><span><QrCode size={16}/></span><div><b>QR Code gerado</b><small>Pronto para compartilhar</small></div></div>
      <div className="nsp-device-phone" aria-hidden="true">
        <div className="nsp-phone-island" />
        <div className="nsp-phone-status"><span>09:41</span><span>▰ ● ▰</span></div>
        <div className="nsp-phone-heading"><span className="nsp-phone-brand"><Logo size={23} width={23} height={23} /><b>NextSafePay</b></span><span aria-hidden="true">•••</span></div>
        <div className="nsp-phone-greeting">Tudo em um lugar.</div>
        <div className="nsp-phone-balance"><small>Saldo disponível</small><strong key={step} className="nsp-balance-tick">{money(balance)}</strong><span>Simulação de recebimentos</span>{step > 0 && <b key={`credit-${step}`} className="nsp-credit-entry">+ {money(payments[step - 1])}</b>}</div>
        <div className="nsp-phone-actions"><div><QrCode size={17}/><span>Gerar Pix</span></div><div><ShieldCheck size={17}/><span>Conta</span></div></div>
        <div className="nsp-phone-title">Movimentações <span>Ver todas ↗</span></div>
        <div className="nsp-phone-movement"><span><Check size={16}/></span><div>Pagamento confirmado<small>Exemplo de operação</small></div><b>+ R$ 49,90</b></div>
        <div className="nsp-phone-movement"><span><QrCode size={16}/></span><div>Cobrança gerada<small>Exemplo de operação</small></div><b>R$ 89,00</b></div>
        <div className="nsp-phone-homebar" />
      </div>
      <div className="nsp-stage-caption">VISUAL ILUSTRATIVO DO PAINEL</div>
    </div>
  )
}
