'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Braces, Check, Copy, Webhook, Gauge } from 'lucide-react'
import { SectionHeading } from './section-heading'

const CODE_SAMPLE = `// Criar um pagamento PIX
const payment = await nextsafe.payments.create({
  amount: 12990,            // em centavos
  method: "pix",
  description: "Assinatura Pro",
  webhook_url: "https://seu-site.com/webhook"
});

// { id: "pay_9f2ca41e", status: "pending",
//   qr_code: "00020101021226...", expires_in: 3600 }`

export function ApiSection() {
  const reduceMotion = useReducedMotion()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CODE_SAMPLE)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard indisponível: feedback silencioso
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            index="03"
            eyebrow="Para desenvolvedores"
            title={
              <>
                Uma API que responde antes do <span className="text-primary">seu café esfriar</span>
              </>
            }
            description="Três linhas para gerar um PIX. Webhooks com retry exponencial, sandbox gratuito, SDKs e documentação viva — construída por quem também constrói produtos."
          />
          <motion.ul
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            className="mt-8 flex flex-col gap-4"
            aria-label="Diferenciais da API"
          >
            {[
              {
                icon: Gauge,
                title: 'Latência média de 42ms',
                text: 'Infra otimizada para volume alto sem perder previsibilidade.',
              },
              {
                icon: Webhook,
                title: 'Webhooks confiáveis',
                text: 'Entrega garantida com retry exponencial e painel de logs.',
              },
              {
                icon: Braces,
                title: 'Sandbox gratuito',
                text: 'Teste todo o fluxo de pagamento antes de ir ao ar.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-foreground/12 bg-foreground/[0.03]">
                  <Icon className="size-4 text-primary" aria-hidden />
                </span>
                <div>
                  <p className="text-[15px] font-medium text-foreground/90">{title}</p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-foreground/55">{text}</p>
                </div>
              </li>
            ))}
          </motion.ul>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.5, delay: 0.25 }}
            className="mt-9"
          >
            <Link
              href="/docs"
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-[15px] font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
            >
              Ler a referência da API
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </motion.div>
        </div>

        {/* Painel de código */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.6, ease: 'easeOut' }}
          className="relative"
        >
          <div
            className="pointer-events-none absolute -inset-8 rounded-full bg-primary/[0.07] blur-[80px]"
            aria-hidden
          />
          <div className="relative overflow-hidden rounded-2xl border border-foreground/12 bg-[#0B0D10] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between border-b border-foreground/10 px-5 py-3">
              <div className="flex items-center gap-2" aria-hidden>
                <span className="size-3 rounded-full bg-foreground/15" />
                <span className="size-3 rounded-full bg-foreground/15" />
                <span className="size-3 rounded-full bg-foreground/15" />
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-foreground/40">create-payment.ts</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={copied ? 'Código copiado' : 'Copiar código de exemplo'}
                  className="flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-foreground/12 bg-foreground/[0.04] px-2.5 font-mono text-[11px] text-foreground/60 transition-colors hover:border-primary/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-emerald-400" aria-hidden />
                      copiado
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden />
                      copiar
                    </>
                  )}
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-[1.75]">
              <code>
                <span className="text-foreground/45">
                  {'// Criar um pagamento PIX'}
                  {'\n'}
                </span>
                <span className="text-[#C792EA]">const</span>{' '}
                <span className="text-[#82AAFF]">payment</span>{' '}
                <span className="text-[#89DDF7]">=</span>{' '}
                <span className="text-[#C792EA]">await</span>{' '}
                <span className="text-[#82AAFF]">nextsafe</span>
                <span className="text-[#89DDF7]">.</span>
                <span className="text-[#82AAFF]">payments</span>
                <span className="text-[#89DDF7]">.</span>
                <span className="text-[#FFCB6B]">create</span>
                <span className="text-[#89DDF7]">({'{'}</span>
                {'\n  '}
                <span className="text-[#F07178]">amount</span>
                <span className="text-[#89DDF7]">:</span>{' '}
                <span className="text-[#C3E88D]">12990</span>
                <span className="text-[#89DDF7]">,</span>
                <span className="text-foreground/45">            {'// em centavos'}</span>
                {'\n  '}
                <span className="text-[#F07178]">method</span>
                <span className="text-[#89DDF7]">:</span>{' '}
                <span className="text-[#89DDF7]">"</span>
                <span className="text-[#C3E88D]">pix</span>
                <span className="text-[#89DDF7]">"</span>
                <span className="text-[#89DDF7]">,</span>
                {'\n  '}
                <span className="text-[#F07178]">description</span>
                <span className="text-[#89DDF7]">:</span>{' '}
                <span className="text-[#89DDF7]">"</span>
                <span className="text-[#C3E88D]">Assinatura Pro</span>
                <span className="text-[#89DDF7]">"</span>
                <span className="text-[#89DDF7]">,</span>
                {'\n  '}
                <span className="text-[#F07178]">webhook_url</span>
                <span className="text-[#89DDF7]">:</span>{' '}
                <span className="text-[#89DDF7]">"</span>
                <span className="text-[#C3E88D]">https://seu-site.com/webhook</span>
                <span className="text-[#89DDF7]">"</span>
                {'\n'}
                <span className="text-[#89DDF7]">{'}'});</span>
                {'\n\n'}
                <span className="text-foreground/45">{'// resposta em 42ms'}</span>
                {'\n'}
                <span className="text-[#89DDF7]">{'// { id: "pay_9f2ca41e", status: "pending",'}</span>
                {'\n'}
                <span className="text-[#89DDF7]">{'//   qr_code: "00020101021226…", expires_in: 3600 }'}</span>
              </code>
            </pre>
            <div className="flex items-center justify-between border-t border-foreground/10 px-5 py-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/35">
                REST · JSON · API KEY
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
                OPERACIONAL
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
