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


test('áreas públicas têm marca no mockup, serviço, API e CTA de fechamento', () => {
  const page = read('app/page.tsx')
  for(const token of ['sp-products-title', 'sp-integrate-title', 'sp-final']) {
    assert.ok(page.includes(token), `Falta branding: ${token}`)
  }
})

test('movimento reduzido preserva conteúdo e rotas financeiras', () => {
  assert.match(read('app/editorial-redesign.css'), /prefers-reduced-motion:reduce/)
  assert.match(read('components/scroll-reveal.tsx'), /IntersectionObserver/)
  assert.match(read('components/layout-client.tsx'), /hideLayout = pathname\?\.startsWith/)
})
