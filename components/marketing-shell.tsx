'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Moon, Sun } from 'lucide-react'
import { usePathname } from 'next/navigation'

const links = [
  { label: 'Produtos', href: '/#produtos' },
  { label: 'Taxas', href: '/#taxas' },
  { label: 'Integração', href: '/#integracao' },
  { label: 'Sobre', href: '/about' },
  { label: 'Atualizações', href: '/changelogs' },
]

export function MarketingNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [light, setLight] = useState(false)
  useEffect(() => {
    document.documentElement.classList.toggle('sp-light-mode', light)
    return () => document.documentElement.classList.remove('sp-light-mode')
  }, [light])
  return <div className="sp-nav-outer">
    <nav className="sp-nav" aria-label="Navegação principal">
      <Link href="/" className="sp-brand" onClick={() => setOpen(false)}><Image src="/nextsafe-mark.png" alt="" width={36} height={36} priority /><span>NextSafePay</span></Link>
      <div className="sp-nav-links">{links.map(link => <Link key={link.label} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>)}</div>
      <div className="sp-nav-actions"><button type="button" className="sp-icon-button" aria-label={light ? 'Usar visual escuro' : 'Usar visual claro'} onClick={() => setLight(!light)}>{light ? <Moon size={18}/> : <Sun size={18}/>}</button><Link href="/login" className="sp-nav-login">Entrar</Link><Link href="/signup" className="sp-nav-signup">Criar conta <ArrowUpRight size={16}/></Link><button type="button" className="sp-icon-button sp-menu-toggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(!open)}><span className="sp-menu-strokes" aria-hidden="true"><i/><i/><i/></span></button></div>
    </nav>
    {open && <div className="sp-mobile-menu">{links.map(link => <Link key={link.label} href={link.href} onClick={() => setOpen(false)}>{link.label}<ArrowUpRight size={15}/></Link>)}<Link href="/docs" onClick={() => setOpen(false)}>Documentação<ArrowUpRight size={15}/></Link><div className="sp-mobile-menu-actions"><Link href="/login" onClick={() => setOpen(false)}>Entrar</Link><Link href="/signup" onClick={() => setOpen(false)}>Criar conta</Link></div></div>}
  </div>
}

const columns = [
  { title: 'CONTA', links: [['Entrar', '/login'], ['Criar conta', '/signup'], ['Painel', '/dashboard']] },
  { title: 'SUPORTE', links: [['Central de suporte', '/suporte'], ['Perguntas frequentes', '/#perguntas'], ['Contato', 'mailto:suporte@nextsafepay.online']] },
  { title: 'PRODUTOS', links: [['Cobrança Pix', '/#produtos'], ['Links de pagamento', '/#produtos'], ['Extrato', '/dashboard/transactions']] },
  { title: 'SOBRE', links: [['Nossa proposta', '/about'], ['Taxas', '/taxas'], ['Atualizações', '/changelogs']] },
  { title: 'INTEGRAÇÃO', links: [['Documentação', '/docs'], ['API', '/docs/introducao/visao-geral'], ['Webhooks', '/docs/introducao/webhooks']] },
  { title: 'LEGAL', links: [['Termos', '/terms'], ['Privacidade', '/privacidade'], ['Cookies', '/politica-de-cookies']] },
]

export function MarketingFooter() {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)')
    const update = () => setMobile(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return <footer className="sp-footer"><div className="sp-wrap"><div className="sp-footer-top"><div><Link href="/" className="sp-brand"><Image src="/nextsafe-mark.png" alt="" width={43} height={43}/><span>NextSafePay</span></Link><p>Cobranças Pix, movimentações e integração em um só lugar.</p></div><Link href="/suporte" className="sp-footer-contact">Falar com o suporte <ArrowUpRight size={17}/></Link></div><div className="sp-footer-columns">{columns.map(column => <div className="sp-footer-column" key={column.title}><details key={mobile ? 'mobile' : 'desktop'} open={!mobile}><summary>{column.title}<ChevronDown size={16}/></summary><div>{column.links.map(([label, href]) => href.startsWith('mailto:') ? <a href={href} key={label}>{label}</a> : <Link href={href} key={label}>{label}</Link>)}</div></details></div>)}</div><div className="sp-footer-bottom"><span>© {new Date().getFullYear()} NextSafePay</span><span>Pagamentos Pix para o seu negócio.</span></div></div></footer>
}

export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return <div className="sp-eyebrow"><span/>{children}<span/></div>
}
