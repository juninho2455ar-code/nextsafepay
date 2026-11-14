import Link from 'next/link'
import { ArrowUpRight, Check, QrCode, Wallet } from 'lucide-react'

const steps = [
  { title: 'Crie a cobrança.', copy: 'Defina o valor e compartilhe o QR Code ou o Pix copia e cola.', icon: QrCode, detail: 'Cobrança gerada' },
  { title: 'Acompanhe o pagamento.', copy: 'Veja o status mudar após a validação da operação no servidor.', icon: Check, detail: 'Status confirmado' },
  { title: 'Confira o saldo.', copy: 'Consulte entradas, taxas e movimentações no painel.', icon: Wallet, detail: 'Registro no extrato' },
]

export function BlueScrollExperience() {
  return <section id="experiencia-pix" className="nsp-flow" aria-labelledby="nsp-flow-title">
    <div className="nsp-container">
      <div className="nsp-flow-intro"><span className="nsp-flow-label">PAGAMENTOS PIX / COMO FUNCIONA</span><h2 id="nsp-flow-title">Do primeiro Pix<br/><em>à última conferência.</em></h2><p>Um caminho claro para cobrar, confirmar e acompanhar cada operação.</p></div>
      <div className="nsp-flow-steps">{steps.map(({ title, copy, icon: Icon, detail }) => <article key={title}>
        <div className="nsp-flow-top"><span>PIX / NEXTSAFEPAY</span><Icon size={25} strokeWidth={1.5} aria-hidden="true" /></div>
        <div><h3>{title}</h3><p>{copy}</p></div>
        <span className="nsp-flow-detail"><span aria-hidden="true" />{detail}</span>
      </article>)}</div>
      <div className="nsp-flow-foot"><span>Interface ilustrativa. A confirmação real depende do processamento da transação.</span><Link href="/docs">Ver integração Pix <ArrowUpRight size={17} /></Link></div>
    </div>
  </section>
}
