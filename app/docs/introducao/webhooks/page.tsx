'use client'

import { DocPageHeader, CodeBlock, Callout } from '@/components/docs/doc-components'

const events = [
  { event: 'payment.approved', trigger: 'Pix recebido e creditado na conta' },
]

export default function WebhooksPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10 md:py-14">
      <DocPageHeader
        badge="Introdução"
        title="Webhooks"
        description="Configure uma URL de webhook ao registrar ou atualizar sua conta. A NextSafe enviará eventos em tempo real para sua URL quando uma cobrança Pix for confirmada."
      />

      <div className="mb-8">
        <h2 className="text-[17px] font-semibold text-foreground mb-4">Eventos disponíveis</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-foreground/10">
                {['Evento', 'Gatilho'].map(col => (
                  <th key={col} className="text-left py-2.5 px-3 text-[10px] font-semibold text-foreground/30 uppercase tracking-wider font-mono">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map(({ event, trigger }) => (
                <tr key={event} className="border-b border-foreground/[0.06] last:border-0 hover:bg-foreground/[0.02]">
                  <td className="py-3 px-3 font-mono text-[12px] text-primary">{event}</td>
                  <td className="py-3 px-3 text-foreground/50">{trigger}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-[17px] font-semibold text-foreground mb-4">Payload do webhook</h2>
        <CodeBlock lang="json">{`{
  "type": "payment",
  "event": "payment.approved",
  "timestamp": 1716700000000,
  "data": {
    "txid": "pix_abc123xyz",
    "amount": "100.00",
    "netAmount": "99.35",
    "fee": "0.65",
    "status": "approved",
    "approvedAt": 1716700000000
  }
}`}</CodeBlock>
      </div>

      <section className="mb-8">
        <h2 className="text-[17px] font-semibold text-foreground mb-4">Verificação da assinatura</h2>
        <p className="text-sm text-muted-foreground">O cabeçalho <code>X-Webhook-Signature</code> contém um HMAC-SHA256 do corpo bruto, assinado com a chave principal da conta. A assinatura inclui o prefixo <code>sha256=</code>.</p>
        <p className="mt-3 text-sm text-muted-foreground">Quando receber <code>X-Webhook-Signature-V2</code>, valide o HMAC de <code>timestamp.id.corpo</code> usando o valor de <code>X-Webhook-Timestamp</code> em segundos, <code>X-Webhook-Id</code> e o corpo bruto. Compare em tempo constante, aceite timestamps com até cinco minutos de diferença e processe cada ID uma vez. As retentativas mantêm o ID e usam um novo timestamp.</p>
        <p className="mt-3 text-sm text-muted-foreground">Valide a assinatura antes de interpretar o JSON. Mantenha a chave no servidor e use HTTPS no endereço de entrega.</p>
      </section>

      <Callout type="info">
        Sua URL de webhook deve responder com <strong>HTTP 2xx</strong> em até 10 segundos.
        Configure em <code className="font-mono text-[12px] text-primary">PUT /user/update</code> com o campo <code className="font-mono text-[12px] text-primary">webhookUrl</code>.
      </Callout>
    </div>
  )
}
