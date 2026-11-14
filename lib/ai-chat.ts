import { getToken } from './auth'

export type AiChatMessage = { role: 'user' | 'assistant'; content: string }
export type AiChatActionData = { value?: string | number; amount?: string | number; pixKey?: string; pixKeyType?: string; description?: string; [key: string]: unknown }
export type AiChatAction = {
  type: 'explain' | 'show_balance' | 'show_last_transactions' | 'create_payment' | 'create_transfer'
  data?: AiChatActionData
}
type Context = { name?: string; balance?: number; plan?: string }
type ParsedAction = { action: AiChatAction; start: number; end: number }

const actionTypes = new Set<AiChatAction['type']>([
  'explain', 'show_balance', 'show_last_transactions', 'create_payment', 'create_transfer',
])

function asAction(value: unknown): AiChatAction | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as { type?: unknown; data?: unknown }
  if (typeof candidate.type !== 'string' || !actionTypes.has(candidate.type as AiChatAction['type'])) return null
  if (candidate.data !== undefined && (!candidate.data || typeof candidate.data !== 'object' || Array.isArray(candidate.data))) return null
  const data = candidate.data as Record<string, unknown> | undefined
  if (data) {
    for (const key of ['value', 'amount']) if (data[key] !== undefined && typeof data[key] !== 'string' && typeof data[key] !== 'number') return null
    for (const key of ['pixKey', 'pixKeyType', 'description']) if (data[key] !== undefined && typeof data[key] !== 'string') return null
  }
  return { type: candidate.type as AiChatAction['type'], ...(data ? { data: data as AiChatActionData } : {}) }
}

function decodeAction(json: string): AiChatAction | null {
  try {
    const parsed = JSON.parse(json) as { action?: unknown }
    return asAction(parsed) || asAction(parsed.action)
  } catch {
    return null
  }
}

function findAction(content: string): ParsedAction | null {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/gi
  for (const match of content.matchAll(fenced)) {
    const start = match.index ?? 0
    const action = decodeAction(match[1])
    if (action) return { action, start, end: start + match[0].length }
  }

  const trimmed = content.trim()
  const offset = content.indexOf(trimmed)
  const direct = decodeAction(trimmed)
  if (direct) return { action: direct, start: offset, end: offset + trimmed.length }

  const start = content.indexOf('{')
  if (start < 0) return null
  let depth = 0, quoted = false, escaped = false
  for (let i = start; i < content.length; i++) {
    const char = content[i]
    if (quoted) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') quoted = false
      continue
    }
    if (char === '"') quoted = true
    else if (char === '{') depth++
    else if (char === '}' && --depth === 0) {
      const action = decodeAction(content.slice(start, i + 1))
      if (action) return { action, start, end: i + 1 }
      return null
    }
  }
  return null
}

export function parseAIAction(content: string): AiChatAction | null {
  return findAction(content)?.action ?? null
}

export function cleanContentForDisplay(content: string): string {
  const parsed = findAction(content)
  if (!parsed) return content.trim()
  return `${content.slice(0, parsed.start)} ${content.slice(parsed.end)}`.trim()
}

export function buildSystemContext({ name, balance, plan }: Context): string {
  const balanceText = typeof balance === 'number'
    ? (balance / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : 'indisponível'
  return [
    'Você é o assistente da NextSafePay. Responda em português brasileiro, com clareza e sem inventar dados.',
    `Titular: ${name || 'cliente'}; plano: ${plan || 'FREE'}; saldo atual: ${balanceText}.`,
    'Para consultas de saldo, responda somente com JSON: {"type":"show_balance"}.',
    'Para últimas movimentações, responda somente com JSON: {"type":"show_last_transactions"}.',
    'Para gerar cobrança Pix, use {"type":"create_payment","data":{"value":100,"description":"..."}}, com o valor em reais.',
    'Para solicitar transferência Pix, use {"type":"create_transfer","data":{"amount":100,"pixKey":"...","description":"..."}}, com o valor em reais.',
    'Nunca invente uma chave Pix, não solicite senha, PIN ou código de segurança no chat. Se faltarem dados, faça uma pergunta em texto simples.',
    'Operações financeiras sempre exigem confirmação explícita do titular no painel.',
  ].join(' ')
}

export async function sendAIMessage(messages: AiChatMessage[]): Promise<{ content: string; action?: AiChatAction }> {
  const token = getToken()
  if (!token) throw new Error('Sua sessão expirou. Entre novamente para usar o assistente.')

  const response = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ messages }),
    cache: 'no-store',
  })
  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
      ? data.error
      : 'Não foi possível consultar o assistente.'
    throw new Error(message)
  }
  if (!data || typeof data !== 'object' || !('content' in data) || typeof data.content !== 'string') {
    throw new Error('Resposta inválida do assistente.')
  }
  const content = data.content
  return { content, ...(parseAIAction(content) ? { action: parseAIAction(content)! } : {}) }
}
