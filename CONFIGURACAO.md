# Configuração do NextSafePay

Este guia explica **o que configurar, onde configurar e quais valores precisam
ser iguais no frontend e no backend**.

> Este repositório é o frontend. Sem um backend compatível, as páginas públicas
> podem abrir, mas login, saldo, Pix, dashboard e painel administrativo não
> funcionarão por completo.

## 1. Configuração local

Na raiz do projeto:

```bash
pnpm install
cp .env.example .env.local
```

Edite `.env.local`, depois rode:

```bash
pnpm dev
```

O arquivo `.env.local` está no `.gitignore` e nunca deve ser commitado.

## 2. Variáveis

### Públicas

Variáveis começadas por `NEXT_PUBLIC_` são incorporadas ao código enviado ao
navegador. Elas podem ser vistas por qualquer visitante.

| Variável | Exemplo | Para que serve |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL canônica usada em metadados, sitemap e robots |
| `NEXT_PUBLIC_BACKEND_URL` | `http://localhost:3001` | origem pública para estatísticas e avatares |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | valor do Cloudflare | chave pública do widget Turnstile |

Não coloque senha, token, chave privada ou segredo em nenhuma delas.

### Somente no servidor

Estas variáveis são lidas pelas rotas internas do Next.js e não devem ir para
o navegador:

| Variável | Obrigatória | Para que serve |
| --- | --- | --- |
| `BACKEND_URL` | sim | origem do backend, sem `/api` no final |
| `FRONTEND_URL` | recomendada | origem pública do frontend enviada ao backend |
| `FRONTEND_API_KEY` | sim | chave compartilhada enviada no cabeçalho `X-API-Key` |
| `REQUEST_SIGNING_SECRET` | sim | segredo HMAC das operações financeiras sensíveis |
| `AI_API_URL` | não | endpoint completo do serviço de IA |
| `AI_API_KEY` | não | chave Bearer do serviço de IA |

`FRONTEND_API_KEY` e `REQUEST_SIGNING_SECRET` precisam ter exatamente os
mesmos valores configurados no backend. Use segredos diferentes um do outro.

Para gerar um segredo forte no Linux/macOS:

```bash
openssl rand -hex 32
```

Gere um valor para cada segredo. Não reutilize senha de conta, chave de
provedor Pix ou token de outro serviço.

## 3. Backend compatível

O proxy interno transforma chamadas do navegador assim:

```text
/api/proxy/v1/...  →  BACKEND_URL/api/v1/...
```

Por isso, se o backend roda em `http://localhost:3001`, configure:

```dotenv
BACKEND_URL=http://localhost:3001
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

Não acrescente `/api` ao final dessas URLs.

O backend precisa, entre outras responsabilidades:

- validar JWT, papel do usuário e propriedade dos recursos;
- validar `X-API-Key` nas chamadas vindas do frontend;
- validar timestamp e assinatura HMAC nas rotas sensíveis;
- validar o token do Turnstile usando a **secret key** no servidor;
- guardar credenciais de provedores Pix somente no backend;
- aplicar idempotência, limites, auditoria e conciliação financeira.

A assinatura do frontend não substitui autenticação nem autorização no
backend.

## 4. Cloudflare Turnstile

1. Crie um widget Turnstile no painel da Cloudflare.
2. Adicione os hostnames usados: `localhost`, domínio de preview e domínio de
   produção, conforme o ambiente.
3. Coloque a **site key** em `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
4. Coloque a **secret key** somente no backend.
5. Configure o backend para validar o token recebido nas rotas protegidas.

Sem site key, o frontend não consegue solicitar o token do Turnstile. Se o
backend exigir captcha, login/cadastro/criação de cobrança podem falhar.

## 5. Recurso opcional de IA

Para ativar `/api/ai`, configure as duas variáveis:

```dotenv
AI_API_URL=https://seu-servico-de-ia.exemplo/api/gerar
AI_API_KEY=segredo-do-servico
```

O endpoint recebe `messages` e, opcionalmente, `imageBase64` e
`imageMimeType`, com autenticação `Authorization: Bearer <AI_API_KEY>`. Ele
deve responder JSON contendo `content`, `message` ou `text`.

Se não for usar IA, deixe as duas vazias. A rota responderá que o serviço não
está configurado, sem afetar o restante do frontend.

## 6. Deploy na Vercel

1. Importe o repositório na Vercel.
2. Confirme o framework **Next.js**.
3. Abra **Project → Settings → Environment Variables**.
4. Cadastre cada variável do `.env.example` com valores reais.
5. Selecione os ambientes corretos: Production, Preview e/ou Development.
6. Use URLs e segredos diferentes entre produção e ambientes de teste.
7. Faça um novo deploy depois de alterar variáveis.

Em produção, por exemplo:

```dotenv
NEXT_PUBLIC_SITE_URL=https://seu-dominio.com
FRONTEND_URL=https://seu-dominio.com
BACKEND_URL=https://api.seu-dominio.com
NEXT_PUBLIC_BACKEND_URL=https://api.seu-dominio.com
```

Os segredos devem ser cadastrados somente na Vercel e no backend, nunca no
GitHub, em issue, print ou mensagem.

## 7. Checklist antes de publicar o repositório

- [ ] Nenhum arquivo `.env` ou `.env.local` está versionado.
- [ ] Nenhuma chave real aparece no código, testes, imagens ou documentação.
- [ ] Chaves que já foram expostas foram revogadas e substituídas.
- [ ] O histórico Git foi auditado; remover um segredo só do commit atual não
      apaga os commits antigos.
- [ ] Nome, domínio, e-mail de suporte, textos legais e redes sociais foram
      revisados para o responsável pelo fork.
- [ ] Materiais de terceiros e marca foram conferidos em `NOTICE.md`.
- [ ] `pnpm test`, `pnpm typecheck` e `pnpm build` passam.
- [ ] O backend de produção não aceita segredos de desenvolvimento.
- [ ] Preview deployments não usam banco, provedor ou chaves de produção.

## 8. Problemas comuns

### `BACKEND_URL não está definido`

Confira se `.env.local` existe na raiz do frontend e reinicie `pnpm dev`.
Na Vercel, confira o ambiente selecionado e faça novo deploy.

### Backend responde 401 ou 403

Confira se `FRONTEND_API_KEY` é igual no frontend e no backend, se o JWT do
usuário é válido e se o backend permite a origem configurada em
`FRONTEND_URL`.

### Operação financeira falha por assinatura

Confira se `REQUEST_SIGNING_SECRET` é igual nos dois serviços e se os relógios
dos servidores estão sincronizados. Não tente resolver colocando o segredo em
uma variável `NEXT_PUBLIC_*`.

### Estatísticas ou avatar não carregam

Confira `NEXT_PUBLIC_BACKEND_URL`, CORS do backend e se a origem pública do
backend está acessível pelo navegador.

### IA retorna “não configurado”

Preencha `AI_API_URL` e `AI_API_KEY`, ou deixe o recurso desativado.
