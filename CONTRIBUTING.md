# Contribuindo

Obrigado por ajudar a melhorar o NextSafePay.

## Antes de começar

- Procure issues existentes antes de abrir uma nova.
- Para mudanças grandes, abra uma issue e explique problema, proposta e impacto.
- Nunca inclua segredos, dados de clientes, chaves Pix reais, tokens ou prints
  com informações financeiras.
- Use somente backend, contas e dados de teste.

## Desenvolvimento

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Leia [CONFIGURACAO.md](CONFIGURACAO.md) para configurar o ambiente.

## Pull requests

1. Crie uma branch a partir de `main`.
2. Faça uma mudança focada por pull request.
3. Atualize documentação e testes quando o comportamento mudar.
4. Rode:

   ```bash
   pnpm test
   pnpm typecheck
   pnpm build
   ```

5. Descreva o problema, a solução, como testou e qualquer impacto em
   segurança, autenticação, pagamentos ou compatibilidade com o backend.

Mudanças em autenticação, autorização, assinatura de requisições, saldo,
saque, transferência ou dados pessoais exigem revisão especialmente cuidadosa.
Não enfraqueça validações do servidor para fazer um fluxo funcionar no cliente.

## Estilo

- Mantenha o padrão TypeScript/React já usado no arquivo alterado.
- Prefira nomes claros em português ou inglês, sem misturar os dois sem motivo.
- Evite refatorações grandes junto de correções pequenas.
- Preserve acessibilidade, foco visível, textos alternativos e movimento
  reduzido.

Ao contribuir, você concorda que sua contribuição seja distribuída sob a
licença MIT do projeto, respeitados os direitos de terceiros indicados em
`NOTICE.md`.
