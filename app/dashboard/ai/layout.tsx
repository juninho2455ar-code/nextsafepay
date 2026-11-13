import type { Metadata } from 'next'
export const metadata: Metadata = {
  title: 'Assistentes IA',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}
export default function AiLayout({ children }: { children: React.ReactNode }) { return children }
