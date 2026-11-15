'use client'
import Link from 'next/link'
import { ArrowUpRight, Check, Wallet } from 'lucide-react'
import { useCommercialFeeTiers } from '@/lib/commercial-fees'
import { SectionEyebrow } from './marketing-shell'

const money=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100)
export function MarketingFees(){
 const tiers=useCommercialFeeTiers()
 const receipt=tiers.above20.receipt,withdrawal=tiers.above20.withdrawal
 const sameReceipt=tiers.below20.receipt.fixedCents===receipt.fixedCents&&tiers.below20.receipt.basisPoints===receipt.basisPoints
 const sameWithdrawal=tiers.below20.withdrawal.fixedCents===withdrawal.fixedCents&&tiers.below20.withdrawal.basisPoints===withdrawal.basisPoints
 return <section id="taxas" className="sp-section sp-fees" aria-labelledby="sp-fees-title"><div className="sp-wrap"><SectionEyebrow>TAXAS</SectionEyebrow><h2 id="sp-fees-title">Quanto custa?</h2><div className="sp-fee-chips"><span><Check size={16}/> Sem mensalidade</span><span><Check size={16}/> Tarifas no painel</span></div><div className="sp-fee-grid"><article className="sp-fee-card"><div className="sp-fee-card-head"><div><small>Para receber</small><h3>Depósitos Pix</h3></div><span className="sp-fee-symbol">✦</span></div><div className="sp-fee-value"><strong>{money(receipt.fixedCents)}</strong>{receipt.basisPoints>0&&<b>+ {(receipt.basisPoints/100).toLocaleString('pt-BR')}%</b>}</div><p>por cobrança recebida</p><dl><div><dt>tarifa fixa</dt><dd>{money(receipt.fixedCents)}</dd></div><div><dt>percentual</dt><dd>{(receipt.basisPoints/100).toLocaleString('pt-BR')}%</dd></div><div><dt>mensalidade</dt><dd>R$ 0,00</dd></div></dl><div className="sp-fee-foot">{sameReceipt?'Uma tarifa fixa. Cada recebimento.':'Consulte a tarifa por faixa de valor.'}</div></article><article className="sp-fee-card sp-fee-withdraw"><div className="sp-fee-card-head"><div><small>Para movimentar</small><h3>Saques Pix</h3></div><span className="sp-fee-symbol"><Wallet size={22}/></span></div><div className="sp-fee-value"><strong>{money(withdrawal.fixedCents)}</strong>{withdrawal.basisPoints>0&&<b>+ {(withdrawal.basisPoints/100).toLocaleString('pt-BR')}%</b>}</div><p>por saque realizado</p><dl><div><dt>tarifa fixa</dt><dd>{money(withdrawal.fixedCents)}</dd></div><div><dt>percentual</dt><dd>{(withdrawal.basisPoints/100).toLocaleString('pt-BR')}%</dd></div><div><dt>mensalidade</dt><dd>R$ 0,00</dd></div></dl><div className="sp-fee-foot">{sameWithdrawal?'Valor informado antes de confirmar.':'Consulte a tarifa por faixa de valor.'}</div></article></div><p className="sp-fee-note">Valores de referência. A tarifa efetiva aparece no painel antes de cada operação. <Link href="/taxas">Ver detalhes das taxas <ArrowUpRight size={14}/></Link></p></div></section>
}
