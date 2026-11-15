'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faExternalLink } from '@fortawesome/free-solid-svg-icons'
import { faYoutube, faInstagram, faDiscord, faTelegram, faTiktok } from '@fortawesome/free-brands-svg-icons'
import { footer as footerConfig } from '@/config/footer'
import { usePublicPlans } from '@/hooks/usePublicPlans'
import { RippleButton } from './ripple-button'
import { Logo } from './icons'
import { PWAInstallButton } from './pwa-install-button'
import { useSocialLinks } from '@/hooks/useSocialLinks'

export function Footer() {
  const pathname = usePathname()
  const isMarketing = ['/', '/about', '/terms', '/central-legal', '/privacidade', '/politica-de-cookies', '/taxas', '/suporte'].includes(pathname || '') || !!pathname?.startsWith('/changelogs')
  const { hasPlans } = usePublicPlans()
  const social = useSocialLinks()
  const footer = footerConfig.map((cat) => ({
    ...cat,
    links: cat.links
      .filter((l) => l.href !== '/pricing' || hasPlans)
      .map((l) => (l.label === 'Suporte' ? { ...l, href: '/suporte' } : l)),
  }))
  const isExternalLink = (href: string) => href.startsWith('http://') || href.startsWith('https://')

  return (
    <footer className={`flex flex-col py-10 border-t border-foreground/10 w-full ${isMarketing ? 'ns-marketing-footer' : ''} ${pathname?.startsWith('/changelogs') ? 'ns-changelog-footer' : ''}`}>
      <section className="flex w-full flex-col md:flex-row gap-5 md:gap-20 max-w-7xl mx-auto px-6 md:justify-between">
        <div className="flex flex-col gap-2 md:justify-center">
          <div className="flex items-center justify-start gap-3">
            <Link href="/" className="flex flex-row gap-2 items-center select-none w-fit">
              <Logo size={43} width={43} height={43} />
              {isMarketing ? <span className="ns-home-footer-wordmark">NextSafePay</span> : (
                <div className="flex flex-col leading-[15px]">
                  <span className="text-foreground/90 font-normal font-sans text-[13px]">NextSafe</span>
                  <span className="text-foreground/60 font-normal font-sans text-[12px]">Pay</span>
                </div>
              )}
            </Link>
            <div className="h-6 w-px bg-foreground/20" />
            <PWAInstallButton />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-foreground/60 text-[12px]">© 2026 NextSafePay. Todos os direitos reservados.</p>
            <div className="flex flex-col gap-1">
              <p className="text-foreground/60 text-[12px]">Soluções de pagamentos Pix com integração por API.</p>
              <a className="text-foreground/70 hover:underline text-[12px]" href="mailto:suporte@nextsafepay.online">suporte@nextsafepay.online</a>
            </div>
            <div className="flex flex-row gap-1">
              {[
                { key: 'youtube', label: 'YouTube', icon: faYoutube },
                { key: 'instagram', label: 'Instagram', icon: faInstagram },
                { key: 'discord', label: 'Discord', icon: faDiscord },
                { key: 'telegram', label: 'Telegram', icon: faTelegram },
                { key: 'tiktok', label: 'TikTok', icon: faTiktok },
              ].filter((n) => !!social[n.key as keyof typeof social]).map((n) => (
                <Link
                  key={n.key}
                  href={social[n.key as keyof typeof social]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground/60 hover:text-foreground transition-colors"
                  aria-label={n.label}
                >
                  <FontAwesomeIcon icon={n.icon} className="text-[18px]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
        <hr className="border-foreground/10 md:hidden my-0" />
        <div className="grid grid-cols-2 md:grid-cols-2 gap-5 md:gap-10">
          {footer.map((category, categoryIdx) => (
            <div key={categoryIdx} className="flex flex-col gap-3">
              <span className="text-foreground/70 text-[12px] font-semibold">{category.category}</span>
              <div key={categoryIdx} className="flex flex-col gap-1">
                {category.links.map((link, linkIdx) => {
                  const external = isExternalLink(link.href)
                  return (
                    <Link
                      key={linkIdx}
                      href={link.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className="text-foreground/70 hover:text-foreground hover:underline text-[14px] transition-colors"
                    >
                      {link.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </footer>
  )
}
