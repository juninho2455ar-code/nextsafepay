import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react'
import '@/app/marketing.css'
import '@/app/editorial-redesign.css'

export type LegalSection = { id: string; title: string; content: ReactNode }

export function LegalPage({ title, description, date, sections }: { eyebrow: string; title: string; description: string; date: string; sections: LegalSection[] }) {
  return <main id="main-content" tabIndex={-1} className="nsp-site nsp-interior nsp-legal-page">
    <div className="nsp-container nsp-legal-back"><Link href="/central-legal"><ArrowLeft size={16} /> Central jurídica</Link></div>
    <header className="nsp-legal-hero"><div className="nsp-container">
      <div className="nsp-legal-kicker"><FileText size={17} aria-hidden="true" /> DOCUMENTO LEGAL <span aria-hidden="true">/</span> NEXTSAFEPAY</div>
      <h1>{title}</h1><p>{description}</p>
      <div className="nsp-legal-date"><span>Atualizado em {date}</span><span>{sections.length} seções</span></div>
    </div></header>
    <div className="nsp-container nsp-legal-layout">
      <nav className="nsp-legal-sidebar" aria-label="Sumário do documento"><b>SUMÁRIO</b>{sections.map((section, index) => <a href={`#${section.id}`} key={section.id}><span>{String(index + 1).padStart(2, '0')}</span>{section.title}</a>)}<Link className="nsp-legal-help" href="/suporte">Falar com o suporte <ArrowUpRight size={15} /></Link></nav>
      <div className="nsp-legal-content">{sections.map(section => <section id={section.id} key={section.id}><h2>{section.title}</h2>{section.content}</section>)}
        <div className="nsp-legal-bottom"><Link href="/central-legal">Todos os documentos</Link><Link href="/suporte">Contato <ArrowUpRight size={15} /></Link></div>
      </div>
    </div>
  </main>
}
