export const scopeLabels: Record<string, string> = {
  'balance:read': 'Consultar saldo e limites',
  'transactions:read': 'Consultar cobranças e saques',
  'pix:create': 'Gerar cobranças Pix',
  'withdraw:request': 'Solicitar saques com sua confirmação',
}
export const scopeDescriptions: Record<string, string> = {
  'balance:read': 'Acompanhar o saldo disponível da sua carteira.',
  'transactions:read': 'Ler valores, descrições e status das movimentações.',
  'pix:create': 'Criar cobranças para receber, com as tarifas da sua conta.',
  'withdraw:request': 'Preparar valor e destino. O envio exige seu PIN no painel.',
}
export type AiAction = {
  actionId: string; kind: string; name: string; status: string; createdAt: string; expiresAt: string;
  payload: { amountCents: number; feeCents: number; netCents: number; pixKey?: string; pixKeyType?: string; provider?: string; description: string };
  result?: { status: number; body: { error?: string; message?: string; pending?: boolean; data?: { id?: string } } };
}
export type AiGrant = { _id: string; name: string; scopes: string[]; createdAt: string; lastUsedAt?: string; expiresAt: string; revokedAt?: string }
export type AiOverview = {
  endpoint: string; grants: AiGrant[]; actions: AiAction[]; transferSecurityEnabled: boolean;
  events: { _id: string; name: string; operation: string; outcome: string; createdAt: string }[];
}
export const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const date = (value: string) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
export const statusLabels: Record<string, string> = { pending: 'Aguardando você', processing: 'Processando · confira o extrato', submitted: 'Enviado para processamento', uncertain: 'Verifique no extrato', failed: 'Não concluído', rejected: 'Recusado', cancelled: 'Cancelado', expired: 'Expirado' }
