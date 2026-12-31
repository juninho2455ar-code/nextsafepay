# Política de segurança

## Como relatar uma vulnerabilidade

Não abra issue pública com detalhes exploráveis, segredos ou dados de usuários.

Use o recurso **Report a vulnerability** na aba **Security** do repositório
GitHub, quando disponível. Se ele não estiver disponível, envie um relato
resumido para `suporte@nextsafepay.online` com o assunto
`[SEGURANÇA] NextSafePay`, sem anexar credenciais reais.

Inclua, quando possível:

- descrição do impacto;
- rota, arquivo ou componente afetado;
- passos mínimos para reproduzir em ambiente de teste;
- versão ou commit testado;
- sugestão de correção, se tiver.

Não acesse contas de terceiros, não movimente valores reais e não colete dados
além do mínimo necessário para demonstrar o problema.

## Segredos expostos

Se uma chave, token ou senha foi exposto:

1. revogue ou rotacione o segredo imediatamente no serviço de origem;
2. atualize frontend e backend com o novo valor;
3. invalide sessões ou tokens derivados quando aplicável;
4. só depois limpe código e histórico Git.

Apagar o segredo de um commit novo não o remove de clones, forks ou commits
antigos.

## Escopo

Este repositório contém o frontend e o proxy server-side. Vulnerabilidades no
backend financeiro, provedores Pix ou infraestrutura devem ser relatadas ao
responsável por esses serviços. Ainda assim, avise se uma falha deste frontend
permitir contornar autenticação, autorização ou assinatura de requisições.
