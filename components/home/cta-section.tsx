'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

const REASSURANCES = ['Sem mensalidade', 'Cadastro em minutos', 'Suporte humano']

export function CtaSection() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="px-6 pb-24 md:pb-32">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.6, ease: 'easeOut' }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-primary/20 bg-card/60 px-6 py-16 text-center md:py-24"
      >
        {/* Glow e grid de fundo */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(56% 64% at 50% 42%, rgba(0,169,254,0.16) 0%, transparent 72%)',
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(250,250,250,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,250,250,0.05) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(60% 70% at 50% 50%, #000 30%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(60% 70% at 50% 50%, #000 30%, transparent 100%)',
          }}
          aria-hidden
        />

        <div className="relative flex flex-col items-center">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary/80">
            Comece hoje
          </span>
          <h2 className="mt-5 max-w-2xl text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-foreground md:text-5xl">
            Sua operação merece uma carteira que{' '}
            <span className="text-primary">acompanha o seu ritmo</span>
          </h2>
          <p className="mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-foreground/60">
            Crie sua conta gratuita agora e faça seu primeiro PIX em minutos. Sem compromisso,
            sem mensalidade, sem letra miúda.
          </p>

          <div className="mt-9 flex flex-col items-center gap-5 sm:flex-row">
            <Button
              asChild
              className="h-12 min-w-52 cursor-pointer rounded-xl bg-primary px-8 text-[15px] font-semibold text-primary-foreground shadow-[0_14px_36px_-12px_rgba(0,169,254,0.6)] transition-all hover:bg-primary/90 hover:shadow-[0_18px_44px_-12px_rgba(0,169,254,0.7)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Link href="/signup">
                Abrir minha conta grátis
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-12 cursor-pointer rounded-xl border border-foreground/15 px-7 text-[15px] font-medium text-foreground/85 transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Link href="/pricing">Ver planos</Link>
            </Button>
          </div>

          <ul
            className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
            aria-label="Garantias"
          >
            {REASSURANCES.map((item) => (
              <li key={item} className="flex items-center gap-2 text-[13px] text-foreground/55">
                <span className="flex size-4 items-center justify-center rounded-full bg-primary/15">
                  <Check className="size-2.5 text-primary" aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  )
}
