import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Check, Code2, Copy, LifeBuoy, LockKeyhole, ReceiptText, ShieldCheck, Wallet } from 'lucide-react'
import { DashboardPreview, PixVisual, WithdrawVisual, CheckoutVisual, CodeVisual } from '@/components/marketing-visuals'
import { MarketingNav, MarketingFooter, SectionEyebrow } from '@/components/marketing-shell'
import { MarketingFees } from '@/components/marketing-fees'
import { ScrollReveal } from '@/components/scroll-reveal'
import ScrollExpand from '@/components/react-bits/ScrollExpand'
import TrueFocus from '@/components/react-bits/TrueFocus'
import './showcase.css'
import './home-polish.css'

export const metadata: Metadata = {
  title: 'NextSafePay | Pix e gestão de pagamentos para o seu negócio',
  description: 'Receba por Pix, crie links de pagamento e acompanhe cada movimentação. Conheça a NextSafePay.',
  alternates: { canonical: '/' },
  openGraph: { title: 'NextSafePay | Seu Pix, mais claro', description: 'Cobranças Pix, extrato e integração em uma plataforma para o seu negócio.', images: [{ url: '/nextsafe-social-banner.png', width: 1536, height: 807 }] },
}

const faqs = [
  ['Tem mensalidade?', 'Não há mensalidade para manter a conta. As tarifas são aplicadas conforme a operação e as condições da sua conta.'],
  ['Aceita cartão ou boleto?', 'Atualmente, a NextSafePay trabalha com pagamentos Pix.'],
  ['Como sei se o Pix foi pago?', 'Consulte o status da cobrança no painel ou pela API. A confirmação depende da validação da operação no servidor.'],
  ['Posso integrar ao meu site?', 'Sim. A documentação apresenta as rotas de criação e consulta de cobranças. Guarde suas credenciais no servidor.'],
  ['Como funcionam os saques?', 'O saque depende do saldo disponível, da origem do pagamento e das regras aplicáveis à sua conta.'],
]

export default function Home() {
  return <main id="main-content" tabIndex={-1} className="sp-site sp-home"><ScrollReveal/><MarketingNav/>
    <section className="sp-hero" aria-labelledby="sp-home-title"><div className="sp-hero-mosaic" aria-hidden="true"/><div className="sp-wrap sp-hero-inner"><div className="sp-hero-copy"><span className="sp-hero-pill"><span/> NEXTSAFE PAYMENTS</span><h1 id="sp-home-title">Pix para vender.<br/>Clareza para crescer<span className="sp-hero-dot">.</span></h1><p>Crie cobranças, acompanhe confirmações e entenda cada movimentação em um só painel.</p><div className="sp-hero-points"><span><Check size={16}/> Sem mensalidade</span><span><Check size={16}/> Cobranças Pix</span><span><Check size={16}/> Integração por API</span></div><div className="sp-hero-actions"><Link href="/signup" className="sp-pill-button sp-pill-white">Começar agora <span><ArrowUpRight size={18}/></span></Link><Link href="#produtos" className="sp-pill-button sp-pill-dark">Explorar recursos <span><ArrowUpRight size={17}/></span></Link></div></div><DashboardPreview/></div></section>

    <section id="produtos" className="sp-section sp-products sp-wrap" aria-labelledby="sp-products-title"><SectionEyebrow>PRODUTOS</SectionEyebrow><h2 id="sp-products-title">Do QR Code ao saldo, tudo mais claro.</h2><p className="sp-section-lede">Compartilhe a cobrança, confira o pagamento e acompanhe o dinheiro que entrou.</p><div className="sp-products-grid"><article className="sp-product-card"><PixVisual/><div className="sp-product-copy"><div className="sp-product-icon"><Wallet size={19}/></div><h3>Receba por Pix</h3><p>Gere cobranças e acompanhe a confirmação de cada pagamento no painel.</p></div></article><article className="sp-product-card"><WithdrawVisual/><div className="sp-product-copy"><div className="sp-product-icon"><ReceiptText size={19}/></div><h3>Saques e extrato</h3><p>Consulte saldo, taxas e movimentações antes de solicitar um saque.</p></div></article><article className="sp-product-card"><CheckoutVisual/><div className="sp-product-copy"><div className="sp-product-icon"><Copy size={19}/></div><h3>Links de pagamento</h3><p>Compartilhe uma página de cobrança Pix com o seu cliente e confira o resultado.</p></div></article></div></section>

    <MarketingFees/>
    <section className="sp-scroll-stage" aria-label="Painel da NextSafePay" data-reveal="scale"><ScrollExpand src="/nextsafe-home-hero.png" alt="Prévia do painel de pagamentos NextSafePay" title="Acompanhe o Pix em cada etapa." scrollHint="Role para explorar" useWindowScroll startWidth={75} startHeight={72} startRadius={32} mediaZoom={1.1} overlayScrim={0.35}><div className="sp-scroll-message"><h2>Cobrou. Confirmou. Conferiu.</h2><p>Veja cada etapa do Pix em um painel feito para trabalhar com você.</p><Link href="/signup" className="sp-pill-button sp-pill-white">Criar conta <span><ArrowUpRight size={17}/></span></Link></div></ScrollExpand></section>

    <section id="integracao" className="sp-section sp-integration sp-wrap" aria-labelledby="sp-integrate-title"><SectionEyebrow>RECURSOS</SectionEyebrow><h2 id="sp-integrate-title">O Pix também cabe no seu sistema.</h2><p className="sp-section-lede">Conecte cobranças e consultas ao seu fluxo com a API da NextSafePay.</p><div className="sp-resource-grid"><article className="sp-resource-card"><CodeVisual/><div className="sp-resource-copy"><h3>Documentação da API</h3><p>Rotas de cobrança e consulta, autenticação e respostas explicadas para quem vai integrar.</p><Link href="/docs">Abrir documentação <ArrowUpRight size={17}/></Link></div></article><article className="sp-resource-card"><div className="sp-webhook-art"><div className="sp-webhook-line"/><div><Code2 size={19}/><span>Seu sistema</span></div><div><ShieldCheck size={19}/><span>Eventos de pagamento</span></div><div><Check size={19}/><span>Status atualizado</span></div></div><div className="sp-resource-copy"><h3>Atualizações no seu sistema</h3><p>Acompanhe eventos de pagamento e confira o status da operação antes de atualizar seus pedidos.</p><Link href="/docs/introducao/webhooks">Entender os webhooks <ArrowUpRight size={17}/></Link></div></article></div></section>

    <section className="sp-why sp-wrap" aria-labelledby="sp-why-title"><div><SectionEyebrow>POR QUE A NEXTSAFE</SectionEyebrow><div className="sp-focus-line"><TrueFocus sentence="Receba Acompanhe Cresça" manualMode={false} focusStyle="brackets" easing="smooth" order="sequential" blurAmount={3} focusScale={1} unfocusedOpacity={0.8} borderColor="#55bdb5" cornerSize={12} borderWidth={2} animationDuration={0.5} pauseBetweenAnimations={1}/></div><h2 id="sp-why-title">Menos suposição.<br/>Mais informação.</h2><p>Uma cobrança só termina quando o status foi confirmado. O painel reúne o que importa para você conferir antes de agir.</p><Link href="/about">Conheça a NextSafePay <ArrowUpRight size={17}/></Link></div><div className="sp-why-list"><article><span><ShieldCheck size={21}/></span><div><h3>Confirmação com contexto</h3><p>Acompanhe o status da operação no sistema.</p></div></article><article><span><LockKeyhole size={21}/></span><div><h3>Controle da conta</h3><p>Credenciais e configurações sob o seu acesso.</p></div></article><article><span><LifeBuoy size={21}/></span><div><h3>Ajuda quando precisar</h3><p>Atendimento pelos canais oficiais de suporte.</p></div></article></div></section>

    <section id="perguntas" className="sp-section sp-faq sp-wrap"><SectionEyebrow>DÚVIDAS</SectionEyebrow><h2>Perguntas frequentes</h2><div className="sp-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>

    <section className="sp-final sp-wrap"><div className="sp-final-mosaic" aria-hidden="true"/><div><SectionEyebrow>COMECE AGORA</SectionEyebrow><h2>Pronto para receber com mais clareza?</h2><p>Crie sua conta, gere a primeira cobrança e acompanhe o resultado no painel.</p><div><Link href="/signup" className="sp-pill-button sp-pill-white">Criar minha conta <span><ArrowUpRight size={18}/></span></Link><Link href="/suporte" className="sp-pill-button sp-pill-dark">Falar com suporte <span><LifeBuoy size={17}/></span></Link></div></div></section>
    <MarketingFooter/>
  </main>
}
