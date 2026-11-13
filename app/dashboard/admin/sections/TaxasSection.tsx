'use client'
import { useEffect, useState } from 'react'
import { apiGet, apiPut } from '@/lib/api'
import { ProvedorasSection } from './ProvedorasSection'
import { DEFAULT_COMMERCIAL_TIERS, type CommercialTiers, getCommercialFeeCents, refreshCommercialFees } from '@/lib/commercial-fees'
const box='admin-surface'
const input='admin-input mt-2'
const money=(v:number)=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export function TaxasSection(){
 const [tiers,setTiers]=useState<CommercialTiers>(DEFAULT_COMMERCIAL_TIERS)
 const [loading,setLoading]=useState(true)
 const [saving,setSaving]=useState(false)
 const [message,setMessage]=useState('')
 const [error,setError]=useState('')
 useEffect(()=>{let active=true;apiGet<{data:{tiers:CommercialTiers}}>('/v1/admin/fees').then(r=>{if(active)setTiers(r.data.tiers)}).catch(e=>{if(active)setError(e.message||'Não foi possível carregar tarifas')}).finally(()=>{if(active)setLoading(false)});return ()=>{active=false}},[])
 function edit(range:'above20'|'below20',kind:'receipt'|'withdrawal',field:'fixedCents'|'basisPoints',amount:number){
  setTiers(old=>({...old,[range]:{...old[range],[kind]:{...old[range][kind],[field]:Math.round(amount*(field==='fixedCents'?100:100))}}}))
 }
 async function save(e:React.FormEvent){e.preventDefault();setSaving(true);setMessage('');setError('');try{
  const resp=await apiPut<{message?:string}>('/v1/admin/fees',{tiers});
  await refreshCommercialFees(true).catch(()=>{})
  setMessage(resp.message||'Tarifas comerciais atualizadas.')
 }catch(e:any){setError(e.message||'Não foi possível salvar as tarifas')}finally{setSaving(false)}}
 return <div className="mx-auto max-w-6xl space-y-7">
  <div><h2 className="text-xl font-bold">Tarifas comerciais Pix</h2><p className="mt-2 text-sm text-muted-foreground">Edite as cobranças realizadas aos clientes. Valores em reais e percentual. A API aplica as alterações às novas operações, sem modificar taxas históricas.</p></div>
  <form onSubmit={save} className={`${box} space-y-5`}>
   <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-semibold">Configuração comercial</h3><span className="text-xs text-muted-foreground">Exatamente R$ 20,00 permanece indefinido; nenhuma cobrança ocorre nessa faixa</span></div>
   {loading?<p role="status" className="text-sm">Consultando as tarifas...</p>:(['above20','below20'] as const).map(range=><fieldset key={range} className="space-y-3 rounded-xl border border-[#2d4657] bg-[#101c25] p-4"><legend className="px-2 font-semibold">{range==='above20'?'Acima de R$ 20,00':'Abaixo de R$ 20,00'}</legend>
    <div className="grid gap-4 sm:grid-cols-2">{(['receipt','withdrawal'] as const).map(kind=><div key={kind} className="rounded-xl border border-[#2a3b47] bg-[#0e1821] p-4 space-y-3"><h4 className="font-medium">{kind==='receipt'?'Recebimento Pix':'Saque Pix'}</h4>
     <label className="block text-sm">Parcela fixa (R$)<input className={input} type="number" min="0" max="1000" step="0.01" required value={tiers[range][kind].fixedCents/100} onChange={e=>edit(range,kind,'fixedCents',Number(e.target.value))}/></label>
     <label className="block text-sm">Percentual (%)<input className={input} type="number" min="0" max="100" step="0.01" required value={tiers[range][kind].basisPoints/100} onChange={e=>edit(range,kind,'basisPoints',Number(e.target.value))}/></label>
     <p className="text-xs text-muted-foreground">Exemplo em {range==='above20'?'R$ 100,00':'R$ 12,00'}: <strong className="text-foreground">{money(getCommercialFeeCents(kind,range==='above20'?10000:1200,tiers)??0)}</strong></p>
    </div>)}</div>
   </fieldset>)}
   {error&&<p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
   {message&&<p role="status" className="rounded-lg border border-foreground/10 p-3 text-sm">{message}</p>}
   <div className="flex flex-wrap items-center justify-between gap-3"><p className="max-w-xl text-xs text-muted-foreground">As taxas das provedoras são custos internos distintos. Altere-as apenas na seção abaixo, sem repassá-las automaticamente ao cliente.</p><button type="submit" disabled={loading||saving} className="admin-btn admin-btn-primary">{saving?'Salvando...':'Salvar tarifas comerciais'}</button></div>
  </form>
  <div><h2 className="mb-4 text-xl font-bold">Roteamento e custos das provedoras</h2><ProvedorasSection /></div>
 </div>
}
