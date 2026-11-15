'use client'
import { useEffect, useState } from 'react'
import { CalendarClock, X } from 'lucide-react'
import { apiGet } from '@/lib/api'

type Maintenance = { id: string; title: string; message: string; scheduledAt: string }
const remaining = (date: string) => {
  const delta = Math.max(0, new Date(date).getTime() - Date.now())
  const days = Math.floor(delta / 86400000)
  const hours = Math.floor(delta / 3600000) % 24
  const minutes = Math.floor(delta / 60000) % 60
  const seconds = Math.floor(delta / 1000) % 60
  return delta ? `${days ? `${days}d ` : ''}${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}` : 'Atualização em andamento'
}
export function GlobalAnnouncement() {
  const [item, setItem] = useState<Maintenance | null>(null)
  const [hidden, setHidden] = useState(false)
  const [clock, setClock] = useState('')
  useEffect(() => {
    let active = true
    apiGet<{ success: boolean; data: Maintenance | null }>('/v1/announcements/current')
      .then(r => { if (!active || !r.data?.scheduledAt) return; setItem(r.data); try { setHidden(localStorage.getItem(`announcement-dismissed:${r.data.id}`) === '1') } catch {} })
      .catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => { if (!item) return; setClock(remaining(item.scheduledAt)); const timer = window.setInterval(() => setClock(remaining(item.scheduledAt)), 1000); return () => window.clearInterval(timer) }, [item])
  if (!item || hidden) return null
  return <aside role="status" className="dash-maintenance"><CalendarClock size={15}/><span><strong>{item.title}</strong><small>{item.message}</small></span><time dateTime={item.scheduledAt}>{clock}</time><button aria-label="Dispensar aviso de manutenção" onClick={() => { try { localStorage.setItem(`announcement-dismissed:${item.id}`, '1') } catch {}; setHidden(true) }}><X size={15}/></button></aside>
}
