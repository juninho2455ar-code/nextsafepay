import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const load = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

test('preserva o hero do ZIP de origem e troca apenas o bloco azul', () => {
  const page = load('app/page.tsx')
  assert.match(page, /Sua operação cresce/)
  assert.match(page, /nextsafe-home-hero\.png/)
  assert.match(page, /<PhonePreview\s*\/>/)
  assert.match(page, /<BlueScrollExperience\s*\/>/)
  assert.doesNotMatch(page, /<section className="nsp-blue-feature"/)
})

test('fluxo Pix explica as etapas sem prender a rolagem', () => {
  const source = load('components/home/blue-scroll-experience.tsx')
  for (const label of ['Crie a cobrança.', 'Acompanhe o pagamento.', 'Confira o saldo.']) assert.ok(source.includes(label))
  assert.match(source, /id="experiencia-pix"/)
  assert.match(source, /Interface ilustrativa/)
  assert.doesNotMatch(source, /useScroll|setInterval/)
})

test('melhorias de scroll não afetam os caminhos financeiros', () => {
  const client = load('components/layout-client.tsx')
  assert.match(client, /isHome \? 'overflow-x-clip' : 'overflow-x-hidden'/)
  assert.match(client, /hideLayout = pathname\?\.startsWith\('\/dashboard'\)/)
  assert.match(load('components/home/home-motion.tsx'), /IntersectionObserver/)
})
