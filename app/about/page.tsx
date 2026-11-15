import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Check, Code2, LifeBuoy, ReceiptText, ShieldCheck, Wallet } from 'lucide-react'
import { MarketingNav, MarketingFooter, SectionEyebrow } from '@/components/marketing-shell'
import { DashboardPreview, PixVisual, CodeVisual } from '@/components/marketing-visuals'
import { ScrollReveal } from '@/components/scroll-reveal'
import '../showcase.css'

export const metadata: Metadata = {
  title: 'Sobre a NextSafePay',
  description: 'Conheça a NextSafePay: uma plataforma para criar cobranças Pix, acompanhar movimentações e integrar pagamentos ao seu negócio.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return <main id="main-content" tabIndex={-1} className="sp-site sp-about"><ScrollReveal/><MarketingNav/>
    <section className="sp-about-hero"><div className="sp-about-mosaic" aria-hidden="true"/><div className="sp-wrap"><div className="sp-about-kicker"><Image src="/nextsafe-mark.png" alt="" width={46} height={46}/><span>NextSafePay</span></div><SectionEyebrow>SOBRE A PLATAFORMA</SectionEyebrow><h1>Um jeito mais claro<br/>de cuidar dos seus <em>pagamentos.</em></h1><p>Você cria a cobrança. A NextSafePay reúne o status, as movimentações e as ferramentas para acompanhar o que acontece depois.</p><div className="sp-about-hero-actions"><Link href="/signup" className="sp-pill-button sp-pill-white">Criar minha conta <span><ArrowUpRight size={17}/></span></Link><Link href="#como-funciona" className="sp-pill-button sp-pill-dark">Conheça a plataforma <span><ArrowUpRight size={17}/></span></Link></div></div></section>

    <section className="sp-about-statement sp-wrap"><SectionEyebrow>NOSSA PROPOSTA</SectionEyebrow><div><h2>Uma cobrança é mais do que um QR Code.</h2><p>Quem vende precisa saber o que foi pago, o que ainda está pendente e quanto está disponível. Criamos uma experiência em que essas respostas ficam perto de quem toma as decisões.</p></div></section>

    <section className="sp-about-panel sp-wrap"><DashboardPreview/><div className="sp-about-panel-copy"><span>O PAINEL</span><h2>Tudo em uma visão.</h2><p>Saldo, cobranças, extrato e links de pagamento em um espaço organizado para a rotina do seu negócio.</p><Link href="/signup">Conhecer o painel <ArrowUpRight size={17}/></Link></div></section>

    <section id="como-funciona" className="sp-section sp-about-steps sp-wrap"><SectionEyebrow>COMO FUNCIONA</SectionEyebrow><h2>Do Pix ao extrato.</h2><p className="sp-section-lede">Uma sequência simples para você saber onde cada operação está.</p><div className="sp-steps-grid"><article><span>01</span><div><Wallet size={23}/></div><h3>Crie</h3><p>Gere uma cobrança Pix com valor definido e compartilhe o QR Code ou o código copia e cola.</p></article><article><span>02</span><div><Check size={23}/></div><h3>Confirme</h3><p>Consulte o status da operação no painel. O pagamento só é confirmado após validação pelo sistema.</p></article><article><span>03</span><div><ReceiptText size={23}/></div><h3>Acompanhe</h3><p>Confira as movimentações, a tarifa aplicada e o saldo disponível antes de solicitar um saque.</p></article></div></section>

    <section className="sp-about-features sp-wrap"><article className="sp-about-feature"><PixVisual/><div><SectionEyebrow>RECEBIMENTO</SectionEyebrow><h2>Seu Pix, acompanhado.</h2><p>Visualize cada cobrança e consulte a confirmação sem depender apenas da mensagem exibida ao pagador.</p></div></article><article className="sp-about-feature"><CodeVisual/><div><SectionEyebrow>PARA DESENVOLVEDORES</SectionEyebrow><h2>Integre ao seu fluxo.</h2><p>Use as rotas da API para criar e consultar cobranças. Mantenha suas chaves protegidas no servidor.</p><Link href="/docs">Ver documentação <ArrowUpRight size={16}/></Link></div></article></section>

    <section className="sp-about-values sp-wrap"><SectionEyebrow>O QUE IMPORTA</SectionEyebrow><h2>Clareza em cada etapa.</h2><div className="sp-values-grid"><article><ShieldCheck size={25}/><h3>Status confiável</h3><p>Confira a confirmação de cada operação antes de considerar a venda concluída.</p></article><article><Code2 size={25}/><h3>Integração prática</h3><p>Documentação para conectar o Pix ao sistema que você já usa.</p></article><article><LifeBuoy size={25}/><h3>Suporte acessível</h3><p>Conte com os canais oficiais para tirar dúvidas sobre sua conta e suas transações.</p></article></div></section>

    <section className="sp-final sp-wrap"><div className="sp-final-mosaic" aria-hidden="true"/><div><SectionEyebrow>PRÓXIMO PASSO</SectionEyebrow><h2>Vamos começar?</h2><p>Crie sua conta e conheça a NextSafePay por dentro.</p><div><Link href="/signup" className="sp-pill-button sp-pill-white">Criar minha conta <span><ArrowUpRight size={18}/></span></Link><Link href="/suporte" className="sp-pill-button sp-pill-dark">Falar com suporte <span><LifeBuoy size={17}/></span></Link></div></div></section>
    <MarketingFooter/>
  </main>
}
