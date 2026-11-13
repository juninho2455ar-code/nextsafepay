'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import {
  ArrowUpRight,
  Check,
  Code2,
  KeyRound,
  Landmark,
  Target,
  Wallet,
} from 'lucide-react'
import { SectionHeading } from './section-heading'

function cardMotion(delay: number, reduceMotion: boolean) {
  return {
    initial: reduceMotion ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: reduceMotion ? { duration: 0 } : { duration: 0.5, delay, ease: 'easeOut' as const },
  }
}

const cardBase =
  'group relative flex flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card/60 p-6 transition-all duration-300 hover:border-primary/30 hover:bg-card focus-within:border-primary/30'

export function BentoFeatures() {
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <SectionHeading
        index="01"
        eyebrow="A plataforma"
        title={
          <>
            Uma carteira. <span className="text-primary">Todas as ferramentas</span> que seu
            dinheiro precisa.
          </>
        }
        description="Do recebimento via PIX ao saque no banco, passando por API, metas e programa de afiliados — construído para quem opera seriamente."
      />

      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* PIX — destaque grande */}
        <motion.div
          {...cardMotion(0, reduceMotion)}
          className={`${cardBase} md:col-span-2 lg:row-span-2 min-h-[380px] justify-between`}
        >
          <div
            className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-primary/10 blur-[90px] transition-opacity duration-500 group-hover:opacity-100"
            aria-hidden
          />
          <div className="relative">
            <span className="flex size-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/10">
              <Wallet className="size-5 text-primary" aria-hidden />
            </span>
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
              PIX instantâneo, do jeito que deveria ser
            </h3>
            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-foreground/60">
              Crie cobranças PIX com QR Code e copia e cola. Acompanhe a confirmação
              do pagamento no painel e receba atualizações pela sua integração.
            </p>
          </div>

          {/* Artefato: comprovante PIX */}
          <div className="relative mt-6 rounded-xl border border-foreground/10 bg-background/70 p-4">
            <div className="flex items-center justify-between border-b border-dashed border-foreground/15 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                Comprovante · E-8842
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                <Check className="size-3" aria-hidden />
                LIQUIDADO
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <div>
                <p className="text-[13px] font-medium text-foreground/85">Pagamento recebido</p>
                <p className="font-mono text-[11px] text-foreground/40">hash · 9f2c…a41e</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-lg font-semibold text-emerald-400 tabular-nums">
                  + R$ 1.250,00
                </p>
                <p className="font-mono text-[11px] text-primary/80">0,8s</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* API */}
        <motion.div {...cardMotion(0.08, reduceMotion)} className={cardBase}>
          <span className="flex size-11 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/[0.04]">
            <Code2 className="size-5 text-primary" aria-hidden />
          </span>
          <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
            API para desenvolvedores
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
            Integração REST com webhooks confiáveis e retry automático.
          </p>
          <div className="mt-4 overflow-hidden rounded-lg border border-foreground/10 bg-background/80 px-3.5 py-2.5">
            <code className="font-mono text-[11.5px] leading-relaxed">
              <span className="text-emerald-400">POST</span>{' '}
              <span className="text-foreground/70">/v1/payments</span>
              <span className="text-foreground/40"> → 201 · 42ms</span>
            </code>
          </div>
        </motion.div>

        {/* Metas */}
        <motion.div {...cardMotion(0.16, reduceMotion)} className={cardBase}>
          <span className="flex size-11 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/[0.04]">
            <Target className="size-5 text-primary" aria-hidden />
          </span>
          <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
            Metas de faturamento
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
            Defina objetivos e acompanhe o progresso em tempo real.
          </p>
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-foreground/50">META · OUT</span>
              <span className="font-mono text-[11px] text-foreground tabular-nums">68%</span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"
              role="progressbar"
              aria-valuenow={68}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso da meta de faturamento"
            >
              <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-primary/70 to-primary" />
            </div>
            <p className="mt-2 font-mono text-[11px] text-foreground/40 tabular-nums">
              R$ 34.120 de R$ 50.000
            </p>
          </div>
        </motion.div>

        {/* Saques */}
        <motion.div {...cardMotion(0.08, reduceMotion)} className={cardBase}>
          <span className="flex size-11 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/[0.04]">
            <Landmark className="size-5 text-primary" aria-hidden />
          </span>
          <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
            Saques direto no banco
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
            Transfira seu saldo para qualquer conta, com taxas justas e histórico completo.
          </p>
        </motion.div>

        {/* Afiliados */}
        <motion.div {...cardMotion(0.16, reduceMotion)} className={cardBase}>
          <span className="flex size-11 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/[0.04]">
            <KeyRound className="size-5 text-primary" aria-hidden />
          </span>
          <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
            Programa de afiliados
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
            Ganhe comissões recorrentes indicando a plataforma com seu link exclusivo.
          </p>
        </motion.div>

        {/* Discord bot — link externo */}
        <motion.a
          {...cardMotion(0.24, reduceMotion)}
          href="/docs"
          className={`${cardBase} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
        >
          <span className="flex size-11 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/[0.04]">
            <svg viewBox="0 0 24 24" className="size-5 text-primary" fill="currentColor" aria-hidden>
              <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
            </svg>
          </span>
          <h3 className="mt-5 flex items-center gap-1.5 text-lg font-semibold tracking-tight text-foreground">
            Bot para Discord
            <ArrowUpRight
              className="size-4 text-foreground/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              aria-hidden
            />
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
            Automatize vendas e pagamentos direto no seu servidor, com comandos e notificações.
          </p>
        </motion.a>
      </div>

      <motion.p
        initial={reduceMotion ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.6, delay: 0.3 }}
        className="mt-8 text-center text-[13px] text-foreground/45"
      >
        Quer detalhes de cada recurso?{' '}
        <Link
          href="/docs"
          className="cursor-pointer font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
        >
          Consulte a documentação completa
        </Link>
      </motion.p>
    </section>
  )
}
