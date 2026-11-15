import type { Metadata } from 'next'
import Link from 'next/link'
import { DocsBranchedMenu } from '@/components/docs-branched-menu'
import { ArrowRight, ArrowUpRight, Braces, KeyRound, QrCode, ReceiptText, ShieldCheck, Wallet } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Documentação da API Pix',
  description: 'Guias de autenticação e referência de integração de cobranças Pix com a NextSafePay.',
  alternates: { canonical: '/docs' },
}

const sections = [
  { number: '01', icon: KeyRound, title: 'Primeiros passos', description: 'Visão geral, autenticação, limites e formato das respostas.', link: '/docs/introducao/visao-geral' },
  { number: '02', icon: QrCode, title: 'Cobranças Pix', description: 'Crie, consulte e liste cobranças no fluxo de integração.', link: '/docs/pagamentos/criar' },
  { number: '03', icon: ReceiptText, title: 'Webhooks', description: 'Entenda os eventos e como verificar atualizações de status.', link: '/docs/introducao/webhooks' },
  { number: '04', icon: Wallet, title: 'Saldo e saques', description: 'Acesse os endpoints documentados de saldo e saque Pix.', link: '/docs/usuario/saldo' },
]

export default function DocsPage() {
  return (
    <div className="nsp-docs-landing mx-auto max-w-5xl px-5 py-12 md:px-10 md:py-20" id="main-content">
      <div className="text-[11px] tracking-[.18em] font-bold text-primary uppercase mb-7">DOCUMENTAÇÃO / API PIX</div>
      <div className="grid lg:grid-cols-[1.12fr_.88fr] gap-12 items-end border-b border-foreground/10 pb-12">
        <div><h1 className="font-bold text-[clamp(2.9rem,5vw,5.5rem)] text-foreground">Uma API.<br/><span className="text-primary">Seu fluxo de venda.</span></h1><p className="nsp-docs-lede text-foreground/60 mt-6 text-base">Conecte cobranças Pix ao seu produto. Comece pela autenticação, consulte os exemplos de requisição e valide a resposta da API no servidor.</p><Link href="/docs/introducao/visao-geral" className="inline-flex items-center gap-3 bg-primary text-white font-semibold text-sm py-3 px-5 rounded-lg mt-7">Começar a integrar <ArrowUpRight size={16}/></Link></div>
        <div className="rounded-2xl bg-[#15182d] border border-[#343958] overflow-hidden shadow-xl"><div className="text-[11px] tracking-wider text-[#bfc6df] flex items-center justify-between border-b border-[#343958] px-5 py-4"><span>EXEMPLO ILUSTRATIVO</span><span>REST / JSON</span></div><pre className="text-xs sm:text-sm overflow-x-auto px-6 py-8 leading-8 text-[#d4dbfc]"><code>{'POST /payment/create\nX-API-Key: sua_chave\nContent-Type: application/json\n\n{\n  "amount": 49.90\n}'}</code></pre></div>
      </div>
      <DocsBranchedMenu/>
      <div className="grid md:grid-cols-3 gap-4 mt-9 mb-16"><div className="bg-foreground/[.035] rounded-xl border border-foreground/10 p-5"><Braces className="text-primary mb-3" size={21}/><b className="block text-sm">REST + JSON</b><p className="text-sm text-foreground/55 mt-2">Padrão para consumir recursos documentados.</p></div><div className="bg-foreground/[.035] rounded-xl border border-foreground/10 p-5"><KeyRound className="text-primary mb-3" size={21}/><b className="block text-sm">Chave no servidor</b><p className="text-sm text-foreground/55 mt-2">Nunca exponha credenciais no código público.</p></div><div className="bg-foreground/[.035] rounded-xl border border-foreground/10 p-5"><ShieldCheck className="text-primary mb-3" size={21}/><b className="block text-sm">Confirme o status</b><p className="text-sm text-foreground/55 mt-2">Valide as respostas antes de liberar pedidos.</p></div></div>
      <div className="flex items-end justify-between gap-5 mb-6"><div><span className="text-[11px] tracking-[.14em] text-foreground/50">REFERÊNCIA</span><h2 className="text-3xl md:text-4xl font-bold tracking-[-.05em] mt-2">Encontre o que precisa.</h2></div><Link href="/docs/introducao/autenticacao" className="hidden sm:flex items-center gap-2 text-sm text-primary font-semibold">Autenticação <ArrowRight size={17}/></Link></div>
      <div className="grid sm:grid-cols-2 gap-3">{sections.map(({number, icon: Icon, title, description, link})=><Link key={number} href={link} className="group flex flex-col rounded-xl border border-foreground/10 bg-[#15171b] p-6 min-h-[200px] hover:border-primary/50 hover:shadow-lg"><div className="flex items-center justify-between"><Icon size={25} className="text-primary"/><span className="text-xs text-foreground/35 font-semibold">{number}</span></div><h3 className="text-xl font-bold tracking-[-.04em] mt-8">{title}</h3><p className="text-sm mt-2 text-foreground/55">{description}</p><ArrowUpRight size={17} className="text-primary self-end mt-auto group-hover:translate-x-1 transition-transform"/></Link>)}</div>
      <div className="border-t border-foreground/10 mt-14 py-8 text-sm text-foreground/60">As rotas e os exemplos devem ser conferidos na documentação detalhada antes de uso em produção. <Link className="font-semibold text-primary" href="/suporte">Pedir ajuda ↗</Link></div>
    </div>
  )
}
