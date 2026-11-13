import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Check, CheckCircle2, Code2, LifeBuoy, LockKeyhole, QrCode, ReceiptText, Shield } from 'lucide-react'
import { FeeCalculator } from '@/components/home/fee-calculator'
import { BlueScrollExperience } from '@/components/home/blue-scroll-experience'
import { HomeMotion } from '@/components/home/home-motion'
import { PhonePreview } from '@/components/home/phone-preview'
import { Logo } from '@/components/icons'
import { SUPPORT_EMAIL } from '@/lib/site-info'
import './marketing.css'
import './blue-scroll-experience.css'
import './brand-refinement.css'

export const metadata: Metadata = {
  title: 'NextSafePay | Pix que acompanha o ritmo do seu negócio',
  description: 'A NextSafePay é uma plataforma de pagamentos online que oferece soluções para receber, enviar e gerenciar pagamentos via Pix. Crie cobranças, acompanhe confirmações e consulte seu extrato.',
  alternates: { canonical: '/' },
  openGraph: { title: 'NextSafePay | Pagamentos online para o seu negócio', description: 'Receba por Pix com ferramentas de cobrança, gestão financeira e integração.', images: [{ url: '/nextsafe-social-banner.png', width: 1536, height: 807 }] },
  twitter: { card: 'summary_large_image', images: ['/nextsafe-social-banner.png'] },
}

const faqs = [
  ['Preciso pagar mensalidade?', 'Não há mensalidade para manter uma conta. As cobranças de taxas dependem das operações realizadas; consulte a página de taxas e as condições da sua conta.'],
  ['A NextSafePay aceita cartão e boleto?', 'Não. Atualmente, o meio de pagamento oferecido é Pix.'],
  ['Como uma cobrança é confirmada?', 'A confirmação depende do processamento das provedoras e da validação no servidor. Consulte o status da operação no painel, e não apenas a mensagem na tela do pagador.'],
  ['Posso integrar em outro site?', 'Sim. Use as rotas de cobrança e consulta disponíveis na documentação da API. As credenciais devem permanecer no servidor.'],
  ['Como funcionam os saques?', 'O saque depende do saldo disponível e das regras da conta e da provedora que recebeu o valor. Valores de origens diferentes podem exigir saques separados.'],
  ['Onde posso falar com o suporte?', `Use a página de suporte ou escreva para ${SUPPORT_EMAIL}.`],
]

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="nsp-site nsp-home">
      <section className="nsp-hero" aria-labelledby="nsp-title">
        <Image src="/nextsafe-home-hero.png" alt="" fill priority sizes="100vw" quality={90} className="nsp-hero-wallpaper" />
        <div className="nsp-hero-grid nsp-container">
          <div className="nsp-hero-content">
            
            <h1 id="nsp-title">Sua operação cresce.<br /><em>A NextSafePay acompanha.</em></h1>
            <p>Cobre por Pix, veja o que foi pago e saiba para onde cada valor vai. Sem telas confusas. Sem precisar adivinhar o status de uma venda.</p>
            <div className="nsp-hero-actions"><Link className="nsp-button nsp-button-blue" href="/signup">Criar conta grátis <ArrowUpRight size={17}/></Link><Link className="nsp-button-text" href="#produto">Conhecer o produto <ArrowDown size={17}/></Link></div>
            <div className="nsp-hero-micro"><span><Check size={15}/> Apenas Pix</span><span><Check size={15}/> Sem mensalidade</span><span><Check size={15}/> API para integrar</span></div>
          </div>
          <PhonePreview />
        </div>
        <div className="nsp-hero-bottom nsp-container"><a href="#produto">DESÇA PARA EXPLORAR ↓</a></div>
      </section>

      <section className="nsp-story" id="produto" aria-labelledby="nsp-story-title"><div className="nsp-container nsp-story-grid"><div className="nsp-story-head"><h2 id="nsp-story-title">Você vende.<br/><em>O Pix não pode virar bagunça.</em></h2></div><div className="nsp-story-copy"><p>Uma venda tem começo, meio e confirmação. A NextSafePay deixa essas etapas visíveis para que o seu negócio avance com contexto, não com suposições.</p><Link className="nsp-editorial-link" href="/about">O que a plataforma faz <ArrowUpRight size={18}/></Link></div></div><div className="nsp-container nsp-story-rail"><div><strong>Crie uma cobrança</strong><p>Valor, QR Code e Pix copia e cola no mesmo fluxo.</p></div><div><strong>Aguarde a confirmação</strong><p>O pagamento aparece conforme a validação da operação.</p></div><div><strong>Acompanhe o saldo</strong><p>Consulte entradas, taxas e movimentações no painel.</p></div></div></section>

      <BlueScrollExperience />
      <HomeMotion />

      <section className="nsp-services" aria-labelledby="nsp-services-title"><div className="nsp-container"><div className="nsp-section-head"><h2 id="nsp-services-title">Pagamentos no centro.<br/><em>O resto, no seu controle.</em></h2><p>Sem uma lista interminável de promessas. Os recursos que você realmente usa para receber.</p></div><div className="nsp-services-layout"><article className="nsp-service-feature"><div className="nsp-service-fig"><QrCode size={42} strokeWidth={1.4}/><div className="nsp-service-brand"><Logo size={76} width={76} height={76}/></div></div><div className="nsp-service-bottom"><h3>Pix criado em poucos passos.</h3><p>Gere o valor, compartilhe o código e acompanhe a cobrança na área de transações.</p><Link href="/signup">Criar conta <ArrowUpRight size={17}/></Link></div></article><div className="nsp-service-stack"><article><div><ReceiptText size={23}/></div><h3>Cada movimentação tem um registro.</h3><p>Entradas, saídas e operações organizadas para facilitar a conferência.</p></article><article className="nsp-service-dark"><div><Code2 size={23}/></div><h3>Seu site conversa com o Pix.</h3><p>Integre cobranças e consultas ao seu sistema, sem expor sua chave no navegador.</p><Link href="/docs">Abrir documentação <ArrowUpRight size={17}/></Link></article></div></div></div></section>

      <section className="nsp-api" aria-labelledby="nsp-api-title"><div className="nsp-container nsp-api-grid"><div className="nsp-api-copy"><h2 id="nsp-api-title">Do seu código<br/><em>para o seu caixa.</em></h2><p>Crie cobranças Pix por API, acompanhe o retorno das operações e conecte o financeiro ao fluxo que você já tem.</p><Link className="nsp-button nsp-button-outline-light" href="/docs">Explorar documentação <ArrowUpRight size={17}/></Link></div><div className="nsp-code-window" aria-label="Exemplo ilustrativo de integração com a API"><div className="nsp-code-top"><span><i/><i/><i/></span><b className="nsp-api-brand"><Logo size={18}/> NextSafePay API</b><small>REST API</small></div><pre><code><span className="nsp-code-comment">// Exemplo ilustrativo. Confira a API antes de integrar.</span>{'\n'}<span className="nsp-code-method">POST</span> /payment/create{'\n'}<span className="nsp-code-comment">Authorization: credencial no servidor</span>{'\n'}{'\n'}<span className="nsp-code-brace">{'{'}</span>{'\n'}  <span className="nsp-code-key">"amount"</span>: <span className="nsp-code-num">49.90</span>{'\n'}<span className="nsp-code-brace">{'}'}</span></code></pre><div className="nsp-code-foot"><span className="nsp-live-dot"/> AUTENTICAÇÃO E RESPOSTAS NA DOCUMENTAÇÃO</div></div></div></section>

      <section className="nsp-fees" id="taxas" aria-labelledby="nsp-fees-title"><div className="nsp-container"><div className="nsp-fees-intro"><div><h2 id="nsp-fees-title">Taxa na mesa.<br/><em>Conta na ponta do lápis.</em></h2></div><p>Escolha um valor e veja uma estimativa. A tarifa real depende das regras da sua conta e será confirmada antes da operação.</p></div><FeeCalculator/><div className="nsp-fees-more"><Link href="/taxas">Conferir todas as tarifas <ArrowUpRight size={17}/></Link><span>As provedoras e o saldo de origem determinam como o saque é processado.</span></div></div></section>

      <section className="nsp-assurance" aria-labelledby="nsp-assurance-title"><div className="nsp-container nsp-assurance-grid"><div><h2 id="nsp-assurance-title">Seu dinheiro exige<br/><em>mais do que um botão bonito.</em></h2></div><div className="nsp-assurance-list"><article><Shield size={21}/><div><h3>Verificação de operações</h3><p>O status é consultado com base no processamento da transação, não em uma mensagem isolada do navegador.</p></div></article><article><LockKeyhole size={21}/><div><h3>Acesso e segurança</h3><p>Credenciais, configurações de conta e recursos de proteção ficam no painel.</p></div></article><article><LifeBuoy size={21}/><div><h3>Quando precisar, fale com a equipe</h3><p>Atendimento pelos canais oficiais. Sem prometer resposta instantânea quando ela não puder ser garantida.</p><Link href="/suporte">Ver suporte <ArrowUpRight size={15}/></Link></div></article></div></div></section>

      <section className="nsp-faq" aria-labelledby="nsp-faq-title"><div className="nsp-container nsp-faq-grid"><div><h2 id="nsp-faq-title">Perguntas diretas.<br/><em>Respostas claras.</em></h2><p>Não encontrou a informação? <Link href="/suporte">Converse com o suporte ↗</Link></p></div><div className="nsp-faq-items">{faqs.map(([q,a])=><details key={q}><summary>{q}<i>+</i></summary><p>{a}</p></details>)}</div></div></section>

      <section className="nsp-end" aria-labelledby="nsp-end-title"><div className="nsp-container nsp-end-inner"><div className="nsp-end-brand"><span><Logo size={36}/></span><strong>NextSafePay</strong></div><h2 id="nsp-end-title">Sua próxima cobrança<br/><em>começa por aqui.</em></h2><Link href="/signup" className="nsp-button nsp-button-white">Criar minha conta <ArrowUpRight size={18}/></Link><div className="nsp-end-legal"><Link href="/terms">Termos</Link><Link href="/privacidade">Privacidade</Link><Link href="/politica-de-cookies">Cookies</Link></div></div></section>
    </main>
  )
}
