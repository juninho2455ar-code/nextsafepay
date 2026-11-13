import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const file = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')
const description = 'A NextSafePay é uma plataforma de pagamentos online que oferece soluções para receber, enviar e gerenciar pagamentos via Pix.'

test('descrição oficial presente na home e metadata', () => {
  assert.match(file('app/page.tsx'), new RegExp(description))
  assert.match(file('app/layout.tsx'), new RegExp(description))
})

test('tarifas Pix públicas exibem componentes fixos e percentuais informados', () => {
  const fees = file('lib/public-fees.ts')
  const component = file('components/public-fee-tiers.tsx')
  for (const value of ['R$ 0,55', '1,5%', '1%', 'R$ 0,35', '0,25%', 'R$ 0,60']) {
    assert.ok(fees.includes(value), value)
  }
  for (const value of ['R$ 2,05', 'R$ 1,55', 'R$ 0,38', 'R$ 0,63']) {
    assert.ok(fees.includes(value), value)
  }
  assert.match(fees, /exatamente R\$ 20,00/)
  assert.match(fees, /não divulgamos os contratos, custos internos/)
  assert.match(component, /useCommercialFeeTiers/)
  assert.match(component, /getCommercialFeeLabel/)
  assert.match(component, /getCommercialFeeCents/)
  const page = file('app/taxas/page.tsx')
  assert.match(page, /PublicFeeTiers/)
  assert.match(page, /AccountFees/)
  assert.doesNotMatch(page, /Mistic Pay|NakenPay/)
  assert.doesNotMatch(component, /Mistic Pay|NakenPay/)
})

test('exemplos das tarifas informadas correspondem à fórmula fixa + percentual', () => {
  const calc = (valor, fixa, percentual) => Math.round((fixa + valor * percentual / 100) * 100) / 100
  assert.equal(calc(100, 0.55, 1.5), 2.05)
  assert.equal(calc(100, 0.55, 1), 1.55)
  assert.equal(calc(12, 0.35, 0.25), 0.38)
  assert.equal(calc(12, 0.60, 0.25), 0.63)
})

test('configurações exibe referências públicas e condições comerciais do backend', () => {
  const planSettings = file('app/dashboard/settings/PlanSettings.tsx')
  const component = file('components/account-fees.tsx')
  assert.match(planSettings, /PublicFeeTiers/)
  assert.match(planSettings, /AccountFees/)
  assert.match(component, /getMyPlan/)
  assert.match(component, /getBalance/)
  assert.doesNotMatch(component, /providerWithdrawFees|basisPoints|fixedCents/)
  assert.doesNotMatch(component, /Mistic Pay|NakenPay/)
  assert.doesNotMatch(component, /apiGet\(.+admin\/providers/)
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
