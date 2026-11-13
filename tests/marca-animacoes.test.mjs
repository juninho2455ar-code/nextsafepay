import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')

test('logotipo oficial continua servido no caminho público original, sem margens excessivas', () => {
  const icon = read('components/icons.tsx')
  assert.match(icon, /src="\/nextsafe\.webp"/)
  assert.match(icon, /Logotipo NextSafePay/)
  assert.ok(statSync(new URL('public/nextsafe.webp', root)).size > 1000)
})

test('logotipo real substitui letras improvisadas nas três telas da experiência Pix', () => {
  const scroll = read('components/home/blue-scroll-experience.tsx')
  assert.equal((scroll.match(/<Logo size=\{25\}/g) || []).length, 3)
  assert.doesNotMatch(scroll, /nsp-sim-brandmark">N</)
  assert.match(scroll, /nsp-scroll-top-brand/)
  assert.match(scroll, /nsp-scroll-brand-orb/)
})

test('áreas públicas têm marca no mockup, serviço, API e CTA de fechamento', () => {
  assert.match(read('components/home/phone-preview.tsx'), /nsp-phone-brand/)
  const page = read('app/page.tsx')
  for(const token of ['nsp-service-brand', 'nsp-api-brand', 'nsp-end-brand']) {
    assert.ok(page.includes(token), `Falta branding: ${token}`)
  }
})

test('scroll, redução de movimento e a aparência do painel não foram removidos', () => {
  const scroll = read('components/home/blue-scroll-experience.tsx')
  assert.match(scroll, /useScroll/)
  assert.match(scroll, /useReducedMotion/)
  assert.match(scroll, /prefersReducedMotion/)
  assert.match(read('app/brand-refinement.css'), /prefers-reduced-motion/)
  assert.match(read('app/page.tsx'), /<BlueScrollExperience \/>/)
})
