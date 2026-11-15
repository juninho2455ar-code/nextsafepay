import Image from 'next/image'
import { Activity, Check, CreditCard, LayoutGrid, Link2, Send, Settings2, Wallet, Zap } from 'lucide-react'

export function DashboardPreview() {
  return <div className="sp-dashboard-frame" aria-label="Prévia ilustrativa do painel NextSafePay">
    <div className="sp-dashboard-browser"><span/><span/><span/><b>painel.nextsafepay.online</b></div>
    <div className="sp-dashboard-content"><aside className="sp-preview-side"><div className="sp-preview-brand"><Image src="/nextsafe-mark.png" alt="" width={25} height={25}/> NextSafePay</div><div className="sp-preview-selected"><LayoutGrid size={13}/> Dashboard</div><div><Wallet size={13}/> Cobranças</div><div><Link2 size={13}/> Links</div><div><Activity size={13}/> Financeiro</div><div><Settings2 size={13}/> Configurações</div></aside><div className="sp-preview-main"><div className="sp-preview-toolbar"><strong>Visão geral</strong><span>Prévia ilustrativa <i/></span></div><div className="sp-preview-grid"><div className="sp-preview-card sp-preview-balance"><small>Saldo disponível</small><strong>R$ 0,00</strong><span>Seus recebimentos, em um só lugar.</span></div><div className="sp-preview-card"><small>Recebido / Sacado</small><div className="sp-preview-two"><strong>R$ 0,00</strong><strong>R$ 0,00</strong></div><span>Acompanhe cada movimentação.</span></div><div className="sp-preview-card sp-preview-kpis"><small>Transações</small><strong>0</strong><span>Informações organizadas.</span></div><div className="sp-preview-card sp-preview-chart"><div className="sp-preview-chart-head"><div><b>Desempenho</b><span>Volume das cobranças</span></div><small>Últimos 7 dias</small></div><div className="sp-chart-bars">{[20,31,25,48,36,59,41].map((h,i)=><div key={i}><span style={{height:`${h}%`}}/><small>{['S','T','Q','Q','S','S','D'][i]}</small></div>)}</div></div><div className="sp-preview-card sp-preview-ring"><small>Acompanhamento</small><div><span>Pix</span></div><b>Do primeiro QR ao extrato.</b></div></div></div></div>
  </div>
}

export function PixVisual() {
  return <div className="sp-card-art sp-pix-art"><div className="sp-pix-orbit orbit-one"/><div className="sp-pix-orbit orbit-two"/><div className="sp-pix-orbit orbit-three"/><div className="sp-pix-notification"><span className="sp-pix-symbol">✦</span><div><b>Pix recebido</b><small>Atualização da cobrança</small></div><strong>+ R$ 89,00</strong></div><div className="sp-pix-notification sp-pix-back"><span className="sp-pix-symbol">✦</span><div><b>Pix recebido</b><small>Confirmação no painel</small></div><strong>+ R$ 249,00</strong></div></div>
}

export function WithdrawVisual() {
  return <div className="sp-card-art sp-withdraw-art"><div className="sp-withdraw-line"/><div className="sp-withdraw-check"><Check size={17}/></div><div className="sp-withdraw-steps"><span><Check size={15}/> Solicitação</span><span><Check size={15}/> Processamento</span><span><Send size={15}/> Saque acompanhado</span></div><div className="sp-withdraw-shape one"/><div className="sp-withdraw-shape two"/></div>
}

export function CheckoutVisual() {
  return <div className="sp-card-art sp-checkout-art"><div className="sp-checkout-window"><div className="sp-checkout-top"><i/><i/><i/><span>checkout.nextsafepay.online</span></div><div className="sp-checkout-content"><div><b>Seu pedido</b><small>Cobrança Pix</small></div><strong>R$ 49,90</strong><div className="sp-checkout-qr"><span/><span/><span/><span/><span/><span/><span/><span/><span/></div><div className="sp-checkout-pill"><Zap size={14}/> Pagar com Pix</div></div></div></div>
}

export function CodeVisual() {
  return <div className="sp-code-art"><div className="sp-code-window"><div className="sp-code-title"><span><i/><i/><i/></span><small>Exemplo de integração</small><em>API</em></div><pre><code><span className="sp-code-comment">// Crie uma cobrança Pix</span>{'\n'}<span className="sp-code-method">POST</span> /v1/payment/create{'\n'}<span className="sp-code-comment">X-API-Key: sua_chave</span>{'\n\n'}{'{'}{'\n'}  <span className="sp-code-key">"value"</span>: <span className="sp-code-value">49.90</span>,{'\n'}  <span className="sp-code-key">"description"</span>: <span className="sp-code-value">"Pedido"</span>{'\n'}{'}'}</code></pre></div></div>
}
