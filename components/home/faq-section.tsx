'use client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const FAQS = [
  {
    question: 'Quanto custa para criar uma conta?',
    answer: 'Criar uma conta é gratuito, sem mensalidade. Consulte as tarifas de recebimento e saque na página de taxas da plataforma.',
  },
  {
    question: 'Quanto tempo leva para o pagamento ser confirmado?',
    answer: 'As informações da cobrança são atualizadas conforme o processamento da operação. Consulte o status no painel antes de considerar o Pix confirmado.',
  },
  {
    question: 'Posso usar CPF ou preciso de CNPJ?',
    answer: 'A plataforma permite cadastro com CPF ou CNPJ, sujeito aos requisitos de cadastro e verificação aplicáveis à sua conta.',
  },
  {
    question: 'A NextSafePay oferece API?',
    answer: 'Sim. A documentação explica como integrar a criação e a consulta de cobranças Pix ao seu sistema. Mantenha suas credenciais protegidas no servidor.',
  },
  {
    question: 'Quais formas de pagamento estão disponíveis?',
    answer: 'Atualmente a NextSafePay trabalha com Pix. Não anunciamos pagamentos por cartão ou boleto como disponíveis na plataforma.',
  },
  {
    question: 'Onde encontro as opções de segurança?',
    answer: 'Acesse as configurações de sua conta para consultar os recursos de segurança, como a proteção para solicitar saques.',
  },
]

export function FaqSection() {
  return (
    <section className="ns-home-faq-section" aria-labelledby="ns-faq-title">
      <div className="ns-home-faq-intro">
        <div><span className="ns-home-kicker">DÚVIDAS FREQUENTES</span><h2 id="ns-faq-title">Tudo o que você precisa saber.</h2></div>
        <p>Respostas diretas sobre conta, pagamentos Pix, tarifas e integração.</p>
      </div>
      <div className="ns-home-faq-list">
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((faq, i) => (
            <AccordionItem className="ns-home-faq-item" key={faq.question} value={`faq-${i}`}>
              <AccordionTrigger className="ns-home-faq-trigger hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0872f9]">
                <span className="ns-home-faq-question"><span className="ns-home-faq-number">{String(i + 1).padStart(2, '0')}</span>{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="ns-home-faq-answer">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
