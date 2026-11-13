import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/legal-page'
import { CookieSettingsButton } from '@/components/cookie-consent'
import { SUPPORT_EMAIL } from '@/lib/site-info'

export const metadata: Metadata = {
  title: 'Política de Cookies | NextSafePay',
  description: 'Saiba como a NextSafePay usa cookies essenciais, preferências e tecnologias analíticas opcionais.',
  alternates: { canonical: '/politica-de-cookies' },
}

export default function CookiePolicy() {
  return <LegalPage eyebrow="cookies" title="Política de Cookies." description="O que seu navegador armazena, por que isso acontece e quais escolhas estão disponíveis." date="9 de novembro de 2026" sections={[
    {id:'o-que-sao',title:'1. O que são cookies',content:<p>Cookies são pequenos dados armazenados pelo navegador durante o acesso a um site. Tecnologias semelhantes, como localStorage, podem guardar preferências ou informações técnicas. Nesta política, tratamos ambos os tipos quando têm finalidades semelhantes.</p>},
    {id:'uso',title:'2. O que utilizamos',content:<><p><strong>Essenciais:</strong> permitem manter o acesso à conta, proteger a sessão, executar verificações de segurança e concluir os fluxos necessários ao funcionamento da plataforma. Bloqueá-los pode impedir login e operações.</p><p><strong>Preferências:</strong> mantêm escolhas do usuário, como aparência do painel e a preferência de privacidade registrada no navegador.</p><p><strong>Analíticos opcionais:</strong> quando o usuário autoriza, usamos ferramentas de medição de acesso, como a Vercel Analytics integrada ao site, para compreender a navegação e melhorar a experiência. Elas não são necessárias para utilizar o serviço.</p></>},
    {id:'terceiros',title:'3. Serviços de terceiros',content:<p>Alguns recursos podem envolver fornecedores de processamento Pix, proteção contra automação, autenticação, hospedagem, verificação ou suporte. Esses serviços podem utilizar tecnologias próprias, de acordo com as políticas aplicáveis de cada fornecedor. O inventário técnico de cookies e operadores deve ser atualizado sempre que os serviços forem alterados.</p>},
    {id:'escolhas',title:'4. Como gerenciar suas escolhas',content:<><p>Você pode aceitar ou recusar ferramentas analíticas opcionais. A escolha fica salva no seu navegador e pode ser alterada pelo controle abaixo. Os recursos essenciais permanecem ativos quando necessários para a plataforma funcionar.</p><div className="mt-5"><CookieSettingsButton /></div><p className="mt-5">Também é possível apagar ou bloquear cookies nas configurações do navegador. Isso pode desconectar a sessão e impedir o uso de determinados recursos.</p></>},
    {id:'retencao',title:'5. Prazo de armazenamento',content:<p>Cookies e dados locais são conservados de acordo com sua finalidade, pelo período necessário ao funcionamento do recurso ou à preferência registrada. O período de cada item depende das configurações técnicas e dos serviços utilizados, que precisam ser conferidos no inventário de cookies.</p>},
    {id:'contato',title:'6. Contato e documentos relacionados',content:<p>Em caso de dúvida, contate <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Consulte também a <Link href="/privacidade">Política de Privacidade</Link> e os <Link href="/terms">Termos de Uso</Link>.</p>},
  ]} />
}
