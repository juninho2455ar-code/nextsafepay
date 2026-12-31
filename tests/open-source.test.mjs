import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('documentação e licença open source estão presentes', () => {
  assert.match(read('LICENSE'), /MIT License/)
  assert.match(read('README.md'), /CONFIGURACAO\.md/)
  assert.match(read('CONFIGURACAO.md'), /FRONTEND_API_KEY/)
  assert.match(read('CONFIGURACAO.md'), /REQUEST_SIGNING_SECRET/)
  assert.match(read('SECURITY.md'), /rotacione o segredo/i)
})

test('modelo de ambiente não expõe segredo público', () => {
  const env = read('.env.example')
  assert.doesNotMatch(env, /^NEXT_PUBLIC_.*(?:SECRET|PRIVATE|PASSWORD|API_KEY)=/m)
  assert.match(env, /^BACKEND_URL=/m)
  assert.match(env, /^FRONTEND_API_KEY=/m)
  assert.match(env, /^REQUEST_SIGNING_SECRET=/m)
})

test('código removido não volta a expor segredo ou endpoint fixo', () => {
  assert.equal(existsSync(new URL('../lib/requestSigning.ts', import.meta.url)), false)
  assert.equal(existsSync(new URL('../components/home/intro', import.meta.url)), false)
  assert.doesNotMatch(read('app/api/ai/route.ts'), /squareweb|https:\/\/[^'"]+\/api\//)
  assert.match(read('app/api/ai/route.ts'), /process\.env\.AI_API_URL/)
  assert.doesNotMatch(read('lib/social-links.ts'), /discord\.gg\/[A-Za-z0-9]+/)
})
