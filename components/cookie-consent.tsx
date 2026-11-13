'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Cookie, X } from 'lucide-react'
import './cookie-consent.css'

export type CookieChoice = 'essentials' | 'analytics'
export const COOKIE_KEY = 'nsp_cookie_choice_v1'
const EVENT_NAME = 'nextsafe:cookie-choice'
const OPEN_NAME = 'nextsafe:open-cookies'

function currentChoice(): CookieChoice | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = window.localStorage.getItem(COOKIE_KEY)
    return stored === 'analytics' || stored === 'essentials' ? stored : null
  } catch { return null }
}

export function CookieConsent() {
  const [ready, setReady] = useState(false)
  const [choice, setChoice] = useState<CookieChoice | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const stored = currentChoice()
    setChoice(stored)
    setOpen(!stored)
    setReady(true)
    const show = () => setOpen(true)
    window.addEventListener(OPEN_NAME, show)
    return () => window.removeEventListener(OPEN_NAME, show)
  }, [])

  function save(value: CookieChoice) {
    const wasAnalytics = currentChoice() === 'analytics'
    try { window.localStorage.setItem(COOKIE_KEY, value) } catch { /* preferências podem ser bloqueadas pelo navegador */ }
    setChoice(value)
    setOpen(false)
    window.dispatchEvent(new Event(EVENT_NAME))
    // Scripts já carregados não podem ser garantidamente retirados sem atualizar a página.
    if (wasAnalytics && value === 'essentials') window.location.reload()
  }

  if (!ready || !open) return null
  return (
    <aside className="nsp-cookie-consent" aria-label="Preferências de cookies" role="dialog" aria-modal="false">
      <div className="nsp-cookie-head"><span><Cookie size={18}/> Privacidade no seu controle</span>{choice && <button type="button" onClick={() => setOpen(false)} aria-label="Fechar preferências de cookies"><X size={19}/></button>}</div>
      <p>Usamos tecnologias essenciais para a conta funcionar. Com sua autorização, também podemos ativar medição de acesso para melhorar o site. <Link href="/politica-de-cookies">Leia a Política de Cookies</Link>.</p>
      <div className="nsp-cookie-options"><div><strong>Essenciais</strong><small>Necessários para segurança e funcionamento</small></div><span className="nsp-cookie-locked">Sempre ativos</span></div>
      <div className="nsp-cookie-actions"><button type="button" className="nsp-cookie-essential" onClick={() => save('essentials')}>Somente essenciais</button><button type="button" className="nsp-cookie-accept" onClick={() => save('analytics')}>Aceitar analíticos</button></div>
    </aside>
  )
}

export function CookieSettingsButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_NAME))} className="nsp-cookie-settings-button">Gerenciar preferências de cookies</button>
}

export function readCookieConsent(): CookieChoice | null { return currentChoice() }
export const COOKIE_CHANGE_EVENT = EVENT_NAME
