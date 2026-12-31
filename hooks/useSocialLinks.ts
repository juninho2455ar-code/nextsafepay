'use client'

import { useEffect, useState } from 'react'
import { DEFAULT_SOCIAL_LINKS, getSocialLinks, type SocialLinks } from '@/lib/social-links'

const TTL_MS = 60_000
let cached: SocialLinks | null = null
let cachedAt = 0
let inflight: Promise<SocialLinks> | null = null

function load(): Promise<SocialLinks> {
  if (cached && Date.now() - cachedAt < TTL_MS) return Promise.resolve(cached)
  if (!inflight) {
    inflight = getSocialLinks()
      .then((links) => { cached = links; cachedAt = Date.now(); return links })
      .finally(() => { inflight = null })
  }
  return inflight
}

export function setSocialLinksCache(links: SocialLinks) {
  cached = links
  cachedAt = Date.now()
}

export function useSocialLinks(): SocialLinks {
  const [links, setLinks] = useState<SocialLinks>(cached || DEFAULT_SOCIAL_LINKS)
  useEffect(() => {
    let alive = true
    load().then((l) => { if (alive) setLinks(l) })
    return () => { alive = false }
  }, [])
  return links
}
