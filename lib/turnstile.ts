type TurnstileApi = { render: (node: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void }
declare global { interface Window { turnstile?: TurnstileApi } }
let loading: Promise<void> | undefined
let active = false
const inlineTokens = new Map<string, string>()
function load() {
  if (window.turnstile) return Promise.resolve()
  if (!loading) loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    const timer = setTimeout(() => { script.remove(); loading = undefined; reject(new Error('Tempo esgotado ao carregar a verificação')) }, 15000)
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => { clearTimeout(timer); if (window.turnstile) resolve(); else { loading = undefined; reject(new Error('Não foi possível carregar a verificação')) } }
    script.onerror = () => { clearTimeout(timer); script.remove(); loading = undefined; reject(new Error('Não foi possível carregar a verificação')) }
    document.head.append(script)
  })
  return loading
}
export async function requestTurnstile(action: string): Promise<string | undefined> {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  if (!sitekey || typeof window === 'undefined') return undefined
  if (active) throw new Error('Já há uma verificação em andamento')
  active = true
  try {
    await load()
    const inline = document.querySelector(`[data-nextsafe-turnstile="${action}"]`) as HTMLElement | null
    if (inline) {
      const cached = inlineTokens.get(action)
      if (cached) return cached
      return await new Promise<string>((resolve, reject) => {
        if (inline.dataset.turnstileRendered === 'true') { reject(new Error('Conclua a verificação de segurança')); return }
        inline.dataset.turnstileRendered = 'true'
        const id = window.turnstile!.render(inline, { sitekey, action, theme: 'dark', language: 'pt-br', size: 'flexible',
          callback: (token: string) => { inlineTokens.set(action, token); resolve(token) },
          'error-callback': () => { inline.dataset.turnstileRendered = 'false'; reject(new Error('Verificação indisponível. Tente novamente.')); return true },
          'expired-callback': () => { inlineTokens.delete(action); inline.dataset.turnstileRendered = 'false'; reject(new Error('A verificação expirou. Tente novamente.')) },
        })
        inline.dataset.turnstileId = id
      })
    }
    return await new Promise<string>((resolve, reject) => {
      const previousFocus = document.activeElement as HTMLElement | null
      const dialog = document.createElement('dialog')
      dialog.className = 'nextsafe-verification'
      dialog.setAttribute('aria-label', 'Verificação de segurança')
      const title = document.createElement('h2'); title.textContent = 'Verificação de segurança'
      const description = document.createElement('p'); description.textContent = 'Confirme para continuar sua solicitação.'
      const widget = document.createElement('div')
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Cancelar'
      dialog.append(title, description, widget, cancel)
      document.body.append(dialog)
      let id: string | undefined
      let finished = false
      const done = (token?: string, error?: string) => {
        if (finished) return; finished = true
        clearTimeout(timer)
        if (id) window.turnstile?.remove(id)
        dialog.close(); dialog.remove(); previousFocus?.focus()
        if (token) resolve(token); else reject(new Error(error || 'Verificação cancelada'))
      }
      const timer = setTimeout(() => done(undefined, 'A verificação expirou. Tente novamente.'), 120000)
      cancel.onclick = () => done()
      dialog.addEventListener('cancel', event => { event.preventDefault(); done() })
      dialog.showModal()
      try {
        id = window.turnstile!.render(widget, { sitekey, action, theme: 'dark', language: 'pt-br', size: 'flexible',
          callback: (token: string) => done(token),
          'error-callback': () => { done(undefined, 'Verificação indisponível. Tente novamente.'); return true },
          'expired-callback': () => done(undefined, 'A verificação expirou. Tente novamente.'),
        })
      } catch { done(undefined, 'Não foi possível iniciar a verificação') }
    })
  } finally { active = false }
}

export async function mountInlineTurnstile(action: string, element: HTMLElement): Promise<() => void> {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  if (!sitekey || typeof window === 'undefined') return () => {}
  await load()
  if (element.dataset.turnstileRendered === 'true') return () => {}
  element.dataset.turnstileRendered = 'true'
  const id = window.turnstile!.render(element, { sitekey, action, theme: 'dark', language: 'pt-br', size: 'flexible', callback: (token: string) => inlineTokens.set(action, token), 'error-callback': () => { inlineTokens.delete(action); element.dataset.turnstileRendered = 'false'; return true }, 'expired-callback': () => { inlineTokens.delete(action); element.dataset.turnstileRendered = 'false' } })
  return () => { inlineTokens.delete(action); window.turnstile?.remove(id); element.replaceChildren(); delete element.dataset.turnstileRendered }
}
