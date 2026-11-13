import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root=new URL('../',import.meta.url);
const file=p=>readFileSync(new URL(p,root),'utf8');
test('navegação possui carteiras, extrato e pendências separados',()=>{
 const page=file('app/dashboard/admin/page.tsx');
 for(const section of ['carteiras','extrato-taxas','alertas','audit','pagamentos','financeiro'])assert.match(page,new RegExp(`id:'${section}'`));
 assert.match(page,/admin-console\.css/);
});
test('ajuste financeiro usa API administrativa, motivo, confirmação e valores em centavos',()=>{
 const ui=file('app/dashboard/admin/sections/CarteirasSection.tsx');
 assert.match(ui,/\/adjust-balance/);assert.match(ui,/\/freeze/);assert.match(ui,/\/assign-provider-balance/);
 assert.match(ui,/confirmation!=='CONFIRMAR'/);assert.match(ui,/centsFromInput/);assert.match(ui,/refreshSelected/);
 const api=file('lib/api.ts');assert.match(api,/Idempotency-Key/);
});
test('extrato distingue tarifa cobrada, status e informações de origem',()=>{
 const ui=file('app/dashboard/admin/sections/FinanceiroSection.tsx');
 assert.match(ui,/\/finance\/fee-ledger/);assert.match(ui,/feeRecorded/);assert.match(ui,/Exportar página CSV/);
 assert.match(ui,/\/finance\/overview/);
});
test('logs do administrador não exibem blocos JSON crus',()=>{
 const ui=file('app/dashboard/admin/sections/AuditSection.tsx');
 assert.match(ui,/Histórico administrativo/);assert.doesNotMatch(ui,/JSON\.stringify\(/);assert.doesNotMatch(ui,/<pre/);
});
