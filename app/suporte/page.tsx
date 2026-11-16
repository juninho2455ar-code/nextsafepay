import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, LifeBuoy, Mail, MessageSquareText, ShieldCheck } from 'lucide-react'
import { SUPPORT_EMAIL } from '@/lib/site-info'
import { DiscordSupportLink } from '@/components/discord-support-link'
import { MarketingNav, MarketingFooter, SectionEyebrow } from '@/components/marketing-shell'
import { ScrollReveal } from '@/components/scroll-reveal'
import '../showcase.css'

export const metadata: Metadata = {
  title: 'Suporte e Contato | NextSafePay',
  description: 'Dúvidas sobre conta, Pix, saques e integrações? Entre em contato com a NextSafePay.',
  alternates: { canonical: '/suporte' },
}

export default function SupportPage() {
  return <main id="main-content" tabIndex={-1} className="sp-site sp-support-page">
    <ScrollReveal/><MarketingNav/>
    <section className="sp-support-hero sp-wrap">
      <div className="sp-support-orbit" aria-hidden="true"/><SectionEyebrow>ESTAMOS POR AQUI</SectionEyebrow>
      <div className="sp-support-icon"><LifeBuoy size={25}/></div>
      <h1>Vamos resolver<br/>isso <em>com você.</em></h1>
      <p>Escolha o canal que funciona melhor. Conte o que aconteceu e nossa equipe consegue orientar você com mais contexto.</p>
    </section>
    <section className="sp-support-options sp-wrap">
      <article className="sp-support-card"><div className="sp-support-card-icon"><Mail size={22}/></div><span>POR E-MAIL</span><h2>Uma conversa<br/>com contexto.</h2><p>Para dúvidas sobre sua conta, acesso, pagamentos ou registros de operações.</p><a href={`mailto:${SUPPORT_EMAIL}`}>Enviar e-mail <ArrowUpRight size={16}/></a><small>{SUPPORT_EMAIL}</small></article>
      <article className="sp-support-card sp-support-card-featured"><div className="sp-support-card-icon"><MessageSquareText size={22}/></div><span>COMUNIDADE</span><h2>Fale com o<br/>suporte no Discord.</h2><p>Acesse o canal oficial da comunidade para conversar com a equipe de suporte.</p><DiscordSupportLink/><small>Use somente o convite divulgado nos canais oficiais.</small></article>
    </section>
    <section className="sp-support-safety sp-wrap"><ShieldCheck size={20}/><div><h3>Proteja os dados da sua conta</h3><p>Nunca envie senha, PIN de saque ou chave de API por e-mail, Discord ou mensagens.</p></div><Link href="/docs">Ver documentação <ArrowUpRight size={15}/></Link></section>
    <MarketingFooter/>
  </main>
}
