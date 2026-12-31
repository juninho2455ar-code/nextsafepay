'use client'

import { usePathname } from 'next/navigation'
import { Navbar } from './navbar'
import { Footer } from './footer'
import { PWAProvider } from './pwa-provider'
import { Toaster } from '@/components/ui/toaster'
import { ErrorBoundary } from '@/components/error-boundary'
import { CookieConsent } from '@/components/cookie-consent'
import { GlobalAnnouncement } from '@/components/global-announcement'

export default function LayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const hideLayout = pathname?.startsWith('/dashboard')
  const isHome = pathname === '/'

  const isAbout = pathname === '/about'
  const isDocs = pathname?.startsWith('/docs')
  const isFullBleed = isHome || isAbout || pathname?.startsWith('/docs') || pathname === '/terms' || pathname === '/central-legal' || pathname === '/privacidade' || pathname === '/politica-de-cookies' || pathname === '/taxas' || pathname === '/suporte' || pathname?.startsWith('/changelogs')
  const isLogin = pathname === '/login'
  const isSignup = pathname === '/signup'
  const isAuth = isLogin || isSignup
  const isMarketingRedesign = isHome || isAbout || pathname === '/suporte' || pathname?.startsWith('/changelogs')

  return (
    <ErrorBoundary>
      <PWAProvider>
        <div className={`relative flex flex-col ${hideLayout ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
          {!hideLayout && <GlobalAnnouncement />}
          {!hideLayout && <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:font-semibold focus:text-primary-foreground">Pular para o conteúdo</a>}
          {!hideLayout && !isDocs && !isAuth && !isMarketingRedesign && <Navbar />}
          <div className={`${isHome ? 'overflow-x-clip' : 'overflow-x-hidden'} flex-grow flex flex-col`}>
            {hideLayout ? children : isAuth ? (
              <div key={pathname} className="flex-grow">{children}</div>
            ) : isFullBleed ? (
              <div key={pathname} className="flex-grow ns-public-page-enter">{children}</div>
            ) : (
              <main id="main-content" tabIndex={-1} className={`container mx-auto mb-10 max-w-7xl flex-grow px-4 sm:px-6 ${(isLogin || isSignup) ? 'mt-4 md:mt-6' : 'mt-8 md:mt-12'}`}>
                {children}
              </main>
            )}
            {!hideLayout && !isDocs && !isAuth && !isMarketingRedesign && <Footer />}
          </div>
        </div>
        <CookieConsent />
        <Toaster />
      </PWAProvider>
    </ErrorBoundary>
  )
}
