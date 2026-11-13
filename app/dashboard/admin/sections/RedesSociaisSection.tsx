'use client'
import { FormEvent, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDiscord, faYoutube, faInstagram, faTelegram, faTiktok } from '@fortawesome/free-brands-svg-icons'
import { faLink, faFloppyDisk, faRotateLeft } from '@fortawesome/free-solid-svg-icons'
import { apiGet, apiRequest } from '@/lib/api'
import { DEFAULT_SOCIAL_LINKS, validHttpUrl, type SocialLinks } from '@/lib/social-links'
import { setSocialLinksCache } from '@/hooks/useSocialLinks'

const fields: { key: keyof SocialLinks; label: string; hint: string; placeholder: string; icon: any }[] = [
  { key: 'discord', label: 'Discord', hint: 'Ícone do rodapé e botão "Comunidade Discord" da página inicial', placeholder: 'https://discord.gg/seu-servidor', icon: faDiscord },
  { key: 'youtube', label: 'YouTube', hint: 'Ícone do rodapé', placeholder: 'https://youtube.com/@seucanal', icon: faYoutube },
  { key: 'telegram', label: 'Telegram', hint: 'Ícone do rodapé', placeholder: 'https://t.me/seucanal', icon: faTelegram },
  { key: 'instagram', label: 'Instagram', hint: 'Ícone do rodapé', placeholder: 'https://instagram.com/seuperfil', icon: faInstagram },
  { key: 'tiktok', label: 'TikTok', hint: 'Ícone do rodapé', placeholder: 'https://tiktok.com/@seuperfil', icon: faTiktok },
  { key: 'support', label: 'Link de suporte', hint: 'Link "Suporte" do rodapé, "Suporte no Discord" da dashboard e "Solicitar prêmio"', placeholder: 'https://discord.gg/seu-suporte', icon: faLink },
]

type Response = { success: boolean; message?: string; data: SocialLinks & { updatedBy?: string; updatedAt?: string | null } }

export function RedesSociaisSection() {
  const [links, setLinks] = useState<SocialLinks>(DEFAULT_SOCIAL_LINKS)
  const [meta, setMeta] = useState<{ updatedBy?: string; updatedAt?: string | null }>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const apply = (d: Response['data']) => {
    const next: SocialLinks = { discord: d.discord || '', youtube: d.youtube || '', telegram: d.telegram || '', instagram: d.instagram || '', tiktok: d.tiktok || '', support: d.support || '' }
    setLinks(next)
    setMeta({ updatedBy: d.updatedBy, updatedAt: d.updatedAt })
    return next
  }

  useEffect(() => {
    apiGet<Response>('/v1/admin/social-links')
      .then((r) => apply(r.data))
      .catch((e) => setFeedback({ type: 'error', text: e instanceof Error ? e.message : 'Falha ao carregar os links.' }))
      .finally(() => setLoading(false))
  }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const invalid = fields.find((f) => !validHttpUrl(links[f.key]))
    if (invalid) { setFeedback({ type: 'error', text: `Confira o link de ${invalid.label}: use uma URL começando com https:// ou http://.` }); return }
    setSaving(true); setFeedback(null)
    try {
      const body = Object.fromEntries(fields.map((f) => [f.key, links[f.key].trim()]))
      const r = await apiRequest<Response>('/v1/admin/social-links', { method: 'PUT', body: JSON.stringify(body) })
      setSocialLinksCache(apply(r.data))
      setFeedback({ type: 'ok', text: r.message || 'Links salvos. Já valem para todas as páginas do site.' })
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Falha ao salvar os links.' })
    } finally { setSaving(false) }
  }

  const input = 'w-full rounded-xl border border-foreground/10 bg-background px-3 py-3 text-sm outline-none transition focus:border-primary'

  return <div className="mx-auto max-w-4xl space-y-6">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Configuração global</p>
      <h2 className="mt-1 text-2xl font-bold">Redes sociais e suporte</h2>
      <p className="mt-1 text-sm text-muted-foreground">Os links abaixo valem para todo mundo e em todas as páginas: rodapé, botão de Discord da página principal, suporte da dashboard e demais botões. Deixe vazio para esconder a rede.</p>
    </div>
    {feedback && <p role="status" className={`rounded-xl border p-3 text-sm ${feedback.type === 'ok' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500' : 'border-red-500/30 bg-red-500/10 text-red-500'}`}>{feedback.text}</p>}
    <form onSubmit={save} className="space-y-5 rounded-2xl border border-foreground/10 p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map((f) => <label key={f.key} className="block space-y-2">
          <span className="flex items-center gap-2 text-sm font-medium"><FontAwesomeIcon icon={f.icon} className="w-4 text-primary" />{f.label}</span>
          <input disabled={loading || saving} type="url" inputMode="url" maxLength={300} value={links[f.key]} onChange={(e) => setLinks((old) => ({ ...old, [f.key]: e.target.value }))} placeholder={f.placeholder} className={input} />
          <span className="block text-xs text-muted-foreground">{f.hint}</span>
        </label>)}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button disabled={loading || saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"><FontAwesomeIcon icon={faFloppyDisk} />{saving ? 'Salvando...' : 'Salvar links'}</button>
        <button type="button" disabled={loading || saving} onClick={() => setLinks(DEFAULT_SOCIAL_LINKS)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-foreground/15 px-5 py-3 text-sm font-medium disabled:opacity-50"><FontAwesomeIcon icon={faRotateLeft} />Carregar padrões</button>
      </div>
      <p className="text-xs text-muted-foreground">"Carregar padrões" só preenche os campos; os links só mudam no site depois de clicar em Salvar.{meta.updatedAt ? ` Última alteração: ${new Date(meta.updatedAt).toLocaleString('pt-BR')}${meta.updatedBy && meta.updatedBy !== 'SYSTEM' ? ` por ${meta.updatedBy}` : ''}.` : ''}</p>
    </form>
  </div>
}
