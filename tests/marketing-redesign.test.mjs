import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
const text = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url))

test('home usa o banner e o fundo visual fornecidos pelo responsável', () => {
  assert.match(text('app/page.tsx'), /nextsafe-home-hero\.png/)
  assert.match(text('app/page.tsx'), /nextsafe-social-banner\.png/)
  assert.ok(exists('public/nextsafe-home-hero.png'))
  assert.ok(exists('public/nextsafe-social-banner.png'))
})

test('páginas públicas novas e índice de sitemap', () => {
  for (const route of ['/about','/docs','/terms','/privacidade','/politica-de-cookies','/taxas','/suporte']) {
    assert.ok(exists(`app${route}/page.tsx`),route)
  }
  assert.match(text('app/sitemap.ts'), /\/politica-de-cookies/)
  assert.match(text('config/footer.ts'), /\/politica-de-cookies/)
})

test('analíticos não são montados automaticamente', () => {
  assert.doesNotMatch(text('app/layout.tsx'), /<Analytics\s*\/>/)
  assert.match(text('app/layout.tsx'), /<ConsentAnalytics\s*\/>/)
  assert.match(text('components/consent-analytics.tsx'), /readCookieConsent\(\) === 'analytics'/)
  assert.match(text('components/cookie-consent.tsx'), /Somente essenciais/)
  assert.match(text('components/cookie-consent.tsx'), /Aceitar analíticos/)
})

test('simulador usa Pix e tarifa fixa para todo valor', () => {
  const calculator = text('components/home/fee-calculator.tsx')
  const feeSource = text('lib/commercial-fees.ts')
  assert.match(calculator, /getCommercialFeeCents/)
  assert.match(calculator, /DEFAULT_COMMERCIAL_TIERS/)
  assert.match(feeSource, /fixedCents:65,basisPoints:0/g)
  assert.doesNotMatch(calculator, /isBoundary|cartão|boleto|crypto/i)
})

test('navegação do admin não foi modificada por este redesenho', () => {
  assert.ok(exists('app/dashboard/admin/page.tsx'))
  assert.ok(exists('components/protected-route.tsx'))
})
