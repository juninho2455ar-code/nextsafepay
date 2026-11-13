import type { Metadata } from 'next'
import { Mail, MessageSquareText, ShieldCheck } from 'lucide-react'
import { SUPPORT_EMAIL } from '@/lib/site-info'
import { DiscordSupportLink } from '@/components/discord-support-link'
import '../marketing.css'
import '../brand-refinement.css'

export const metadata: Metadata = {
  title: 'Suporte e Contato | NextSafePay',
  description: 'Dúvidas sobre conta, Pix, saques e integrações? Entre em contato com a NextSafePay.',
  alternates: { canonical: '/suporte' },
}
export default function SupportPage() {
  return <main id="main-content" tabIndex={-1} className="nsp-site nsp-interior nsp-extra-public"><header className="nsp-legal-hero"><div className="nsp-container"><h1>Tem uma dúvida?<br/><em>Fale com a gente.</em></h1><p>Conta, transações Pix, taxas, integração. Escolha um canal oficial e descreva o que aconteceu, sem compartilhar credenciais.</p></div></header><div className="nsp-container nsp-extra-content"><div className="nsp-support-grid"><section><Mail size={27}/><span className="nsp-support-category">E-MAIL</span><h2>Por escrito,<br/>com contexto.</h2><p>Ideal para dúvidas de conta, acesso e registros de operações.</p><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></section><section><MessageSquareText size={27}/><span className="nsp-support-category">COMUNIDADE</span><h2>Suporte<br/>no Discord.</h2><p>Acesse o servidor de suporte se ele estiver habilitado nos canais oficiais.</p><DiscordSupportLink /></section></div><p className="nsp-support-warning"><ShieldCheck size={18}/> Nunca envie senha, PIN de saque ou chave de API por e-mail, Discord ou mensagens.</p></div></main>
}
