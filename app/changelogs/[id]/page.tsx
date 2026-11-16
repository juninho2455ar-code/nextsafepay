'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Tag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchChangelog, getTypeColor, getTypeLabel, formatDate, type Changelog } from '@/lib/changelogs'
import { MarketingNav, MarketingFooter, SectionEyebrow } from '@/components/marketing-shell'
import { ScrollReveal } from '@/components/scroll-reveal'
import '../../showcase.css'
import '../changelogs.css'

export default function ChangelogDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [changelog, setChangelog] = useState<Changelog | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => { if (id) fetchChangelog(id).then(setChangelog).catch(() => setChangelog(null)).finally(() => setLoading(false)) }, [id])

  return <main id="main-content" tabIndex={-1} className="sp-site sp-updates-page">
    <ScrollReveal/><MarketingNav/>
    <article className="sp-update-detail sp-wrap">
      <Link href="/changelogs" className="sp-update-back"><ArrowLeft size={16}/> Todas as atualizações</Link>
      {loading ? <div className="sp-updates-state">Carregando atualização...</div> : !changelog ? <div className="sp-updates-state">Atualização não encontrada.</div> : <>
        {changelog.banner ? <div className="sp-update-detail-banner"><img src={changelog.banner} alt={`Banner: ${changelog.title}`}/></div> : <div className="sp-update-banner sp-update-banner-art"><div className="sp-update-mark" aria-hidden="true">N</div><span>NEXTSAFEPAY <b>UPDATES</b></span><small>Novidades para o seu negócio</small></div>}
        <div className="sp-update-detail-body">
          <SectionEyebrow>ATUALIZAÇÃO DA PLATAFORMA</SectionEyebrow>
          <div className="sp-update-meta"><span className={`sp-update-type ${getTypeColor(changelog.type)}`}>{getTypeLabel(changelog.type)}</span><span className="sp-update-version">v{changelog.version}</span><time><CalendarDays size={14}/>{formatDate(changelog.date)}</time></div>
          <h1>{changelog.title}</h1><p className="sp-update-detail-description">{changelog.description}</p>
          <div className="sp-update-detail-rule"/>
          <h2><Tag size={18}/> O que mudou</h2>
          <ul className="sp-update-detail-changes">{changelog.changes.map((change, index) => <li key={index}><span><Check size={16}/></span>{change}</li>)}</ul>
          <Link href="/changelogs" className="sp-update-read">Voltar às atualizações <ArrowUpRight size={16}/></Link>
        </div>
      </>}
    </article>
    <MarketingFooter/>
  </main>
}
