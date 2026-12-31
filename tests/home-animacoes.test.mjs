import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const load = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

test('home atual apresenta hero, dashboard e experiência Pix', () => {
  const page = load('app/page.tsx')
  assert.match(page, /Pix para vender\./)
  assert.match(page, /nextsafe-home-hero\.png/)
  assert.match(page, /<DashboardPreview\s*\/>/)
  assert.match(page, /<ScrollExpand[\s>]/)
  assert.doesNotMatch(page, /<section className="nsp-blue-feature"/)
})


test('melhorias de scroll não afetam os caminhos financeiros', () => {
  const client = load('components/layout-client.tsx')
  assert.match(client, /isHome \? 'overflow-x-clip' : 'overflow-x-hidden'/)
  assert.match(client, /hideLayout = pathname\?\.startsWith\('\/dashboard'\)/)
  assert.match(load('components/scroll-reveal.tsx'), /IntersectionObserver/)
})
