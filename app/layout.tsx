import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ConsentAnalytics } from '@/components/consent-analytics'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'

// Font Awesome configuration to prevent icon flash on page load
import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
config.autoAddCss = false

import './globals.css'
import LayoutClient from '@/components/layout-client'
import { ErrorBoundary } from '@/components/error-boundary'
import { GlobalErrorHandler } from '@/components/global-error-handler'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  applicationName: 'NextSafePay',
  title: {
    default: 'NextSafePay | Gateway de Pagamentos Pix',
    template: '%s | NextSafePay',
  },
  description: 'A NextSafePay é uma plataforma de pagamentos online que oferece soluções para receber, enviar e gerenciar pagamentos via Pix. Com gateway de pagamento, integração por API e ferramentas de gestão financeira, proporcionamos praticidade, tecnologia e eficiência para pessoas e empresas que buscam simplificar suas transações digitais.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/nextsafe.webp',
  },
  openGraph: {
    siteName: 'NextSafePay',
    title: 'NextSafePay | Gateway de Pagamentos Pix',
    description: 'A NextSafePay é uma plataforma de pagamentos online que oferece soluções para receber, enviar e gerenciar pagamentos via Pix. Com gateway de pagamento, integração por API e ferramentas de gestão financeira, proporcionamos praticidade, tecnologia e eficiência para pessoas e empresas que buscam simplificar suas transações digitais.',
    type: 'website',
    locale: 'pt_BR',
    images: [
      {
        url: '/nextsafe-social-banner.png',
        width: 1536,
        height: 807,
        alt: 'NextSafePay - plataforma de pagamentos Pix',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NextSafePay | Gateway de Pagamentos Pix',
    description: 'A NextSafePay é uma plataforma de pagamentos online que oferece soluções para receber, enviar e gerenciar pagamentos via Pix. Com gateway de pagamento, integração por API e ferramentas de gestão financeira, proporcionamos praticidade, tecnologia e eficiência para pessoas e empresas que buscam simplificar suas transações digitais.',
    images: ['/nextsafe-social-banner.png'],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#08090A' },
    { media: '(prefers-color-scheme: dark)', color: '#08090A' },
  ],
}

import { AuthProvider } from '@/components/providers/auth-provider'
import { WalletProvider } from '@/components/providers/wallet-provider'
import { TooltipProvider } from '@/components/ui/tooltip'

// ...


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        <ErrorBoundary>
          <AuthProvider>
            <WalletProvider>
              <TooltipProvider>
                <LayoutClient>{children}</LayoutClient>
              </TooltipProvider>
            </WalletProvider>
          </AuthProvider>
          <ConsentAnalytics />
        </ErrorBoundary>
        <GlobalErrorHandler />
      </body>
    </html>
  )
}
