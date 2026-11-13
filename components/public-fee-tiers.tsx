'use client'
import { FEE_CALCULATION_NOTICE } from '@/lib/public-fees'
import { useCommercialFeeTiers, getCommercialFeeCents, getCommercialFeeLabel } from '@/lib/commercial-fees'
const money=(n:number)=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export function PublicFeeTiers({compact=false}:{compact?:boolean}){
 const tiers=useCommercialFeeTiers()
 const rows=[{id:'above20' as const,title:'Operações acima de R$ 20,00',subtitle:'Valor da operação maior que R$ 20,00',example:10000},{id:'below20' as const,title:'Operações abaixo de R$ 20,00',subtitle:'Valor da operação menor que R$ 20,00',example:1200}]
 return <section aria-labelledby="public-fee-tiers-title" className="space-y-4">
  <div className="space-y-1"><h2 id="public-fee-tiers-title" className="text-xl font-semibold">Tarifas Pix por faixa de valor</h2><p className="text-sm leading-6 text-foreground/70">Tarifas comerciais vigentes informadas pelo sistema.</p></div>
  <div className={`grid gap-4 ${compact?'lg:grid-cols-2':'md:grid-cols-2'}`}>{rows.map(r=><article key={r.id} className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 space-y-4">
    <div><h3 className="text-lg font-semibold">{r.title}</h3><p className="mt-1 text-xs text-foreground/60">{r.subtitle}</p></div>
    <dl className="space-y-3">{(['receipt','withdrawal'] as const).map((kind,i)=><div className="space-y-1" key={kind}><dt className="text-sm text-foreground/75">{i===0?'Taxa de recebimento (transação Pix)':'Taxa de saque Pix'}</dt><dd className="text-lg font-semibold tabular-nums">{getCommercialFeeLabel(kind,r.example,tiers)}</dd><dd className="text-xs text-foreground/60">Parcela fixa + percentual do valor {kind==='receipt'?'recebido':'sacado'}</dd></div>)}</dl>
    <div className="rounded-lg bg-foreground/5 px-3 py-3 text-xs leading-6 text-foreground/70"><p className="font-semibold">Exemplo para {money(r.example)}</p><p>Recebimento: {money(getCommercialFeeCents('receipt',r.example,tiers)??0)} de taxa</p><p>Saque: {money(getCommercialFeeCents('withdrawal',r.example,tiers)??0)} de taxa</p></div>
  </article>)}</div><p className="text-xs leading-5 text-foreground/70">{FEE_CALCULATION_NOTICE}</p>
 </section>
}
