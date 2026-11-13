'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowDownRight, ArrowUpRight, Check, CheckCircle2, ChevronRight, QrCode, ShieldCheck, Wallet, Zap } from 'lucide-react'
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Logo } from '@/components/icons'

/**
 * A experiência ocorre APENAS na seção azul. Ela é uma demonstração visual,
 * sem solicitar, criar ou confirmar transações reais. O hero não é afetado.
 */
const chapters = [
  { number: '01', label: 'COBRANÇA', first: 'Começa no', emphasis: 'seu ritmo.', body: 'Defina o valor. Compartilhe o Pix. Sem ter que atravessar dez telas para cobrar.', detail: 'Um código. Uma cobrança.' },
  { number: '02', label: 'CONFIRMAÇÃO', first: 'Pagou? Você', emphasis: 'fica sabendo.', body: 'Acompanhe a mudança de status no painel depois da confirmação pelo processamento.', detail: 'Do pendente ao confirmado.' },
  { number: '03', label: 'FINANCEIRO', first: 'Cada valor', emphasis: 'no seu lugar.', body: 'Entradas, taxas e saldo visíveis em um só fluxo. Menos dúvida na hora de conferir.', detail: 'Da cobrança ao extrato.' },
] as const

function VisualScene({ stage }: { stage: number }) {
  if (stage === 0) {
    return <>
      <div className="nsp-sim-head"><div className="nsp-sim-brand"><span className="nsp-sim-brandmark"><Logo size={25}/></span><div className="nsp-sim-head-copy"><strong>NextSafePay</strong><small>Nova cobrança</small></div></div><QrCode size={17} /></div>
      <div className="nsp-sim-body"><span className="nsp-sim-kicker">VALOR DA COBRANÇA</span><strong className="nsp-sim-amount">R$ 49<span>,90</span></strong><div className="nsp-sim-rule"/><div className="nsp-sim-qr-row"><div className="nsp-sim-qr"><QrCode strokeWidth={1.1} size={76}/></div><div><b>Pix pronto.</b><span>Compartilhe o QR Code ou o código.</span><span className="nsp-sim-chip"><span className="nsp-sim-mini-dot"/> Aguardando pagamento</span></div></div></div>
      <div className="nsp-sim-foot"><span>Interface ilustrativa</span></div>
    </>
  }
  if (stage === 1) {
    return <>
      <div className="nsp-sim-head"><div className="nsp-sim-brand"><span className="nsp-sim-brandmark"><Logo size={25}/></span><div className="nsp-sim-head-copy"><strong>NextSafePay</strong><small>Detalhes da cobrança</small></div></div><ShieldCheck size={17}/></div>
      <div className="nsp-sim-body"><span className="nsp-sim-kicker">ACOMPANHAMENTO</span><div className="nsp-sim-success"><div className="nsp-sim-success-orbit"/><span><Check size={32} strokeWidth={2.5}/></span></div><h3 className="nsp-sim-confirm-title">Pagamento confirmado</h3><p className="nsp-sim-confirm-sub">Status atualizado no painel</p><div className="nsp-sim-track"><div><Check size={13}/> Criada</div><span/><div><Check size={13}/> Confirmada</div></div></div>
      <div className="nsp-sim-foot"><span>Interface ilustrativa</span></div>
    </>
  }
  return <>
    <div className="nsp-sim-head"><div className="nsp-sim-brand"><span className="nsp-sim-brandmark"><Logo size={25}/></span><div className="nsp-sim-head-copy"><strong>NextSafePay</strong><small>Visão financeira</small></div></div><Wallet size={17}/></div>
    <div className="nsp-sim-body"><span className="nsp-sim-kicker">SALDO DE EXEMPLO</span><strong className="nsp-sim-amount">R$ 49<span>,90</span></strong><div className="nsp-sim-chart"><span style={{height:'31%'}}/><span style={{height:'43%'}}/><span style={{height:'39%'}}/><span style={{height:'56%'}}/><span style={{height:'50%'}}/><span style={{height:'70%'}}/><span style={{height:'82%'}}/><span style={{height:'95%'}}/></div><div className="nsp-sim-ledger"><span className="nsp-sim-ledger-icon"><ArrowDownRight size={17}/></span><div><b>Entrada via Pix</b><small>Exemplo de movimentação</small></div><strong>+ R$ 49,90</strong></div></div>
    <div className="nsp-sim-foot"><span>Interface ilustrativa</span></div>
  </>
}

export function BlueScrollExperience() {
  const section = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const prefersReducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const position = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const progression = useTransform(scrollYProgress, [0, 1], [0, -95])
  const spherePosition = useTransform(scrollYProgress, [0, 1], [-55, 75])
  const sceneOpacities = [
    useTransform(scrollYProgress, [0, 0.25, 0.36], [1, 1, 0]),
    useTransform(scrollYProgress, [0.27, 0.4, 0.62, 0.72], [0, 1, 1, 0]),
    useTransform(scrollYProgress, [0.64, 0.78, 1], [0, 1, 1]),
  ]
  const sceneTranslations = [
    useTransform(scrollYProgress, [0, 0.3, 0.38], [0, 0, -45]),
    useTransform(scrollYProgress, [0.27, 0.4, 0.65, 0.72], [55, 0, 0, -45]),
    useTransform(scrollYProgress, [0.64, 0.78, 1], [55, 0, 0]),
  ]
  const devicePositions = [
    useTransform(scrollYProgress, [0, 0.29, 0.37], [0, 0, -70]),
    useTransform(scrollYProgress, [0.27, 0.43, 0.66, 0.73], [70, 0, 0, -70]),
    useTransform(scrollYProgress, [0.64, 0.79, 1], [70, 0, 0]),
  ]
  const deviceRotations = [
    useTransform(scrollYProgress, [0, 0.3, 0.39], [-9, -4, 14]),
    useTransform(scrollYProgress, [0.27, 0.45, 0.66, 0.74], [-14, 0, 5, 15]),
    useTransform(scrollYProgress, [0.64, 0.82, 1], [-14, 3, 0]),
  ]
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotationX = useSpring(py, { stiffness: 100, damping: 23 })
  const rotationY = useSpring(px, { stiffness: 100, damping: 23 })
  const liquidLift = useSpring(spherePosition, { stiffness: 55, damping: 22 })
  const brandLift = useTransform(scrollYProgress, [0, 0.5, 1], [38, -28, -58])
  const brandTurn = useTransform(scrollYProgress, [0, 0.5, 1], [-17, 8, 20])
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = p < 0.35 ? 0 : p < 0.7 ? 1 : 2
    setActive((current) => current === next ? current : next)
  })

  if (prefersReducedMotion) {
    return <section id="experiencia-pix" className="nsp-scroll-accessible" aria-label="Conheça o fluxo Pix da NextSafePay">
      <div className="nsp-container">
        <div className="nsp-scroll-accessible-brand"><Logo size={33}/><strong>NextSafePay</strong></div>
        {chapters.map((item, i) => <article key={item.number}><div><h2>{item.first} <em>{item.emphasis}</em></h2><p>{item.body}</p></div><div className="nsp-scroll-accessible-visual"><VisualScene stage={i}/></div></article>)}
        <Link href="/signup" className="nsp-scroll-cta">Conhecer o painel <ArrowUpRight size={17}/></Link>
      </div></section>
  }

  return <section ref={section} id="experiencia-pix" className="nsp-scroll-experience" aria-label="Uma jornada Pix em três etapas, apresentada conforme a rolagem">
    <div className="nsp-scroll-sticky">
      <svg className="nsp-liquid-svg" aria-hidden="true" focusable="false" width="0" height="0"><defs><filter id="nsp-liquid-merge" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="over"/></filter></defs></svg>
      <div className="nsp-scroll-grid" aria-hidden="true"/>
      <div className="nsp-scroll-liquid" aria-hidden="true"><motion.span className="nsp-liquid-blob nsp-liquid-a" style={{ y: liquidLift }}/><span className="nsp-liquid-blob nsp-liquid-b"/><motion.span className="nsp-liquid-blob nsp-liquid-c" style={{ x: progression }}/></div>
      <div className="nsp-scroll-top nsp-container">
        <div className="nsp-scroll-top-brand"><span className="nsp-scroll-top-mark"><Logo size={29}/></span><span className="nsp-scroll-brand-name">NextSafePay</span><span className="nsp-scroll-top-name">Pix, do início ao fim.</span></div>
        <span className="nsp-scroll-top-hint">Continue rolando <ChevronRight size={13}/></span>
      </div>
      <div className="nsp-scroll-stage nsp-container">
        <div className="nsp-scroll-copy">
          {chapters.map((item, i) => <motion.div key={item.number} className="nsp-scroll-chapter" aria-hidden={active !== i} style={{ opacity: sceneOpacities[i], y: sceneTranslations[i], pointerEvents: active === i ? 'auto' : 'none' }}>
            
            <h2>{item.first}<br/><em>{item.emphasis}</em></h2>
            <p>{item.body}</p>
            <span className="nsp-scroll-detail"><Zap size={15}/>{item.detail}</span>
          </motion.div>)}
        </div>
        <div className="nsp-scroll-visual" onPointerMove={(event) => {
          if (event.pointerType !== 'mouse') return
          const r = event.currentTarget.getBoundingClientRect()
          px.set(((event.clientX - r.left) / r.width - .5) * 14)
          py.set(-((event.clientY - r.top) / r.height - .5) * 11)
        }} onPointerLeave={() => { px.set(0); py.set(0) }}>
          <motion.div className="nsp-scroll-brand-orb" style={{ y: brandLift, rotate: brandTurn }} aria-hidden="true"><div className="nsp-scroll-brand-orb-inner"><Logo size={99} width={99} height={99}/></div></motion.div>
          <motion.div className="nsp-scroll-tilt" style={{ rotateX: rotationX, rotateY: rotationY }}>
            <div className="nsp-scroll-visual-shadow" aria-hidden="true"/>
            {chapters.map((item, i) => <motion.div key={item.number} className={`nsp-sim nsp-sim-${i+1}`} aria-hidden={active !== i} style={{ opacity: sceneOpacities[i], y: devicePositions[i], rotateY: deviceRotations[i], rotateX: 6, pointerEvents: 'none' }}><VisualScene stage={i}/></motion.div>)}
            <div className="nsp-scroll-satellite nsp-scroll-satellite-one" aria-hidden="true"><QrCode size={22}/></div>
            <div className="nsp-scroll-satellite nsp-scroll-satellite-two" aria-hidden="true"><CheckCircle2 size={23}/></div>
          </motion.div>
          <div className="nsp-scroll-visual-caption">Simulação visual. Não representa transação real.</div>
        </div>
      </div>
      <div className="nsp-scroll-bottom nsp-container">
        <div className="nsp-scroll-step-list" aria-label="Etapa da demonstração">{chapters.map((item, i)=><span key={item.number} className={active === i ? 'nsp-scroll-step-active' : ''}><span>{item.label === 'FINANCEIRO' ? 'Extrato' : item.label === 'COBRANÇA' ? 'Cobrança' : 'Confirmação'}</span></span>)}</div>
        <div className="nsp-scroll-progress-track" aria-hidden="true"><motion.div style={{width: position}} /></div>
        <Link href="/signup" className="nsp-scroll-cta">Abrir minha conta <ArrowUpRight size={17}/></Link>
      </div>
    </div>
  </section>
}
