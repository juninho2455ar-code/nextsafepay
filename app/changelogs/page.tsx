'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Newspaper } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchChangelogs, getTypeColor, getTypeLabel, formatDate, type Changelog } from '@/lib/changelogs'
import { MarketingNav, MarketingFooter, SectionEyebrow } from '@/components/marketing-shell'
import { ScrollReveal } from '@/components/scroll-reveal'
import '../showcase.css'
import './changelogs.css'

export default function ChangelogsPage() {
  const [changelogs, setChangelogs] = useState<Changelog[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetchChangelogs().then(setChangelogs).catch(() => setFailed(true)).finally(() => setLoading(false))
  }, [])

  return <main id="main-content" tabIndex={-1} className="sp-site sp-updates-page">
    <ScrollReveal/><MarketingNav/>
    <section className="sp-updates-hero sp-wrap">
      <div className="sp-updates-glow" aria-hidden="true"/>
      <SectionEyebrow>DIÁRIO DE PRODUTO</SectionEyebrow>
      <h1>O que está <em>mudando.</em></h1>
      <p>Novidades, melhorias e correções da NextSafePay, reunidas em um só lugar.</p>
      <div className="sp-updates-count"><Newspaper size={16}/>{loading ? 'Buscando atualizações' : `${changelogs.length} ${changelogs.length === 1 ? 'atualização publicada' : 'atualizações publicadas'}`}</div>
    </section>
    <section className="sp-updates-list sp-wrap" aria-label="Atualizações">
      {loading && <div className="sp-updates-state">Carregando atualizações...</div>}
      {!loading && failed && <div className="sp-updates-state">Não foi possível carregar agora. Tente novamente em instantes.</div>}
      {!loading && !failed && changelogs.length === 0 && <div className="sp-updates-state">Ainda não há atualizações publicadas.</div>}
      {changelogs.map((item, index) => <motion.article key={item.version} className="sp-update-card" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .55, delay: Math.min(index * .06, .24) }}>
        <Link href={`/changelogs/${item.version}`} className="sp-update-card-link" aria-label={`Ler atualização: ${item.title}`}>
          {item.banner ? <div className="sp-update-banner"><img src={item.banner} alt={`Banner: ${item.title}`}/></div> : <div className="sp-update-banner sp-update-banner-art"><div className="sp-update-mark" aria-hidden="true">N</div><span>NEXTSAFEPAY <b>UPDATES</b></span><small>Novidades para o seu negócio</small></div>}
          <div className="sp-update-copy">
            <div className="sp-update-meta"><span className={`sp-update-type ${getTypeColor(item.type)}`}>{getTypeLabel(item.type)}</span><span className="sp-update-version">v{item.version}</span><time>{formatDate(item.date)}</time></div>
            <h2>{item.title}<ArrowUpRight size={19}/></h2>
            <p>{item.description}</p>
            {!!item.changes?.length && <ul>{item.changes.slice(0, 3).map((change, i) => <li key={i}><Check size={15}/><span>{change}</span></li>)}</ul>}
            <span className="sp-update-read">Ver atualização <ArrowUpRight size={15}/></span>
          </div>
        </Link>
      </motion.article>)}
    </section>
    <MarketingFooter/>
  </main>
}
