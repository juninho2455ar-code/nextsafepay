import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { PublicFeeTiers } from '@/components/public-fee-tiers'
import { PROVIDER_CONFIDENTIALITY_NOTICE } from '@/lib/public-fees'
import '../marketing.css'
import '../brand-refinement.css'

export const metadata: Metadata = {
  title: 'Tarifas de Recebimento e Saque Pix',
  description: 'Tarifas de recebimento e saque Pix da NextSafePay com tarifa fixa para qualquer valor.',
  alternates: { canonical: '/taxas' },
}

export default function FeesPage() {
  return <main id="main-content" tabIndex={-1} className="nsp-site nsp-interior nsp-extra-public">
    <header className="nsp-legal-hero"><div className="nsp-container"><h1>As taxas.<br/><em>Sem adivinhação.</em></h1><p>R$ 0,65 por recebimento e R$ 0,65 por saque Pix. A mesma tarifa para qualquer valor.</p></div></header>
    <div className="nsp-container nsp-extra-content"><PublicFeeTiers/><section className="nsp-extra-note"><h2>Por que existem diferentes provedoras?</h2><p>{PROVIDER_CONFIDENTIALITY_NOTICE}</p><p>O saldo de cada origem é tratado separadamente para conciliação e, quando aplicável, deve ser sacado em operações distintas.</p></section><section className="nsp-extra-note"><h2>Precisa de ajuda com os valores?</h2><p>Se o painel mostrar uma tarifa diferente desta tabela, não conclua a operação e informe o suporte.</p><Link href="/suporte" className="nsp-editorial-link">Falar com o suporte <ArrowUpRight size={16}/></Link></section></div>
  </main>
}
