/**
 * Configurações públicas lidas do backend (valores definidos no painel admin):
 * limites de operação, planos ativos e changelogs.
 */
import { apiGet } from './api'

export interface OperationLimits {
  minWithdraw: number
  maxWithdraw: number
  minInternalTransfer: number
  maxInternalTransfer: number
  minDeposit: number
  maxDeposit: number
  minCryptoWithdraw: number
  maxCryptoWithdraw: number
}

// Mesmos defaults do backend; usados só se a API não responder
export const DEFAULT_LIMITS: OperationLimits = {
  minWithdraw: 200,
  maxWithdraw: 0,
  minInternalTransfer: 1,
  maxInternalTransfer: 0,
  minDeposit: 100,
  maxDeposit: 100000,
  minCryptoWithdraw: 2000,
  maxCryptoWithdraw: 300000,
}

export async function getOperationLimits(): Promise<OperationLimits> {
  try {
    const res = await apiGet<{ success: boolean; data: OperationLimits }>('/v1/public-config/limits')
    return { ...DEFAULT_LIMITS, ...(res?.data || {}) }
  } catch {
    return DEFAULT_LIMITS
  }
}

export interface PublicPlan {
  id: string
  name: string
  description: string
  monthlyFee: number
  transactionFee: number | null
  transactionFeePercent: number | null
  transactionFeeFixed: number | null
  minTransactions: number
  maxTransactions: number | null
  order: number
}

export async function getPublicPlans(): Promise<PublicPlan[]> {
  const res = await apiGet<{ success: boolean; data: { count: number; plans: PublicPlan[] } }>('/v1/public-config/plans')
  return res?.data?.plans || []
}

/** centavos → "R$ 2,00" */
export const formatBRL = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
