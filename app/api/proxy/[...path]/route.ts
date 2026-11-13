import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

const SIGNED_PATHS = [
  '/v1/ai',
  '/v1/withdraw/create',
  '/v1/withdraw/crypto',
  '/v1/transfer/internal',
  '/v1/payment/send',
  // Rotas financeiras e de privilégio sensível também exigem assinatura
  // (/v1/admin NÃO entra aqui: o backend protege com JWT de admin e não valida
  //  assinatura nessas rotas; exigir o secret quebrava o ajuste de taxas.)
  '/v1/user/security',
]

function generateSignature(secret: string, timestamp: string, method: string, path: string, body: string) {
  let parsedBody: unknown = {}
  try {
    parsedBody = body ? JSON.parse(body) : {}
  } catch {
    parsedBody = {}
  }
  const payload = `${timestamp}:${method.toUpperCase()}:${path}:${JSON.stringify(parsedBody)}`
  return crypto.createHmac('sha256', secret).update(payload).digest('hex')
}

function backendPathForAuthorization(path: string): string { return `/api/${path}` }

async function proxy(
  req: NextRequest,
  pathParts: string[],
  method: string
): Promise<NextResponse> {
  const BACKEND_URL = process.env.BACKEND_URL
  const FRONTEND_API_KEY = process.env.FRONTEND_API_KEY
  const REQUEST_SIGNING_SECRET = process.env.REQUEST_SIGNING_SECRET

  if (!BACKEND_URL) {
    console.error('[PROXY] BACKEND_URL não configurado no .env')
    return NextResponse.json(
      { success: false, error: 'Configuração interna inválida: BACKEND_URL não está definido no .env do frontend.' },
      { status: 500 }
    )
  }

    // Fail-closed: sem a API key o backend ficaria desprotegido
    if (!FRONTEND_API_KEY) {
      console.error('[PROXY] FRONTEND_API_KEY não configurado no .env')
      return NextResponse.json(
        { success: false, error: 'Configuração interna inválida: FRONTEND_API_KEY não está definido no .env do frontend.' },
        { status: 500 }
      )
    }

  try {
    const path = pathParts.join('/')
    const search = req.nextUrl.search
    const url = `${BACKEND_URL}/api/${path}${search}`

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (FRONTEND_API_KEY) {
      headers['X-API-Key'] = FRONTEND_API_KEY
    }

    const auth = req.headers.get('authorization')
    // Defesa adicional; o backend DEVE validar JWT, papel e recurso em todas as rotas.
    if (backendPathForAuthorization(path).startsWith('/api/v1/admin/') && !auth) {
      return NextResponse.json({ success: false, error: 'Autenticação necessária.' }, { status: 401 })
    }
    const idempotencyKey = req.headers.get('idempotency-key')
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey
    if (auth) {
      headers['Authorization'] = auth
    }

    const cookie = req.headers.get('cookie')
    if (cookie) {
      headers['Cookie'] = cookie
    }

    const forwardedFor = req.headers.get('x-forwarded-for')
    const realIp = req.headers.get('x-real-ip')
    if (forwardedFor) {
      headers['X-Forwarded-For'] = forwardedFor
    } else if (realIp) {
      headers['X-Forwarded-For'] = realIp
    }

    const userAgent = req.headers.get('user-agent')
    if (userAgent) {
      headers['User-Agent'] = userAgent
    }

    const origin = req.headers.get('origin')
    if (origin) {
      headers['Origin'] = origin
    } else {
      const frontendUrl = process.env.FRONTEND_URL || 'https://nextsafepay.online'
      headers['Origin'] = frontendUrl
    }

    const referer = req.headers.get('referer')
    if (referer) {
      headers['Referer'] = referer
    }

    let body: string | undefined
    if (method !== 'GET' && method !== 'HEAD') {
      body = await req.text()
    }

    // Assinar requisições sensíveis no servidor (secret nunca vai ao browser)
    const backendPath = `/api/${path}`
    const requiresSignature =
      ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method) &&
      SIGNED_PATHS.some(p => backendPath.startsWith(`/api${p}`))

    // Fail-closed: rota sensível sem secret configurado não pode seguir sem assinatura
    if (requiresSignature && !REQUEST_SIGNING_SECRET) {
      console.error('[PROXY] REQUEST_SIGNING_SECRET ausente para rota assinada:', backendPath)
      return NextResponse.json(
        { success: false, error: 'Configuração interna inválida: REQUEST_SIGNING_SECRET não está definido no .env do frontend.' },
        { status: 500 }
      )
    }

    if (requiresSignature) {
      const timestamp = Date.now().toString()
      const signingSecret = REQUEST_SIGNING_SECRET
      if (!signingSecret) {
        return NextResponse.json(
          { success: false, error: 'Configuração interna inválida: segredo de assinatura ausente.' },
          { status: 500 }
        )
      }
      const signature = generateSignature(signingSecret, timestamp, method, backendPath, body || '')
      headers['X-Request-Timestamp'] = timestamp
      headers['X-Request-Signature'] = signature
    }

    const backendResponse = await fetch(url, {
      method,
      headers,
      body,
    })

    const responseText = await backendResponse.text()

    const responseHeaders: Record<string, string> = {
      'Content-Type': backendResponse.headers.get('content-type') || 'application/json',
      'Cache-Control': 'no-store',
    }

    const setCookie = backendResponse.headers.get('set-cookie')
    if (setCookie) {
      responseHeaders['Set-Cookie'] = setCookie
    }

    return new NextResponse(responseText, {
      status: backendResponse.status,
      headers: responseHeaders,
    })
  } catch (error) {
    console.error('[PROXY] Erro ao conectar com o backend:', error)
    return NextResponse.json(
      { success: false, error: 'Servidor indisponível. Tente novamente em instantes.' },
      { status: 503 }
    )
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  return proxy(req, path, 'GET')
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  return proxy(req, path, 'POST')
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  return proxy(req, path, 'PUT')
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  return proxy(req, path, 'DELETE')
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  return proxy(req, path, 'PATCH')
}
