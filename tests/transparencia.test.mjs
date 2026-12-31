import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const file = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')
const description = 'A NextSafePay é uma plataforma de pagamentos online que oferece soluções para receber, enviar e gerenciar pagamentos via Pix.'

test('descrição oficial presente nos metadados e informações do site', () => {
  assert.match(file('lib/site-info.ts'), new RegExp(description))
  assert.match(file('app/layout.tsx'), new RegExp(description))
})

test('tarifas Pix públicas informam R$ 0,65 fixos para recebimento e saque', () => {
  const fees = file('lib/public-fees.ts')
  const component = file('components/public-fee-tiers.tsx')
  const page = file('app/taxas/page.tsx')
  assert.match(fees, /receiptFixed: 'R\$ 0,65'/)
  assert.match(fees, /withdrawalFixed: 'R\$ 0,65'/)
  assert.doesNotMatch(fees, /0,25%|1,5%|exatamente R\$ 20,00/)
  assert.match(fees, /não divulgamos os contratos, custos internos/)
  assert.match(component, /Por saque processado/)
  assert.match(page, /PublicFeeTiers/)
  assert.doesNotMatch(page, /AccountFees|Mistic Pay|NakenPay/)
})

test('configurações não expõem edição de tarifas ao comerciante', () => {
  const settings = file('app/dashboard/settings/page.tsx')
  assert.doesNotMatch(settings, /Taxas e Planos|<PlanSettings/)
  assert.match(settings, /Segurança/)
})

test('páginas públicas estão no sitemap e no rodapé', () => {
  const sitemap = file('app/sitemap.ts')
  const footer = file('config/footer.ts')
  for (const path of ['/taxas', '/privacidade', '/suporte']) {
    assert.ok(existsSync(new URL(`../app${path}/page.tsx`, import.meta.url)), path)
    assert.ok(sitemap.includes(path), path)
    assert.ok(footer.includes(path), path)
  }
})

test('contato por e-mail e Discord em canais públicos', () => {
  assert.match(file('app/suporte/page.tsx'), /SUPPORT_EMAIL/)
  assert.match(file('lib/site-info.ts'), /suporte@nextsafepay.online/)
  assert.match(file('components/discord-support-link.tsx'), /discord/)
})

test('não anuncia suporte a cartão ou licença financeira nos termos', () => {
  const terms = file('app/terms/page.tsx')
  assert.doesNotMatch(terms, /Cartão de Crédito\/Débito e Criptomoedas/)
  assert.doesNotMatch(file('components/footer.tsx'), /xx\.xxx\.xxx\/xxxx-xx/)
})

test('identidade visual tem ícone real', () => {
  assert.ok(existsSync(new URL('../public/favicon.ico', import.meta.url)))
  assert.match(file('components/icons.tsx'), /nextsafe\.webp/)
  assert.match(file('app/favicon.ico/route.ts'), /favicon\.ico/)
})
