'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Fingerprint, Lock, ScanFace, Server } from 'lucide-react'
import { SectionHeading } from './section-heading'

const ITEMS = [
  {
    icon: Fingerprint,
    title: '2FA obrigatório',
    text: 'Autenticação em dois fatores com app verificador e verificação de dispositivo novo.',
  },
  {
    icon: Lock,
    title: 'Criptografia ponta a ponta',
    text: 'Dados sensíveis cifrados em trânsito e em repouso, com chaves rotacionadas.',
  },
  {
    icon: ScanFace,
    title: 'Antifraude e KYC',
    text: 'Verificação de identidade e monitoramento de transações suspeitas em tempo real.',
  },
  {
    icon: Server,
    title: 'Infraestrutura redundante',
    text: 'Alta disponibilidade com uptime monitorado 24/7 e backups automáticos.',
  },
]

export function SecuritySection() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative border-y border-foreground/10 bg-card/30">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(40% 50% at 50% 100%, rgba(0,169,254,0.06) 0%, transparent 70%)',
        }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-28">
        <SectionHeading
          index="04"
          eyebrow="Segurança"
          align="center"
          title={
            <>
              Seu dinheiro protegido por <span className="text-primary">camadas</span>, não por promessas
            </>
          }
          description="Cada movimentação passa por monitoramento, criptografia e verificação — sem atrapalhar a experiência."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.5, delay: i * 0.08, ease: 'easeOut' }
              }
              className="group flex flex-col gap-4 rounded-2xl border border-foreground/10 bg-background/60 p-6 transition-colors duration-300 hover:border-primary/25"
            >
              <span className="flex size-11 items-center justify-center rounded-xl border border-foreground/12 bg-foreground/[0.03] transition-colors duration-300 group-hover:border-primary/25 group-hover:bg-primary/10">
                <Icon className="size-5 text-primary" aria-hidden />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold tracking-tight text-foreground">{title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/55">{text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
