import type { MetadataRoute } from 'next'

// Apenas URLs públicas e existentes. Não incluir rotas privadas,
// dinâmicas sem lista canônica, ou redirecionamentos como /pricing.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
const publicPages = [
  { path: '/', priority: 1 },
  { path: '/about', priority: .8 },
  { path: '/terms', priority: .6 },
  { path: '/central-legal', priority: .6 },
  { path: '/taxas', priority: .8 },
  { path: '/privacidade', priority: .6 },
  { path: '/politica-de-cookies', priority: .6 },
  { path: '/suporte', priority: .7 },
  { path: '/docs', priority: .8 },
  { path: '/changelogs', priority: .6 },
  { path: '/docs/afiliados/atualizar-codigo', priority: .6 },
  { path: '/docs/afiliados/estatisticas', priority: .6 },
  { path: '/docs/afiliados/meus-dados', priority: .6 },
  { path: '/docs/afiliados/registrar', priority: .6 },
  { path: '/docs/afiliados/validar-codigo', priority: .6 },
  { path: '/docs/introducao/autenticacao', priority: .6 },
  { path: '/docs/introducao/erros', priority: .6 },
  { path: '/docs/introducao/rate-limits', priority: .6 },
  { path: '/docs/introducao/visao-geral', priority: .6 },
  { path: '/docs/introducao/webhooks', priority: .6 },
  { path: '/docs/pagamentos/consultar', priority: .6 },
  { path: '/docs/pagamentos/criar', priority: .6 },
  { path: '/docs/pagamentos/enviar', priority: .6 },
  { path: '/docs/pagamentos/listar', priority: .6 },
  { path: '/docs/saques/consultar', priority: .6 },
  { path: '/docs/saques/listar', priority: .6 },
  { path: '/docs/saques/pix', priority: .6 },
  { path: '/docs/transferencias/interna', priority: .6 },
  { path: '/docs/usuario/atualizar', priority: .6 },
  { path: '/docs/usuario/obter', priority: .6 },
  { path: '/docs/usuario/registrar', priority: .6 },
  { path: '/docs/usuario/saldo', priority: .6 },
  { path: '/docs/usuario/transacoes', priority: .6 },
] as const

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((page) => ({
    url: `${siteUrl}${page.path}`,
    priority: page.priority,
  }))
}
