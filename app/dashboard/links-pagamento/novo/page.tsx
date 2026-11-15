'use client'

import { useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Check, Link2, Plus, ShieldCheck } from 'lucide-react'
import { createPaymentLink } from '@/lib/wallet'
import '../links-pagamento.css'

function toSlug(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').slice(0,40)}

export default function NovoLinkPagamentoPage(){
  const router=useRouter()
  const [name,setName]=useState('')
  const [slug,setSlug]=useState('')
  const [slugTouched,setSlugTouched]=useState(false)
  const [value,setValue]=useState('')
  const [description,setDescription]=useState('')
  const [error,setError]=useState('')
  const [saving,setSaving]=useState(false)
  const origin=useMemo(()=>typeof window!=='undefined'?window.location.origin:'https://nextsafepay.online',[])

  function updateName(next:string){setName(next);if(!slugTouched)setSlug(toSlug(next))}
  async function submit(e:FormEvent){e.preventDefault();setError('');const amount=Number(value.replace(/\./g,'').replace(',','.'));const normalized=toSlug(slug);if(name.trim().length<2){setError('Informe um nome com pelo menos 2 caracteres.');return}if(normalized.length<3){setError('O endereço precisa ter pelo menos 3 caracteres.');return}if(!Number.isFinite(amount)||amount<=0){setError('Informe um valor maior que zero.');return}setSaving(true);try{const result=await createPaymentLink({name:name.trim(),slug:normalized,value:amount,description:description.trim()||undefined,methods:['PIX']});if(!result.success)throw new Error(result.message||'Não foi possível criar o link.');router.push('/dashboard/links-pagamento')}catch(err){setError(err instanceof Error?err.message:'Erro ao criar o link. Tente novamente.')}finally{setSaving(false)}}

  return <main data-dashboard data-screen="links-pagamento"><div className="mx-auto w-full max-w-5xl p-5 sm:p-6 lg:p-8">
    <Link href="/dashboard/links-pagamento" className="lp-back"><ArrowLeft size={16}/> Voltar aos links</Link>
    <div className="lp-create-layout"><section className="lp-create-card"><div className="lp-create-heading"><span className="lp-create-icon"><Link2 size={20}/></span><div><span className="lp-eyebrow">NOVO CHECKOUT</span><h1 className="lp-title">Criar link de pagamento</h1><p className="lp-subtitle">Configure o produto. O cliente vai pagar em uma página própria, fora da dashboard.</p></div></div>
      <form onSubmit={submit} className="lp-form lp-create-form">
        <label className="lp-field"><span>Nome do produto ou cobrança</span><input value={name} onChange={e=>updateName(e.target.value)} placeholder="Ex.: Consultoria mensal" className="lp-input" autoComplete="off" required/></label>
        <label className="lp-field"><span>Endereço do checkout</span><div className="lp-slug-wrap"><span className="lp-slug-prefix">{origin.replace(/^https?:\/\//,'')}/pagar/</span><input value={slug} onChange={e=>{setSlugTouched(true);setSlug(toSlug(e.target.value))}} placeholder="consultoria" className="lp-input lp-slug-input" required/></div><small>Esse endereço será compartilhado com o cliente.</small></label>
        <label className="lp-field"><span>Valor em reais</span><div className="lp-amount-field"><span>R$</span><input value={value} onChange={e=>setValue(e.target.value.replace(/[^\d.,]/g,''))} placeholder="0,00" inputMode="decimal" className="lp-input" required/></div></label>
        <label className="lp-field"><span>Descrição <small>(opcional)</small></span><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Explique brevemente o que está incluído" className="lp-input lp-textarea" rows={3}/></label>
        <div className="lp-secure-note"><ShieldCheck size={17}/><span>Checkout individual com pagamento via Pix. Os clientes não acessam seu painel.</span></div>
        {error&&<p role="alert" className="lp-form-error">{error}</p>}
        <button type="submit" disabled={saving} className="lp-btn-primary lp-btn-full"><Plus size={17}/>{saving?'Criando checkout...':'Criar link de pagamento'}<ArrowUpRight size={15}/></button>
      </form>
    </section>
    <aside className="lp-preview-card"><span className="lp-eyebrow">PRÉVIA DO LINK</span><div className="lp-preview-top"><div className="lp-preview-logo"><Link2 size={15}/></div><span>Checkout Pix</span><span className="lp-preview-live"><i/>Seguro</span></div><div className="lp-preview-product"><span>Você está pagando</span><strong>{name||'Nome do produto'}</strong><p>{description||'A descrição do produto aparece aqui.'}</p></div><div className="lp-preview-price"><span>Valor</span><strong>R$ {value||'0,00'}</strong></div><div className="lp-preview-pay"><Check size={16}/> Pagar com Pix <ArrowUpRight size={15}/></div><div className="lp-preview-url">{origin.replace(/^https?:\/\//,'')}/pagar/{slug||'seu-link'}</div></aside></div>
  </div></main>
}
