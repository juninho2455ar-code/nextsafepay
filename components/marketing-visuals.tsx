import Image from 'next/image'
import { Activity, ArrowLeftRight, ArrowUpRight, Check, Eye, LayoutGrid, Link2, ReceiptText, Send, Settings2, Wallet, Zap } from 'lucide-react'

export function DashboardPreview() {
  const metrics = [
    ['Volume total', 'R$ 0,00', '— vs 7 dias antes'],
    ['Taxa de aprovação', '0,0%', '— vs 7 dias antes'],
    ['Ticket médio', 'R$ 0,00', '— vs 7 dias antes'],
    ['Custo total', 'R$ 0,00', '0,0% do volume'],
  ]
  return <div className="sp-dashboard-frame" aria-label="Demonstração visual do painel NextSafePay, com dados de exemplo zerados">
    <div className="sp-dashboard-browser"><span/><span/><span/><b>painel.nextsafepay.online/dashboard</b></div>
    <div className="sp-dashboard-content">
      <aside className="sp-preview-side"><div className="sp-preview-brand"><Image src="/nextsafe-mark.png" alt="" width={25} height={25}/> NextSafePay</div><div className="sp-preview-selected"><LayoutGrid size={13}/> Dashboard</div><div><Wallet size={13}/> Cobranças</div><div><Zap size={13}/> Gerar Pix</div><div><Link2 size={13}/> Links de pagamento</div><div><Activity size={13}/> Financeiro</div><div><Settings2 size={13}/> Configurações</div></aside>
      <div className="sp-preview-main">
        <div className="sp-preview-toolbar"><strong>Dashboard</strong><span>Demonstração visual <i/></span></div>
        <div className="sp-preview-wallet"><small>SALDO DISPONÍVEL <Eye size={11}/></small><strong>R$ 0,00</strong><div className="sp-preview-wallet-actions"><span><Zap size={12}/> Gerar Pix</span><span><ArrowLeftRight size={12}/> Transferir</span><span><ReceiptText size={12}/> Recebíveis</span><span className="sp-preview-action-primary">Sacar <ArrowUpRight size={12}/></span></div></div>
        <div className="sp-preview-activation"><span>0 de 4 passos da ativação</span><b>0%</b><span>Configurar chave Pix</span><div/></div>
        <div className="sp-preview-performance"><h3>Desempenho <small><i/> Atualizado agora</small></h3><div><span>Hoje</span><b>7 dias</b><span>30 dias</span><span>Este mês</span></div></div>
        <div className="sp-preview-metric-grid">{metrics.map(([label,value,detail])=><div className="sp-preview-metric" key={label}><small>{label}</small><strong>{value}</strong><span>{detail}</span></div>)}</div>
        <div className="sp-preview-volume"><div><b>Volume</b><small>― Pix &nbsp;&nbsp; ┄ período anterior</small></div><div className="sp-preview-volume-chart"><span>4</span><span>3</span><span>2</span><span>1</span><span>0</span><i/></div></div>
      </div>
    </div>
  </div>
}

export function PixVisual() {
  return <div className="sp-card-art sp-pix-art"><div className="sp-pix-orbit orbit-one"/><div className="sp-pix-orbit orbit-two"/><div className="sp-pix-orbit orbit-three"/><div className="sp-pix-notification"><span className="sp-pix-symbol">✦</span><div><b>Pix recebido</b><small>Atualização da cobrança</small></div><strong>+ R$ 89,00</strong></div><div className="sp-pix-notification sp-pix-back"><span className="sp-pix-symbol">✦</span><div><b>Pix recebido</b><small>Confirmação no painel</small></div><strong>+ R$ 249,00</strong></div></div>
}

export function WithdrawVisual() {
  return <div className="sp-card-art sp-withdraw-art"><div className="sp-withdraw-line"/><div className="sp-withdraw-check"><Check size={17}/></div><div className="sp-withdraw-steps"><span><Check size={15}/> Solicitação</span><span><Check size={15}/> Processamento</span><span><Send size={15}/> Saque acompanhado</span></div><div className="sp-withdraw-shape one"/><div className="sp-withdraw-shape two"/></div>
}

export function CheckoutVisual() {
  return <div className="sp-card-art sp-checkout-art"><div className="sp-checkout-window"><div className="sp-checkout-top"><i/><i/><i/><span>checkout.nextsafepay.online</span></div><div className="sp-checkout-content"><div><b>Seu pedido</b><small>Cobrança Pix</small></div><strong>R$ 49,90</strong><div className="sp-checkout-qr sp-checkout-qr-label"><Zap size={21}/><small>QR Pix gerado para cada cobrança real</small></div><div className="sp-checkout-pill"><Zap size={14}/> Pagar com Pix</div></div></div></div>
}

export function CodeVisual() {
  return <div className="sp-code-art"><div className="sp-code-window"><div className="sp-code-title"><span><i/><i/><i/></span><small>Exemplo de integração</small><em>API</em></div><pre><code><span className="sp-code-comment">// Crie uma cobrança Pix</span>{'\n'}<span className="sp-code-method">POST</span> /v1/payment/create{'\n'}<span className="sp-code-comment">X-API-Key: sua_chave</span>{'\n\n'}{'{'}{'\n'}  <span className="sp-code-key">"value"</span>: <span className="sp-code-value">49.90</span>,{'\n'}  <span className="sp-code-key">"description"</span>: <span className="sp-code-value">"Pedido"</span>{'\n'}{'}'}</code></pre></div></div>
}
