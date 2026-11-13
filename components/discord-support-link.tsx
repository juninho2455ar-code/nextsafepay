'use client'

import { useSocialLinks } from '@/hooks/useSocialLinks'

export function DiscordSupportLink() {
  const social = useSocialLinks()
  const url = social.support || social.discord
  if (!url || !/^https:\/\/(?:discord\.gg|discord\.com|discordapp\.com)\//i.test(url)) {
    return <p className="text-sm text-foreground/60">O link oficial do Discord ainda não foi configurado. Utilize o e-mail de suporte.</p>
  }
  return <a className="font-medium text-primary underline" href={url} rel="noopener noreferrer" target="_blank">Acessar suporte no Discord</a>
}
