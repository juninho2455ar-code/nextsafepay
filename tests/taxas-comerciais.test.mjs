import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
test('modal, depósito e saque usam a mesma fonte de cálculo comercial', () => {
  for (const path of ['components/pix-modal.tsx','app/dashboard/deposit/page.tsx','app/dashboard/transfer/page.tsx','components/home/fee-calculator.tsx'])
    assert.match(read(path), /getCommercialFeeCents/);
});
test('saque não exibe taxas internas das provedoras como tarifas do cliente', () => {
  assert.doesNotMatch(read('app/dashboard/transfer/page.tsx'), /providerWithdrawFees|withdrawFees/);
  assert.doesNotMatch(read('components/pix-modal.tsx'), /MISTIC_FIXED|DEFAULT_PERCENT/);
});
