import Link from 'next/link'
import type { ReactNode } from 'react'
import '@/app/marketing.css'

type LegalSection = { id: string; title: string; content: ReactNode }

export function LegalPage({title, description, date, sections}: {eyebrow:string; title:string; description:string; date:string; sections:LegalSection[]}) {
  return <main id="main-content" tabIndex={-1} className="nsp-site nsp-interior">
    <header className="nsp-legal-hero"><div className="nsp-container"><h1>{title}</h1><p>{description}</p><div className="nsp-legal-date"><span>Última atualização: {date}</span><span>NextSafePay</span></div></div></header>
    <div className="nsp-container nsp-legal-layout"><nav className="nsp-legal-sidebar" aria-label="Nesta página"><b>ÍNDICE</b>{sections.map(s=><a href={`#${s.id}`} key={s.id}>{s.title}</a>)}<Link href="/suporte">Falar com o suporte ↗</Link></nav><div className="nsp-legal-content">{sections.map(s=><section id={s.id} key={s.id}><h2>{s.title}</h2>{s.content}</section>)}<div className="nsp-legal-bottom"><Link href="/terms">Termos de Uso</Link><Link href="/privacidade">Privacidade</Link><Link href="/politica-de-cookies">Cookies</Link><Link href="/suporte">Contato</Link></div></div></div>
  </main>
}
