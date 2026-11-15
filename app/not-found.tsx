import Link from 'next/link'
import { ArrowLeft, Home, SearchX } from 'lucide-react'
import FuzzyText from '@/components/react-bits/FuzzyText/FuzzyText'

export const metadata = { title: 'Erro 404 | NextSafe Wallet' }

export default function NotFound() {
  return (
    <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-primary/15 via-background to-background" />
      <section className="relative w-full max-w-xl rounded-3xl border border-foreground/10 bg-background/80 p-7 text-center shadow-2xl backdrop-blur-xl sm:p-12">
        <h1 className="mx-auto flex justify-center" aria-label="Erro 404"><FuzzyText colorSplit={0} trigger="hover" direction="horizontal" baseIntensity={0.2} hoverIntensity={0.5} fuzzRange={30} sliceSize={1} fps={60} intro introDuration={1400}>404</FuzzyText></h1>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.28em] text-primary">Página não encontrada</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl">Esse endereço não existe.</h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">O endereço pode ter sido removido ou não existe. Confira o link ou volte para uma área segura da NextSafe.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"><Home size={17}/> Página inicial</Link>
          <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-xl border border-foreground/15 px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-foreground/5"><ArrowLeft size={17}/> Voltar ao painel</Link>
        </div>
      </section>
    </main>
  )
}
