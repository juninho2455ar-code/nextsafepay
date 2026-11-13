/**
 * Tarifas comerciais da NextSafePay fornecidas pelo responsável em 07/11/2026.
 * Estes dados alimentam somente a apresentação no frontend.
 * O backend é a única fonte autorizada para calcular e debitar valores reais.
 * A faixa exata de R$ 20,00 aguarda definição de regra comercial.
 */
export const PUBLIC_FEE_TIERS = [
  {
    id: 'above-20',
    title: 'Operações acima de R$ 20,00',
    condition: 'Valor da operação maior que R$ 20,00',
    receiptFixed: 'R$ 0,55',
    receiptPercent: '1,5%',
    withdrawalFixed: 'R$ 0,55',
    withdrawalPercent: '1%',
    exampleAmount: 'R$ 100,00',
    receiptExample: 'R$ 2,05',
    withdrawalExample: 'R$ 1,55',
  },
  {
    id: 'below-20',
    title: 'Operações abaixo de R$ 20,00',
    condition: 'Valor da operação menor que R$ 20,00',
    receiptFixed: 'R$ 0,35',
    receiptPercent: '0,25%',
    withdrawalFixed: 'R$ 0,60',
    withdrawalPercent: '0,25%',
    exampleAmount: 'R$ 12,00',
    receiptExample: 'R$ 0,38',
    withdrawalExample: 'R$ 0,63',
  },
] as const

export const PROVIDER_CONFIDENTIALITY_NOTICE =
  'A NextSafePay utiliza diferentes provedoras terceirizadas para preservar a continuidade e a segurança operacional dos serviços. Por razões de confidencialidade comercial, não divulgamos os contratos, custos internos ou as tarifas negociadas com essas provedoras. As tarifas cobradas do usuário são informadas separadamente e devem ser confirmadas antes da operação.'

export const FEE_CALCULATION_NOTICE =
  'Cada tarifa corresponde à parcela fixa somada ao percentual do valor da operação. Os exemplos são ilustrativos, com valores arredondados a centavos. A regra para operações de exatamente R$ 20,00 ainda precisa ser definida; nessa situação, consulte o suporte antes de confirmar a operação. O cálculo e a cobrança efetivos são realizados exclusivamente pelo backend, seguindo as mesmas tarifas Pix para todos os planos.'
