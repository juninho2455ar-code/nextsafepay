

import { apiGet } from './api'

export type SocialLinks = { discord: string; youtube: string; telegram: string; instagram: string; tiktok: string; support: string }

export const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  discord: '',
  youtube: '',
  telegram: '',
  instagram: '',
  tiktok: '',
  support: '',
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
