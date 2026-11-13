import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Code2, QrCode, ReceiptText, ShieldCheck } from 'lucide-react'
import '../marketing.css'
import '../brand-refinement.css'

export const metadata: Metadata = {
  title: 'Sobre a NextSafePay',
  description: 'Conheça a proposta da NextSafePay: cobranças Pix, consulta de transações e integração para negócios digitais.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <main id="main-content" tabIndex={-1} className="nsp-site nsp-interior">
      <section className="nsp-intro-hero"><div className="nsp-container"><h1>O pagamento termina.<br/><em>A operação continua.</em></h1><p>Por trás de uma cobrança existem status, taxas, conferência e decisões. A NextSafePay foi pensada para dar visibilidade a esse caminho.</p></div></section>
      <section className="nsp-intro-body"><div className="nsp-container"><div className="nsp-about-grid"><div><h2>Menos dúvida.<br/><em>Mais contexto.</em></h2></div><div className="nsp-about-copy"><p>Não basta gerar um QR Code. Quem recebe precisa saber se a cobrança foi confirmada, onde encontrá-la e quais valores estão disponíveis.</p><p>A NextSafePay reúne ferramentas para criar cobranças Pix, consultar movimentações e integrar pagamentos a sistemas próprios. A disponibilidade das operações depende das regras da conta e das provedoras envolvidas.</p><Link href="/signup" className="nsp-editorial-link">Conhecer o painel <ArrowUpRight size={17}/></Link></div></div><div className="nsp-about-list"><article><QrCode size={29}/><h3>Cobrar</h3><p>Crie uma cobrança Pix com valor definido e compartilhe o código com o cliente.</p></article><article><ReceiptText size={29}/><h3>Conferir</h3><p>Veja o status das transações e o histórico de entradas e saídas.</p></article><article><Code2 size={29}/><h3>Integrar</h3><p>Conecte sua aplicação às rotas de cobrança e consulta disponíveis na API.</p></article></div></div></section>
      <section className="nsp-intro-band"><div className="nsp-container"><h2>Clareza nas taxas.<br/><em>Responsabilidade na confirmação.</em></h2></div></section>
      <section className="nsp-intro-body"><div className="nsp-container nsp-about-grid"><div><h2>Sem promessa<br/><em>impossível.</em></h2></div><div className="nsp-about-copy"><p>Operações financeiras exigem controles. Por isso, pagamentos só devem ser considerados confirmados após a validação pelo sistema, e cada saque deve respeitar o saldo e a provedora de origem.</p><p>As tarifas aplicáveis são detalhadas na página de taxas e nas condições da sua conta. Se ocorrer alguma instabilidade, o status da operação deve ser conferido antes de qualquer nova tentativa.</p><Link href="/taxas" className="nsp-editorial-link">Entender as tarifas <ArrowRight size={17}/></Link><div style={{display:'flex',gap:12,alignItems:'center',marginTop:30,color:'#6e7792',fontSize:'.83rem'}}><ShieldCheck size={21}/> Informações de conta são acessíveis no painel autenticado.</div></div></div></section>
      <section className="nsp-about-quote"><div className="nsp-container"><h2>O Pix é rápido.<br/><em>Entender sua operação também deveria ser.</em></h2><Link href="/signup" className="nsp-button nsp-button-white">Criar minha conta <ArrowUpRight size={18}/></Link></div></section>
    </main>
  )
}
