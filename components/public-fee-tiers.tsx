import { FEE_CALCULATION_NOTICE, PUBLIC_FEE_TIERS } from '@/lib/public-fees'

export function PublicFeeTiers({ compact = false }: { compact?: boolean }) {
  const fee = PUBLIC_FEE_TIERS[0]
  return <section aria-labelledby="public-fee-tiers-title" className="space-y-5">
    <div className="space-y-2"><h2 id="public-fee-tiers-title" className="text-xl font-semibold">Uma tarifa para qualquer valor</h2><p className="text-sm leading-6 text-foreground/70">Recebimentos e saques Pix, sem faixa de valor ou cobrança percentual.</p></div>
    <div className={`grid gap-3 ${compact ? 'lg:grid-cols-2' : 'sm:grid-cols-2'}`}>
      <article className="rounded-lg border border-foreground/10 bg-foreground/[0.025] p-5"><span className="text-sm text-foreground/65">Recebimento Pix</span><strong className="mt-4 block text-3xl tabular-nums">{fee.receiptFixed}</strong><p className="mt-2 text-sm text-foreground/60">Por transação concluída.</p></article>
      <article className="rounded-lg border border-foreground/10 bg-foreground/[0.025] p-5"><span className="text-sm text-foreground/65">Saque Pix</span><strong className="mt-4 block text-3xl tabular-nums">{fee.withdrawalFixed}</strong><p className="mt-2 text-sm text-foreground/60">Por saque processado.</p></article>
    </div>
    <p className="text-xs leading-5 text-foreground/70">{FEE_CALCULATION_NOTICE}</p>
  </section>
}
