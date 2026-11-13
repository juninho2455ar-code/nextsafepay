import { NextRequest, NextResponse } from 'next/server'

const MAX_BODY_BYTES = 6 * 1024 * 1024
const MAX_MESSAGES = 50
const MAX_MESSAGE_LENGTH = 30000
const AI_URL = 'https://project.squareweb.app/api/unlimited-generate'

function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: NextRequest) {
  const key = process.env.AI_API_KEY
  const backendUrl = process.env.BACKEND_URL
  const frontendKey = process.env.FRONTEND_API_KEY
  if (!key || !backendUrl || !frontendKey) return error(503, 'Serviço de IA não configurado')

  const authorization = req.headers.get('authorization')
  if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
    return error(401, 'Autenticação necessária')
  }

  try {
    const authResponse = await fetch(`${backendUrl.replace(/\/$/, '')}/api/v1/auth/me`, {
      headers: { Authorization: authorization, 'X-API-Key': frontendKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (authResponse.status === 401 || authResponse.status === 403) return error(401, 'Autenticação inválida')
    if (!authResponse.ok) return error(503, 'Autenticação indisponível')
    const auth = await authResponse.json()
    if (auth.success !== true || !auth.user) return error(401, 'Autenticação inválida')

    const reader = req.body?.getReader()
    if (!reader) return error(400, 'Requisição inválida')
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        await reader.cancel()
        return error(413, 'Requisição muito grande')
      }
      chunks.push(value)
    }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
    let body: any
    try { body = JSON.parse(new TextDecoder().decode(bytes)) } catch { return error(400, 'JSON inválido') }
    if (!body || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES ||
      !body.messages.every((m: any) => m && typeof m.content === 'string' && m.content.length <= MAX_MESSAGE_LENGTH) ||
      (body.imageBase64 !== undefined && (typeof body.imageBase64 !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(body.imageBase64))) ||
      (body.imageMimeType !== undefined && !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(body.imageMimeType)) ||
      Boolean(body.imageBase64) !== Boolean(body.imageMimeType)) {
      return error(400, 'Dados inválidos')
    }

    const response = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ messages: body.messages.map((m: any) => ({ content: m.content })), imageBase64: body.imageBase64, imageMimeType: body.imageMimeType }),
      cache: 'no-store',
      signal: AbortSignal.timeout(60000),
    })
    if (!response.ok) return error(502, 'Serviço de IA indisponível')
    const data = await response.json()
    const content = data.content || data.message || data.text || ''
    if (typeof content !== 'string') return error(502, 'Resposta de IA inválida')
    return NextResponse.json({ content }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return error(503, 'Serviço de IA indisponível')
  }
}
