/** Tarifas comerciais de Pix informadas pelo responsável. O servidor calcula e debita as operações reais. */
export const PUBLIC_FEE_TIERS = [{
  id: 'pix-flat',
  title: 'Tarifa única Pix',
  receiptFixed: 'R$ 0,65',
  withdrawalFixed: 'R$ 0,65',
}] as const

export const PROVIDER_CONFIDENTIALITY_NOTICE =
  'A NextSafePay utiliza diferentes provedoras terceirizadas para preservar a continuidade e a segurança operacional dos serviços. Por razões de confidencialidade comercial, não divulgamos os contratos, custos internos ou as tarifas negociadas com essas provedoras. As tarifas cobradas do usuário são informadas separadamente e devem ser confirmadas antes da operação.'

export const FEE_CALCULATION_NOTICE =
  'A tarifa informada é fixa: R$ 0,65 por recebimento Pix e R$ 0,65 por saque Pix, sem faixas de valor nem percentual. O cálculo e a cobrança efetivos são realizados pelo servidor e devem ser conferidos antes de confirmar cada operação.'
