'use client'

import { useEffect, useState } from 'react'
import { CalendarClock, X } from 'lucide-react'
import Counter from '@/components/react-bits/Counter'
import type { ComponentType } from 'react'
import { apiGet } from '@/lib/api'

const AnimatedCounter = Counter as ComponentType<any>
type Maintenance = { id: string; title: string; message: string; banner?: string; scheduledAt: string }

export function GlobalAnnouncement() {
  const [item, setItem] = useState<Maintenance | null>(null)
  const [hidden, setHidden] = useState(false)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    let active = true
    apiGet<{ success: boolean; data: Maintenance | null }>('/v1/announcements/current')
      .then(r => {
        if (!active || !r.data?.scheduledAt) return
        setItem(r.data)
        try { setHidden(localStorage.getItem(`announcement-dismissed:${r.data.id}`) === '1') } catch {}
      }).catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!item) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [item])

  if (!item || hidden) return null
  const delta = Math.max(0, new Date(item.scheduledAt).getTime() - now)
  const days = Math.floor(delta / 86400000)
  const hours = Math.floor(delta / 3600000) % 24
  const minutes = Math.floor(delta / 60000) % 60
  const seconds = Math.floor(delta / 1000) % 60

  return <aside role="status" aria-label="Atualização programada" className="global-update-banner">
    {item.banner && <img className="global-update-banner__image" src={item.banner} alt="Banner da atualização" />}
    <div className="global-update-banner__body">
      <div className="global-update-banner__copy"><CalendarClock size={18} aria-hidden="true"/><div><strong>{item.title}</strong><p>{item.message}</p></div></div>
      <div className="global-update-banner__timer" aria-label={delta ? 'Tempo restante' : 'Atualização em andamento'}>
        {delta ? <><div><AnimatedCounter value={days} locale="pt-BR" fontSize={21} fontWeight={700} duration={0.4}/><small>dias</small></div><span>:</span><div><AnimatedCounter value={hours} locale="pt-BR" format={{minimumIntegerDigits:2,useGrouping:false}} fontSize={21} fontWeight={700} duration={0.4}/><small>horas</small></div><span>:</span><div><AnimatedCounter value={minutes} locale="pt-BR" format={{minimumIntegerDigits:2,useGrouping:false}} fontSize={21} fontWeight={700} duration={0.4}/><small>min</small></div><span>:</span><div><AnimatedCounter value={seconds} locale="pt-BR" format={{minimumIntegerDigits:2,useGrouping:false}} fontSize={21} fontWeight={700} duration={0.4}/><small>seg</small></div></> : <strong className="global-update-banner__live">Atualização em andamento</strong>}
      </div>
      <button type="button" aria-label="Dispensar aviso de atualização" onClick={() => { try { localStorage.setItem(`announcement-dismissed:${item.id}`, '1') } catch {}; setHidden(true) }}><X size={17}/></button>
    </div>
  </aside>
}
