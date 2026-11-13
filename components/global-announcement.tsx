'use client'
import { useEffect, useState } from 'react'
import { X, Megaphone } from 'lucide-react'
import { apiGet } from '@/lib/api'

type Announcement = { id: string; title: string; message: string; createdAt?: string }
export function GlobalAnnouncement() {
  const [item, setItem] = useState<Announcement | null>(null)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let live = true
    apiGet<{ success: boolean; data: Announcement | null }>('/v1/announcements/current')
      .then(r => { if (!live || !r.data?.id || !r.data.title?.trim() || !r.data.message?.trim()) return; setItem(r.data); try { setHidden(localStorage.getItem(`announcement-dismissed:${r.data.id}`) === '1') } catch {} })
      .catch(() => {})
    return () => { live = false }
  }, [])
  if (!item || hidden) return null
  return <aside role="status" className="relative mx-3 mt-3 flex gap-3 rounded-2xl border border-primary/25 bg-primary/10 p-4 text-foreground shadow-sm sm:mx-5 sm:mt-4 sm:p-5">
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><Megaphone size={18}/></div>
    <div className="min-w-0 flex-1"><p className="font-semibold">{item.title}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{item.message}</p></div>
    <button aria-label="Dispensar aviso" className="rounded-lg p-2 text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground" onClick={() => { try { localStorage.setItem(`announcement-dismissed:${item.id}`, '1') } catch {}; setHidden(true) }}><X size={17}/></button>
  </aside>
}
