import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Cookie, FileText, ShieldCheck } from 'lucide-react'
import '../marketing.css'
import '../editorial-redesign.css'

export const metadata: Metadata = {
  title: 'Central jurídica | NextSafePay',
  description: 'Consulte os termos de uso, a política de privacidade e a política de cookies da NextSafePay.',
  alternates: { canonical: '/central-legal' },
}

const documents = [
  { title: 'Termos de Uso', description: 'Condições de cadastro, cobranças Pix, saldo, saques e uso da plataforma.', href: '/terms', icon: FileText, label: 'TERMOS / 01' },
  { title: 'Política de Privacidade', description: 'Como tratamos informações pessoais e transacionais para operar o serviço.', href: '/privacidade', icon: ShieldCheck, label: 'DADOS / 02' },
  { title: 'Política de Cookies', description: 'Uso de cookies e recursos de armazenamento necessários para a experiência.', href: '/politica-de-cookies', icon: Cookie, label: 'NAVEGAÇÃO / 03' },
]

export default function LegalHub() {
  return <main id="main-content" tabIndex={-1} className="nsp-site nsp-legal-page nsp-legal-hub">
    <header className="nsp-container nsp-hub-hero"><span className="nsp-legal-kicker">NEXTSAFEPAY <span aria-hidden="true">/</span> CENTRAL JURÍDICA</span><h1>Regras claras.<br /><em>Consulta simples.</em></h1><p>Os documentos que explicam como a NextSafePay funciona, quais dados são usados e o que esperar ao receber por Pix.</p></header>
    <div className="nsp-container nsp-hub-list" aria-label="Documentos disponíveis">{documents.map(({ title, description, href, icon: Icon, label }) => <Link href={href} key={href} className="nsp-hub-item"><div className="nsp-hub-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></div><div><span>{label}</span><h2>{title}</h2><p>{description}</p></div><ArrowUpRight className="nsp-hub-arrow" size={22} aria-hidden="true" /></Link>)}</div>
    <div className="nsp-container nsp-hub-contact"><span>PRECISA DE AJUDA?</span><p>Se algum ponto não estiver claro, fale com nosso suporte.</p><Link href="/suporte">Entrar em contato <ArrowUpRight size={16} /></Link></div>
  </main>
}
