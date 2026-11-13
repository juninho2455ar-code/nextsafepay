'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getMyPlan, type UserPlanInfo } from '@/lib/user-plan'
import { getBalance, type BalanceData } from '@/lib/wallet'

const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

type Status = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Exibe apenas condições comerciais do usuário autenticado.
 * Custos internos e a identidade das provedoras não são publicados.
 * Nenhum valor exibido aqui modifica o cálculo do backend.
 */
export function AccountFees({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth()
  const [status, setStatus] = useState<Status>('idle')
  const [plan, setPlan] = useState<UserPlanInfo | null>(null)
  const [balance, setBalance] = useState<BalanceData | null>(null)

  useEffect(() => {
    if (!user) { setStatus('idle'); setPlan(null); setBalance(null); return }
    let active = true
    setStatus('loading')
    Promise.allSettled([getMyPlan(), getBalance()]).then(([p, b]) => {
      if (!active) return
      const planData = p.status === 'fulfilled' ? p.value.data : null
      const balanceData = b.status === 'fulfilled' ? b.value.data : null
      setPlan(planData)
      setBalance(balanceData)
      setStatus(planData || balanceData ? 'ready' : 'error')
    })
    return () => { active = false }
  }, [user])

  if (!user) return <div className="rounded-xl border border-foreground/10 p-5 text-sm text-foreground/70">As tarifas específicas da sua conta aparecem após o login. <Link href="/login" className="text-primary underline">Entrar na conta</Link>.</div>
  if (status === 'loading' || status === 'idle') return <p role="status" className="text-sm text-foreground/70">Consultando suas tarifas no servidor...</p>
  if (status === 'error') return <p role="alert" className="text-sm text-amber-500">Não foi possível consultar suas tarifas. Nenhum valor estimado será usado como taxa contratada. Entre em contato com o suporte caso necessário.</p>

  const receipt = plan?.fees?.transactionFeeInReais ?? plan?.currentPlan?.transactionFeeInReais
  const withdrawal = plan?.fees?.withdrawFeeInReais
  // A origem dos fundos continua segregada no servidor; só mostram-se saldos,
  // sem IDs, nomes, custos nem tarifas contratuais de empresas terceirizadas.
  const amounts = Object.values(balance?.balance?.providerBalances ?? {})
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0)

  return <section aria-labelledby="fee-account-title" className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 md:p-6 space-y-5">
    <div><h3 id="fee-account-title" className="text-lg font-semibold">Tarifas da sua conta</h3><p className="mt-1 text-sm text-foreground/60">Tarifas Pix padronizadas por faixa de valor, conforme o backend. O plano não modifica essas tarifas.</p></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl bg-foreground/5 p-4"><span className="block text-sm text-foreground/65">Taxa de recebimento Pix</span><strong className="mt-2 block text-lg">{receipt ?? 'Consulte o suporte'}</strong></div>
      <div className="rounded-xl bg-foreground/5 p-4"><span className="block text-sm text-foreground/65">Taxa de saque Pix</span><strong className="mt-2 block text-lg">{withdrawal ?? 'Confirmada antes do saque'}</strong></div>
    </div>
    {amounts.length > 1 && <div className="space-y-2">
      <h4 className="font-semibold text-sm">Saldos de origens distintas</h4>
      <div className={`grid gap-3 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
        {amounts.map((value, index) => <div className="rounded-xl border border-foreground/10 p-4 space-y-1" key={index}>
          <p className="text-sm font-medium">Origem de saldo {index + 1}</p>
          <p className="text-sm text-foreground/75">Saldo identificado: {money(value)}</p>
        </div>)}
      </div>
    </div>}
    <p className="text-xs leading-5 text-foreground/60">Por segurança, saldos de origens distintas podem exigir saques separados. Não publicamos tarifas internas das provedoras. O custo efetivo de cada saque deve ser exibido antes da sua confirmação; nenhuma taxa é calculada ou cobrada nesta tela.</p>
  </section>
}
