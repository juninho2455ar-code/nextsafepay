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

test('três etapas da animação de scroll estão implementadas', () => {
  const source = load('components/home/blue-scroll-experience.tsx')
  for (const label of ['COBRANÇA', 'CONFIRMAÇÃO', 'FINANCEIRO']) assert.ok(source.includes(label))
  assert.match(source, /useScroll\(/)
  assert.match(source, /useTransform\(/)
  assert.match(source, /useSpring\(/)
  assert.match(source, /useMotionValueEvent\(/)
  assert.match(source, /useReducedMotion\(/)
  assert.match(source, /href="\/signup"/)
})

test('3D, efeito líquido e scroll fixo têm estilos próprios', () => {
  const css = load('app/blue-scroll-experience.css')
  for (const token of ['position:sticky', 'perspective:1100px', 'nsp-liquid-blob', 'nsp-scroll-satellite', 'nsp-scroll-progress-track']) assert.ok(css.includes(token))
  assert.ok(css.includes('@media(max-width:740px)'))
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'))
})

test('melhorias de scroll não afetam os caminhos financeiros', () => {
  const client = load('components/layout-client.tsx')
  assert.match(client, /isHome \? 'overflow-x-clip' : 'overflow-x-hidden'/)
  assert.match(client, /hideLayout = pathname\?\.startsWith\('\/dashboard'\)/)
  assert.match(load('components/home/home-motion.tsx'), /IntersectionObserver/)
})
