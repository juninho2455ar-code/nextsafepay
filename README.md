# NextSafePay

[![CI](https://github.com/juninho2455ar-code/nextsafepay/actions/workflows/ci.yml/badge.svg)](https://github.com/juninho2455ar-code/nextsafepay/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Frontend open source da **NextSafePay**, uma plataforma brasileira para criar,
receber, enviar e acompanhar pagamentos via Pix. O projeto reúne site público,
documentação da API, checkout, dashboard do usuário e painel administrativo em
uma aplicação Next.js.

> **Importante:** este repositório contém somente o frontend e um proxy
> server-side. Ele não inclui o backend financeiro, banco de dados, provedores
> Pix ou credenciais de produção. Para operar o sistema completo é necessário
> um backend compatível com as rotas consumidas em `lib/` e documentadas em
> `app/docs/`.

## O que existe aqui

- Site institucional, páginas de taxas, suporte e documentos legais;
- documentação pública da API Pix, webhooks, afiliados e integrações;
- cadastro, login e recuperação de acesso;
- dashboard com saldo, transações, depósitos, transferências e saques;
- links de pagamento e checkout público;
- credenciais de API e configurações da conta;
- programa de afiliados e metas;
- painel administrativo para usuários, operações, taxas, planos, provedores,
  anúncios, incidentes e redes sociais;
- proxy interno que mantém as chaves do backend fora do navegador;
- assinatura HMAC server-side para operações financeiras sensíveis;
- integração opcional com um serviço de IA configurável;
- PWA, acessibilidade, movimento reduzido e interface responsiva.

## Stack

- Next.js 16 e React 19
- TypeScript
- Tailwind CSS 4
- Radix UI/shadcn/ui
- pnpm

## Começando

Requisitos:

- Node.js 20.9 ou superior;
- pnpm 9 ou superior;
- um backend compatível rodando localmente ou em um ambiente de testes.

```bash
git clone https://github.com/juninho2455ar-code/nextsafepay.git
cd nextsafepay
pnpm install
cp .env.example .env.local
pnpm dev
```

Depois abra <http://localhost:3000>.

Antes de usar login, dashboard ou pagamentos, preencha o `.env.local`. O passo
a passo completo, incluindo onde obter cada valor e onde configurar na Vercel,
está em **[CONFIGURACAO.md](CONFIGURACAO.md)**.

## Variáveis de ambiente

Resumo rápido:

| Variável | Onde roda | Obrigatória | Finalidade |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | público | recomendada | URL canônica do frontend |
| `NEXT_PUBLIC_BACKEND_URL` | público | recomendada | estatísticas e avatares |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | público | opcional | chave pública do Turnstile |
| `BACKEND_URL` | servidor | sim | origem do backend, sem `/api` |
| `FRONTEND_URL` | servidor | recomendada | origem enviada ao backend |
| `FRONTEND_API_KEY` | servidor | sim | autenticação frontend → backend |
| `REQUEST_SIGNING_SECRET` | servidor | sim | assinatura HMAC de rotas sensíveis |
| `AI_API_URL` | servidor | opcional | endpoint do serviço de IA |
| `AI_API_KEY` | servidor | opcional | chave do serviço de IA |

Nunca coloque segredo em variável `NEXT_PUBLIC_*`: tudo com esse prefixo pode
ser lido no navegador.

## Scripts

```bash
pnpm dev        # desenvolvimento
pnpm test       # testes automatizados
pnpm typecheck  # verificação TypeScript
pnpm build      # build de produção
pnpm check      # testes + typecheck + build
pnpm start      # servidor de produção após o build
```

## Estrutura

```text
app/          rotas, páginas públicas, dashboard, docs e APIs internas
components/   componentes de interface e domínio
hooks/        hooks React
lib/          clientes da API, autenticação, carteira e utilidades
public/       imagens, manifesto e service worker
scripts/      verificações visuais e utilitários de desenvolvimento
tests/        testes automatizados
```

## Segurança

- Segredos ficam somente em variáveis de ambiente do servidor.
- O navegador chama `/api/proxy`; a chave do backend é injetada no servidor.
- Operações financeiras sensíveis recebem assinatura HMAC no servidor.
- Não use dados reais de clientes, chaves Pix reais ou credenciais de produção
  em issues, testes, capturas de tela ou pull requests.
- Se uma chave já foi exposta, removê-la do código não basta: **revogue e gere
  outra** no serviço correspondente.

Para relatar uma vulnerabilidade, siga [SECURITY.md](SECURITY.md). Não abra uma
issue pública com detalhes exploráveis ou segredos.

## Contribuindo

Contribuições são bem-vindas. Leia [CONTRIBUTING.md](CONTRIBUTING.md), abra uma
issue para discutir mudanças grandes e envie pull requests pequenos, testados e
sem dados sensíveis.

## Licença e marca

O código original é distribuído sob a [licença MIT](LICENSE). Nome, logotipos,
identidade visual e materiais de terceiros não são relicenciados por ela;
consulte [NOTICE.md](NOTICE.md) e
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Este software é fornecido sem garantia. Quem operar um serviço de pagamentos
é responsável por licenças, contratos com provedores, compliance, segurança,
privacidade e obrigações legais aplicáveis.
