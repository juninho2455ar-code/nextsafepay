import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/legal-page'
import { SUPPORT_EMAIL } from '@/lib/site-info'

export const metadata: Metadata = {
  title: 'Política de Privacidade | NextSafePay',
  description: 'Como a NextSafePay trata informações de cadastro, segurança, pagamentos Pix e navegação.',
  alternates: { canonical: '/privacidade' },
}

export default function PrivacyPage() {
  return <LegalPage eyebrow="privacidade" title="Política de Privacidade." description="Uma visão clara sobre os dados necessários para operar a NextSafePay e proteger a sua conta." date="9 de novembro de 2026" sections={[
    {id:'dados',title:'1. Dados tratados',content:<p>Podem ser tratados dados de identificação e contato (como nome, e-mail, CPF ou CNPJ e telefone), credenciais e fatores de autenticação, dados técnicos de acesso e registros de cobranças, saldos, saques e transações Pix.</p>},
    {id:'finalidades',title:'2. Para que os dados são utilizados',content:<ul><li>Criar e manter a conta e autenticar acessos.</li><li>Registrar, processar, consultar e conciliar operações Pix.</li><li>Realizar controles contra fraude, abuso e acesso indevido.</li><li>Prestar suporte e cumprir obrigações legais ou regulatórias aplicáveis.</li><li>Melhorar o funcionamento e a usabilidade, quando existir base legal adequada.</li></ul>},
    {id:'compartilhamento',title:'3. Serviços e parceiros',content:<p>Alguns dados podem ser necessários para provedores de pagamentos, serviços de hospedagem e segurança, verificação de identidade e atendimento. Cada compartilhamento deve estar ligado a uma finalidade legítima e observar as medidas contratuais e técnicas cabíveis. A NextSafePay não informa publicamente os custos comerciais negociados com as provedoras.</p>},
    {id:'seguranca',title:'4. Segurança da informação',content:<p>A plataforma deve empregar medidas proporcionais de proteção, como controle de acesso, autenticação e registro de operações. Nenhum serviço online é absolutamente imune a incidentes. Credenciais de API não devem ser colocadas em código público.</p>},
    {id:'retencao',title:'5. Armazenamento e retenção',content:<p>Os dados devem ser mantidos pelo tempo necessário para cumprir as finalidades do serviço, deveres legais, prevenção a fraude e defesa de direitos. O prazo específico por categoria precisa ser confirmado no inventário de dados e nos contratos com operadores antes da publicação definitiva.</p>},
    {id:'direitos',title:'6. Seus direitos',content:<p>O titular pode solicitar informações, acesso, correção e demais direitos previstos na LGPD, respeitadas as hipóteses legais de conservação e outras limitações aplicáveis. Utilize o e-mail de contato abaixo para encaminhar a solicitação.</p>},
    {id:'cookies',title:'7. Cookies e tecnologias semelhantes',content:<p>Recursos essenciais de sessão, prevenção a abuso e preferências do navegador podem utilizar cookies ou armazenamento local. Ferramentas analíticas opcionais, quando disponíveis, dependem da escolha de privacidade. Consulte a <Link href="/politica-de-cookies">Política de Cookies</Link> para saber mais e atualizar preferências.</p>},
    {id:'alteracoes',title:'8. Atualizações desta política',content:<p>Esta política poderá ser revisada para refletir ajustes no funcionamento da plataforma, requisitos legais e fornecedores. Mudanças relevantes deverão ser comunicadas de maneira adequada.</p>},
    {id:'contato',title:'9. Canal de privacidade',content:<><p>E-mail de contato: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Consulte também os <Link href="/terms">Termos de Uso</Link>.</p><div className="nsp-legal-note">Antes de publicar como política definitiva, valide a identificação do controlador, o inventário de dados, a lista de operadores e os prazos de retenção.</div></>},
  ]} />
}
