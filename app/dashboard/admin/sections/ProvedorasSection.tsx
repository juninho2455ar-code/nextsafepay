'use client'
import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiPut } from '@/lib/api'
import { getCommercialFeeCents, useCommercialFeeTiers } from '@/lib/commercial-fees'
type Provider = 'misticpay' | 'nakenpay'
type Fee = { fixedCents: number; basisPoints: number }
type Policy = { thresholdCents: number; below: Provider; above: Provider; active: Record<Provider, boolean>; fees: Record<Provider, { deposit: Fee; withdraw: Fee }> }
const providerNames: Record<Provider, string> = { misticpay: 'Mistic Pay', nakenpay: 'NakenPay' }
const providers: Provider[] = ['misticpay', 'nakenpay']
const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const cost = (f: Fee, cents: number) => f.fixedCents + Math.round(cents * f.basisPoints / 10000)
const inputClass = 'mt-1 block w-full rounded-lg border border-foreground/20 bg-background p-3'
export function ProvedorasSection() {
  useCommercialFeeTiers()
  const [policy, setPolicy] = useState<Policy | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [simValue, setSimValue] = useState('100')
  const [simProvider, setSimProvider] = useState<Provider>('nakenpay')
  useEffect(() => {
    apiGet<{ data: Policy }>('/v1/admin/providers').then(r => setPolicy(r.data)).catch(() => setMessage('Não foi possível carregar as regras.'))
  }, [])
  const cents = Math.max(0, Math.round(Number(simValue) * 100))
  const depositClientFee = getCommercialFeeCents('receipt', cents)
  const withdrawClientFee = getCommercialFeeCents('withdrawal', cents)
  const sim = useMemo(() => {
    const fees = policy?.fees[simProvider]
    if (!fees || depositClientFee === null || withdrawClientFee === null) return null
    const entryCost = cost(fees.deposit, cents)
    const exitCost = cost(fees.withdraw, cents)
    const customerFees = depositClientFee + withdrawClientFee
    return { entryCost, exitCost, customerFees, net: Math.max(0, cents - customerFees), profit: customerFees - entryCost - exitCost }
  }, [policy, simProvider, cents, depositClientFee, withdrawClientFee])
  if (!policy) return <p role="status">{message || 'Carregando regras…'}</p>
  const set = (part: Partial<Policy>) => setPolicy({ ...policy, ...part })
  const setFee = (name: Provider, kind: 'deposit' | 'withdraw', field: keyof Fee, value: number) =>
    set({ fees: { ...policy.fees, [name]: { ...policy.fees[name], [kind]: { ...policy.fees[name][kind], [field]: value } } } })
  const selector = (value: Provider, onChange: (v: Provider) => void) => <select className={inputClass} value={value} onChange={e => onChange(e.target.value as Provider)}>{providers.map(v => <option key={v} value={v}>{providerNames[v]}</option>)}</select>
  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setMessage('')
    try { await apiPut('/v1/admin/providers', policy); setMessage('Regras salvas. Saques continuam vinculados à origem do dinheiro.') }
    catch (e: any) { setMessage(e?.message || 'Não foi possível salvar a configuração.') }
    finally { setSaving(false) }
  }
  return <form onSubmit={save} className="space-y-6 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 md:p-7">
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
      <strong>Proteção contra mistura de provedora</strong>
      <p className="mt-1 text-muted-foreground">A entrada escolhe e registra a provedora. Cada valor recebido permanece associado a ela. O saque PIX só é permitido pela mesma provedora de origem, nunca pela regra de valor. Se houver saldo de duas provedoras, o cliente faz dois saques separados. A pausa global se aplica por padrão. Exceções são configuradas por conta em Usuários.</p>
    </div>
    <section className="space-y-3"><h3 className="text-lg font-semibold">Provedoras habilitadas</h3><div className="grid gap-3 sm:grid-cols-2">{providers.map(name => <label key={name} className="flex items-center justify-between rounded-xl border border-foreground/10 p-4"><span><strong>{providerNames[name]}</strong><small className="block text-xs text-muted-foreground">{policy.active[name] ? 'Habilitada' : 'Pausada'}</small></span><input type="checkbox" checked={policy.active[name]} onChange={e => set({ active: { ...policy.active, [name]: e.target.checked } })} /></label>)}</div></section>
    <section className="space-y-3"><h3 className="text-lg font-semibold">Recebimento PIX</h3><p className="text-sm text-muted-foreground">A provedora escolhida na criação do pagamento será gravada no histórico e no saldo. Acima do limite, a segunda opção é usada.</p><label className="block">Limite de recebimento (R$)<input className={inputClass} type="number" min="0" step="0.01" value={policy.thresholdCents / 100} onChange={e => set({ thresholdCents: Math.round(Number(e.target.value) * 100) })} /></label><div className="grid gap-3 sm:grid-cols-2"><label>Até o limite{selector(policy.below, v => set({ below: v }))}</label><label>Acima do limite{selector(policy.above, v => set({ above: v }))}</label></div></section>
    <section className="space-y-4"><h3 className="text-lg font-semibold">Custos internos por provedora</h3><p className="text-sm text-muted-foreground">Configure taxas separadas por gateway. O custo de entrada é registrado para análise financeira, e não altera a tarifa comercial Pix. Os custos da provedora não são repassados ao cliente.</p>
      {providers.map(name => <fieldset key={name} className="space-y-4 rounded-xl border border-foreground/10 p-4"><legend className="px-1 font-semibold">{providerNames[name]}</legend>{(['deposit','withdraw'] as const).map(kind => <div key={kind}><h4 className="mb-2 text-sm font-semibold">{kind === 'deposit' ? 'Custo de recebimento' : 'Custo de saque Pix'}</h4><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Fixa (R$)<input className={inputClass} type="number" min="0" step="0.01" value={policy.fees[name][kind].fixedCents / 100} onChange={e => setFee(name,kind,'fixedCents',Math.round(Number(e.target.value)*100))} /></label><label className="text-sm">Percentual (%)<input className={inputClass} type="number" min="0" max="100" step="0.01" value={policy.fees[name][kind].basisPoints / 100} onChange={e => setFee(name,kind,'basisPoints',Math.round(Number(e.target.value)*100))} /></label></div><p className="mt-2 text-xs text-muted-foreground">Custo estimado em R$ 100,00: {brl(cost(policy.fees[name][kind],10000))}</p></div>)}</fieldset>)}
    </section>
    <section className="space-y-4 rounded-xl border border-foreground/10 p-4"><div><h3 className="text-lg font-semibold">Simulador financeiro</h3><p className="mt-1 text-sm text-muted-foreground">Estimativa usando as taxas informadas; não realiza transações. O simulador usa as tarifas comerciais padrão. Custos internos podem variar.</p></div>
      <div className="grid gap-3 sm:grid-cols-2"><label>Valor da transação (R$)<input className={inputClass} type="number" min="0" step="0.01" value={simValue} onChange={e => setSimValue(e.target.value)} /></label><label>Provedora{selector(simProvider,setSimProvider)}</label><p className="text-sm text-muted-foreground">Recebimento: {depositClientFee === null ? "Indefinido para R$ 20,00" : brl(depositClientFee)}; saque: {withdrawClientFee === null ? "Indefinido para R$ 20,00" : brl(withdrawClientFee)}.</p></div>
      {!sim && cents === 2000 && <p role="alert">Não há regra para operações de R$ 20,00.</p>}
      {sim && <div className="grid gap-3 rounded-lg bg-foreground/[0.04] p-4 text-sm sm:grid-cols-2"><div><span className="block text-muted-foreground">Cliente recebe após taxas</span><strong className="text-xl tabular-nums">{brl(sim.net)}</strong></div><div><span className="block text-muted-foreground">Lucro estimado</span><strong className={'text-xl tabular-nums '+(sim.profit<0?'text-red-500':'text-emerald-500')}>{brl(sim.profit)}</strong></div><div>Tarifas cobradas do cliente: <strong>{brl(sim.customerFees)}</strong></div><div>Custo de recebimento: <strong>{brl(sim.entryCost)}</strong></div><div>Custo de saque: <strong>{brl(sim.exitCost)}</strong></div><div>Custos da provedora: <strong>{brl(sim.entryCost+sim.exitCost)}</strong></div></div>}
      <p className="text-xs text-muted-foreground">Nesta simulação, cliente recebe = valor - tarifas comerciais informadas; lucro = tarifas comerciais - custos de recebimento - custos de saque. Não é um extrato real de pagamento.</p>
    </section>
    <div className="flex items-center justify-between gap-3"><p role="status" className="text-sm text-muted-foreground">{message}</p><button disabled={saving} className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50">{saving ? 'Salvando…' : 'Salvar configuração'}</button></div>
  </form>
}
