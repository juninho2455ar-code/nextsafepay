'use client'

import Link from 'next/link'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faApple } from '@fortawesome/free-brands-svg-icons'
import type { ReactNode } from 'react'
import './auth-shell.css'

export function AuthShell({ children, mode }: { children: ReactNode; mode: 'login' | 'signup' }) {
  return <div className="ns-auth">
    <aside className="ns-auth-story">
      <div className="ns-auth-story-top"><Link href="/" className="ns-auth-brand"><Image src="/nextsafe-mark.png" alt="" width={38} height={38} /> NextSafePay</Link><Link href="/" className="ns-auth-back">Voltar ao site</Link></div>
      <div className="ns-auth-story-bottom"><span className="ns-auth-eyebrow">UMA FORMA MAIS SIMPLES DE RECEBER</span><h1>Seu dinheiro em movimento. Seu negócio no controle.</h1><p>Crie cobranças Pix, acompanhe cada pagamento e tenha uma visão clara do que acontece com suas vendas.</p></div>
      <div className="ns-auth-orbit ns-auth-orbit-one"/><div className="ns-auth-orbit ns-auth-orbit-two"/><div className="ns-auth-glow"/>
    </aside>
    <main id="main-content" className="ns-auth-main"><div className="ns-auth-mobile-brand"><Link href="/"><Image src="/nextsafe-mark.png" alt="" width={31} height={31}/> NextSafePay</Link><Link href="/">Voltar</Link></div><div className="ns-auth-content" key={mode}>{children}</div><p className="ns-auth-fine">© NextSafePay · Pagamentos Pix para o seu negócio</p></main>
  </div>
}

export function SocialSoon() {
  return <div className="ns-auth-socials"><button type="button" disabled title="Em breve"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.16C1.43 8.55 1 10.22 1 12s.43 3.45 1.16 4.93l3.68-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.16 7.07l3.68 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg> Google <small>Em breve</small></button><button type="button" disabled title="Em breve"><FontAwesomeIcon icon={faApple} className="ns-apple"/> Apple <small>Em breve</small></button></div>
}
