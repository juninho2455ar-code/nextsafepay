'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faXmark } from '@fortawesome/free-solid-svg-icons'
import { UserMenu } from './user-menu'
import { Logo } from './icons'
import { navItems as allNavItems } from '@/config/navbar'
import { usePublicPlans } from '@/hooks/usePublicPlans'

export function Navbar() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isMarketing = ['/', '/about', '/terms', '/central-legal', '/privacidade', '/politica-de-cookies', '/taxas', '/suporte'].includes(pathname || '') || !!pathname?.startsWith('/changelogs')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!isMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setIsMenuOpen(false); menuButton.current?.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isMenuOpen])
  const { hasPlans } = usePublicPlans()
  // "Preços" só aparece quando existe pelo menos um plano ativo
  const navItems = allNavItems.filter((item) => item.href !== '/pricing' || hasPlans)

  const isExternalLink = (href: string) => href.startsWith('http://') || href.startsWith('https://')

  const isChangelog = !!pathname?.startsWith('/changelogs')

  return (
    <header className={`py-4 sticky top-0 z-50 bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/85 border-b border-foreground/10 ${isMarketing ? 'ns-marketing-navbar' : ''} ${isChangelog ? 'ns-changelog-navbar' : ''}`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between w-full">
          {/* Logo - Left */}
          <div className="flex items-center flex-shrink-0">
            <Link href="/" aria-label="NextSafePay, início" className="flex items-center gap-2.5 ns-public-brand-link">
              <Logo size={38} width={38} height={38} />
              {isMarketing ? (
                <span className="ns-marketing-wordmark">NextSafePay</span>
              ) : (
                <div className="flex flex-col leading-[15px]">
                  <span className="text-foreground/90 font-normal font-sans text-[13px]">NextSafe</span>
                  <span className="text-foreground/60 font-normal font-sans text-[12px]">Pay</span>
                </div>
              )}
            </Link>
          </div>

          {/* Desktop Navigation - Center */}
          <nav aria-label="Navegação principal" className="hidden lg:flex items-center justify-center flex-1">
            <ul className="flex justify-center items-center gap-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                const external = isExternalLink(item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group relative font-normal text-[13px] flex gap-1 items-center justify-center py-2 px-4 rounded-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        isActive
                          ? 'text-foreground'
                          : 'text-foreground/75 hover:text-foreground hover:bg-foreground/10'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className={`pointer-events-none absolute -bottom-0.5 left-2 right-2 h-[1.5px] rounded-full origin-left transition-transform duration-200 ${
                        isActive ? 'bg-primary scale-x-100' : 'bg-primary/70 scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100'
                      }`} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right Side - User Menu & Mobile Menu */}
          <div className="flex items-center justify-end gap-4 flex-shrink-0">
            <div className="hidden lg:block">
              <UserMenu />
            </div>
            {isMarketing && <Link href="/signup" className="ns-home-header-cta">Criar conta <span aria-hidden="true">↗</span></Link>}

            {/* Mobile Menu Button */}
            <button
              ref={menuButton}
              type="button"
              aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={isMenuOpen}
              aria-controls="public-mobile-nav"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="lg:hidden flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg text-foreground active:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <FontAwesomeIcon icon={isMenuOpen ? faXmark : faBars} className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <nav id="public-mobile-nav" aria-label="Navegação móvel" className="lg:hidden border-t border-foreground/10 bg-background/95 backdrop-blur">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const external = isExternalLink(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex min-h-11 touch-manipulation items-center rounded-lg px-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isActive
                      ? 'text-primary'
                      : 'text-foreground/70 hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <div className="mt-2">
              <UserMenu />
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
