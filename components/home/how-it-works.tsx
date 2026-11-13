'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { UserPlus, KeyRound, Rocket } from 'lucide-react'
import { SectionHeading } from './section-heading'

const STEPS = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Crie sua conta',
    description:
      'Cadastro em minutos com CPF/CNPJ e verificação de identidade simplificada. Sem burocracia de banco tradicional, sem mensalidade.',
    meta: 'CNPJ OU CPF · MINUTOS',
  },
  {
    number: '02',
    icon: KeyRound,
    title: 'Crie uma cobrança PIX',
    description:
      'Gere cobranças com QR Code e PIX copia e cola pelo painel ou integre sua aplicação pela API. Acompanhe o status de cada pagamento.',
    meta: 'COBRANÇAS · API',
  },
  {
    number: '03',
    icon: Rocket,
    title: 'Comece a receber',
    description:
      'Vendas, assinaturas ou transferências — o saldo cai na hora e você saca pro seu banco quando quiser, com webhook confirmando tudo.',
    meta: 'LIQUIDAÇÃO · SEGUNDOS',
  },
]

export function HowItWorks() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative border-y border-foreground/10 bg-card/30">
      <div className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <SectionHeading
          index="02"
          eyebrow="Como funciona"
          align="center"
          title={
            <>
              Do zero ao primeiro PIX em{' '}
              <span className="text-primary">três passos</span>
            </>
          }
          description="Sem etapa de aprovação demorada, sem papelada. Você cria, configura e opera no mesmo dia."
        />

        <div className="relative mt-16 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {/* Linha conectora (desktop) */}
          <div
            className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-[52px] hidden h-px md:block"
            aria-hidden
          >
            <div className="h-full w-full bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
          </div>

          {STEPS.map((step, i) => (
            <motion.div
              key={step.number}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.55, delay: i * 0.14, ease: 'easeOut' }
              }
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex size-[104px] flex-col items-center justify-center rounded-2xl border border-foreground/12 bg-background shadow-[0_20px_40px_-24px_rgba(0,0,0,0.8)]">
                <step.icon className="size-6 text-primary" aria-hidden />
                <span className="mt-2 font-mono text-[10px] tracking-[0.2em] text-foreground/40">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-foreground">
                {step.title}
              </h3>
              <p className="mt-2.5 max-w-xs text-pretty text-[14px] leading-relaxed text-foreground/60">
                {step.description}
              </p>
              <span className="mt-4 inline-block rounded-full border border-foreground/12 bg-foreground/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-foreground/45">
                {step.meta}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
