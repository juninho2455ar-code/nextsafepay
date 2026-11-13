import type { Metadata } from 'next'
import '../marketing.css'

export const metadata: Metadata = {
  title: 'Atualizações da Plataforma',
  description: 'Veja novidades e atualizações da NextSafePay.',
}

export default function SeoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
