/**
 * Links globais das redes sociais (Discord, YouTube, Telegram, Instagram, TikTok, suporte).
 * Os valores vêm do backend (/v1/public-config/social-links) e são editados pelo
 * painel admin (aba "Redes sociais"), então valem para TODAS as páginas e visitantes.
 */
import { apiGet } from './api'

export type SocialLinks = { discord: string; youtube: string; telegram: string; instagram: string; tiktok: string; support: string }

// Mesmos defaults do backend; usados só enquanto a API não responde
export const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  discord: 'https://discord.gg/pxMbjuh4BK',
  youtube: '',
  telegram: '',
  instagram: '',
  tiktok: '',
  support: 'https://discord.gg/pxMbjuh4BK',
}

export async function getSocialLinks(): Promise<SocialLinks> {
  try {
    const res = await apiGet<{ success: boolean; data: Partial<SocialLinks> }>('/v1/public-config/social-links')
    return { ...DEFAULT_SOCIAL_LINKS, ...(res?.data || {}) }
  } catch {
    return DEFAULT_SOCIAL_LINKS
  }
}

export function validHttpUrl(value: string): boolean {
  if (!value.trim()) return true
  try { const url = new URL(value.trim()); return url.protocol === 'https:' || url.protocol === 'http:' } catch { return false }
}
