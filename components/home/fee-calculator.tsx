'use client'

import { useState } from 'react'
import { getCommercialFeeCents, getCommercialFeeLabel, useCommercialFeeTiers } from '@/lib/commercial-fees'

const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function FeeCalculator() {
  useCommercialFeeTiers()
  const [amount, setAmount] = useState(150)
  const [operation, setOperation] = useState<'receipt' | 'withdrawal'>('receipt')
  const isBoundary = amount === 20
  const cents = Math.round(amount * 100)
  const calculatedFee = getCommercialFeeCents(operation, cents)
  const fee = (calculatedFee ?? 0) / 100
  const net = (cents - (calculatedFee ?? 0)) / 100
  return (
    <div className="nsp-calculator">
      <div className="nsp-calculator-bar"><span>SIMULADOR DE TAXAS PIX</span><span className="nsp-calculator-indicator"><i/> Exemplo ilustrativo</span></div>
      <div className="nsp-calculator-body">
        <div className="nsp-calculator-input">
          <label htmlFor="nsp-fee-range">Qual é o valor da operação?</label>
          <strong aria-live="polite">{money(amount)}</strong>
          <input id="nsp-fee-range" aria-label="Valor da operação em reais" type="range" min="10" max="1000" step="5" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          <div className="nsp-range-labels"><span>R$ 10</span><span>R$ 1.000</span></div>
          <div className="nsp-fee-tabs" role="group" aria-label="Tipo de operação">
            <button type="button" onClick={() => setOperation('receipt')} aria-pressed={operation === 'receipt'} className={operation === 'receipt' ? 'active' : ''}>Recebimento Pix</button>
            <button type="button" onClick={() => setOperation('withdrawal')} aria-pressed={operation === 'withdrawal'} className={operation === 'withdrawal' ? 'active' : ''}>Saque Pix</button>
          </div>
        </div>
        <div className="nsp-calculator-result">
          {isBoundary ? (
            <div className="nsp-boundary-message"><strong>Valor de R$ 20,00</strong><p>A regra comercial para operações exatamente nesse valor ainda depende de confirmação. Consulte as tarifas da sua conta.</p></div>
          ) : (
            <>
              <span>{operation === 'receipt' ? 'Estimativa do valor líquido' : 'Estimativa após a tarifa'}</span>
              <strong aria-live="polite">{money(net)}</strong>
              <div className="nsp-calculator-line"><span>Valor da operação</span><b>{money(amount)}</b></div>
              <div className="nsp-calculator-line"><span>Tarifa ({getCommercialFeeLabel(operation, cents)})</span><b>− {money(fee)}</b></div>
            </>
          )}
          <small>Simulação informativa. A tarifa efetiva e o total são calculados e confirmados pelo sistema antes da operação.</small>
        </div>
      </div>
    </div>
  )
}
