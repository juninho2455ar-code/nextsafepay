'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, Zap, ShieldCheck, Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'

type FeedEntry = {
  id: number
  kind: 'in' | 'out'
  label: string
  value: string
  time: string
}

const FEED_SCRIPT: Omit<FeedEntry, 'id' | 'time'>[] = [
  { kind: 'in', label: 'PIX recebido · Loja Aurora', value: '+ R$ 1.250,00' },
  { kind: 'out', label: 'PIX enviado · Fornecedor #114', value: '− R$ 340,90' },
  { kind: 'in', label: 'PIX recebido · Assinatura Pro', value: '+ R$ 99,00' },
  { kind: 'out', label: 'Saque · Banco cadastrado', value: '− R$ 2.000,00' },
  { kind: 'in', label: 'PIX recebido · Checkout API', value: '+ R$ 479,30' },
  { kind: 'in', label: 'Comissão · Programa de afiliados', value: '+ R$ 58,40' },
]

function formatClock(date: Date) {
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const INITIAL_FEED_TIMES = ['agora', 'há 47s', 'há 1m']

function LiveConsole() {
  const reduceMotion = useReducedMotion()
  const [entries, setEntries] = useState<FeedEntry[]>(() =>
    FEED_SCRIPT.slice(0, 3).map((item, i) => ({
      ...item,
      id: i,
      time: INITIAL_FEED_TIMES[i],
    })),
  )
  const counter = useRef(3)

  useEffect(() => {
    if (reduceMotion) return
    const interval = setInterval(() => {
      setEntries((prev) => {
        const next = FEED_SCRIPT[counter.current % FEED_SCRIPT.length]
        const entry: FeedEntry = { ...next, id: counter.current, time: formatClock(new Date()) }
        counter.current += 1
        return [entry, ...prev].slice(0, 5)
      })
    }, 2800)
    return () => clearInterval(interval)
  }, [reduceMotion])

  return (
    <div className="relative w-full max-w-[520px] rounded-2xl border border-foreground/10 bg-card/80 backdrop-blur-sm shadow-[0_40px_80px_-32px_rgba(0,0,0,0.8)] overflow-hidden">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-foreground/10 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Terminal className="size-4 text-primary" aria-hidden />
          <span className="font-mono text-xs tracking-wider text-foreground/80 uppercase">
            nextsafe · console
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1">
          <span className="relative flex size-1.5" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70 motion-reduce:animate-none" />
            <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
            ao vivo
          </span>
        </div>
      </div>

      {/* Balance */}
      <div className="border-b border-foreground/10 px-5 py-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/50">
          Saldo disponível
        </p>
        <div className="mt-1.5 flex items-baseline gap-3">
          <p className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
            R$ 12.847<span className="text-foreground/40">,32</span>
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-400">
            <ArrowUpRight className="size-3" aria-hidden />
            8,4% hoje
          </span>
        </div>
      </div>

      {/* Feed */}
      <div aria-label="Exemplo de transações em tempo real" className="flex flex-col">
        {entries.map((entry, i) => (
          <motion.div
            key={entry.id}
            layout={!reduceMotion}
            initial={false}
            animate={{ opacity: 1, y: 0, backgroundColor: 'rgba(0,169,254,0)' }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex items-center justify-between gap-3 border-b border-foreground/[0.06] px-5 py-3 last:border-b-0"
            style={{ opacity: 1 - i * 0.14 }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${
                  entry.kind === 'in'
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                    : 'border-foreground/15 bg-foreground/5 text-foreground/60'
                }`}
                aria-hidden
              >
                {entry.kind === 'in' ? (
                  <ArrowDownLeft className="size-3.5" />
                ) : (
                  <ArrowUpRight className="size-3.5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-foreground/90">{entry.label}</p>
                <p className="font-mono text-[10px] text-foreground/40 tabular-nums">{entry.time}</p>
              </div>
            </div>
            <p
              className={`shrink-0 font-mono text-[13px] font-semibold tabular-nums ${
                entry.kind === 'in' ? 'text-emerald-400' : 'text-foreground/70'
              }`}
            >
              {entry.value}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

const TICKER_ITEMS = [
  'PIX recebido + R$ 240,00 · 0,8s',
  'API createPayment 201 · 42ms',
  'Saque liquidado · 00:12',
  'PIX recebido + R$ 1.980,00 · 0,9s',
  'Webhook entregue · retry 0',
  'Comissão de afiliado + R$ 73,20',
  'PIX enviado − R$ 560,00 · 1,1s',
  '2FA ativado · conta verificada',
]

function Ticker() {
  const reduceMotion = useReducedMotion()
  const row = [...TICKER_ITEMS, ...TICKER_ITEMS]

  if (reduceMotion) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-foreground/10 bg-background/60 px-6 py-3">
        {TICKER_ITEMS.slice(0, 4).map((item) => (
          <span key={item} className="font-mono text-[11px] tracking-wide text-foreground/50">
            {item}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div
      className="group relative overflow-hidden border-y border-foreground/10 bg-background/60 py-3"
      aria-label="Eventos da plataforma em destaque"
    >
      <div className="flex w-max animate-marquee items-center gap-10 pr-10 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        {row.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center gap-3 font-mono text-[11px] tracking-wide text-foreground/50"
          >
            <span className="size-1 rounded-full bg-primary/60" aria-hidden />
            {item}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent" aria-hidden />
    </div>
  )
}

const fadeUp = {
  initial: false,
  animate: { opacity: 1, y: 0 },
}

export function Hero() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative">
      {/* Background: radial glow + hairline grid */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(52% 42% at 68% 8%, rgba(0,169,254,0.14) 0%, transparent 70%), radial-gradient(38% 30% at 12% 30%, rgba(0,169,254,0.07) 0%, transparent 70%)',
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(250,250,250,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,250,250,0.04) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(70% 60% at 50% 0%, #000 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(70% 60% at 50% 0%, #000 40%, transparent 100%)',
        }}
        aria-hidden
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 pb-20 pt-16 md:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* Copy */}
        <div className="flex flex-col items-start">
          <motion.div
            {...fadeUp}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: 'easeOut' }}
            className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-foreground/[0.04] py-1.5 pl-2 pr-4"
          >
            <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
              Novo
            </span>
            <span className="text-[13px] text-foreground/70">
              Conta gratuita para sempre · sem mensalidade
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            className="mt-7 text-balance text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[4.35rem]"
          >
            O dinheiro da sua operação em{' '}
            <span className="relative whitespace-nowrap text-primary">
              velocidade PIX
              <svg
                className="absolute -bottom-2 left-0 w-full text-primary/50"
                viewBox="0 0 220 10"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path d="M2 8C60 2 160 2 218 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
            .
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.16, ease: 'easeOut' }}
            className="mt-6 max-w-xl text-pretty text-[16px] leading-relaxed text-foreground/65"
          >
            Receba, guarde e movimente com liquidação em segundos. Carteira completa
            com chaves PIX ilimitadas, API para desenvolvedores e painel de metas —
            tudo em um só lugar, com tarifa que cabe no seu negócio.
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.24, ease: 'easeOut' }}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Button
              asChild
              className="h-12 min-w-44 cursor-pointer rounded-xl bg-primary px-7 text-[15px] font-semibold text-primary-foreground shadow-[0_12px_32px_-12px_rgba(0,169,254,0.55)] transition-all hover:bg-primary/90 hover:shadow-[0_16px_40px_-12px_rgba(0,169,254,0.65)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Link href="/signup">
                Criar conta grátis
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-12 cursor-pointer rounded-xl border border-foreground/15 bg-transparent px-7 text-[15px] font-medium text-foreground/85 transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Link href="/docs">Ver documentação</Link>
            </Button>
          </motion.div>

          <motion.ul
            {...fadeUp}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.32, ease: 'easeOut' }}
            className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5"
            aria-label="Diferenciais da plataforma"
          >
            {[
              { icon: Zap, label: 'Liquidação em segundos' },
              { icon: ShieldCheck, label: '2FA e antifraude' },
              { icon: Terminal, label: 'API REST + webhooks' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-[13px] text-foreground/60">
                <Icon className="size-4 text-primary/80" aria-hidden />
                {label}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Visual */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.65, delay: 0.2, ease: 'easeOut' }}
          className="relative flex justify-center lg:justify-end"
        >
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-6 rounded-full bg-primary/20 blur-[100px]"
            aria-hidden
          />
          <LiveConsole />
        </motion.div>
      </div>

      <Ticker />
    </section>
  )
}
