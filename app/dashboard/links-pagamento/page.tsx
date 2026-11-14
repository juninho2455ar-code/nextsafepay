'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { ErrorBoundary } from '@/components/error-boundary'
import { RippleButton } from '@/components/ripple-button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Plus, Search, Link2, Copy, Trash2, ToggleRight, ToggleLeft, ExternalLink, X, Check,
} from 'lucide-react'
import {
  listPaymentLinks, createPaymentLink, updatePaymentLinkStatus, deletePaymentLink,
  type PaymentLink,
} from '@/lib/wallet'
import './links-pagamento.css'

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function toSlug(value: string) {
  return value
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40)
}

function StatusBadge({ status }: { status: PaymentLink['status'] }) {
  if (status === 'ACTIVE') {
    return <span className="lp-badge lp-badge-active"><span className="lp-dot" />Ativo</span>
  }
  if (status === 'PAUSED') {
    return <span className="lp-badge lp-badge-paused"><span className="lp-dot" />Pausado</span>
  }
  return <span className="lp-badge lp-badge-expired"><span className="lp-dot" />Expirado</span>
}

export default function LinksPagamentoPage() {
  const [links, setLinks] = useState<PaymentLink[]>([])
  const [totals, setTotals] = useState({ count: 0, active: 0, revenue: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'recent' | 'oldest'>('recent')
  const [statusFilter, setStatusFilter] = useState<'all' | 'ACTIVE' | 'PAUSED' | 'EXPIRED'>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', slug: '', value: '', description: '' })
  const [slugTouched, setSlugTouched] = useState(false)

  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  const fetchLinks = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listPaymentLinks({ status: statusFilter, search })
      if (res.success) {
        setLinks(res.data.links)
        setTotals(res.data.totals)
      }
    } catch (error) {
      console.error('Erro ao carregar links de pagamento:', error)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => { fetchLinks() }, [fetchLinks])

  const sortedLinks = useMemo(() => [...links].sort((a, b) => {
    const difference = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    return sort === 'recent' ? difference : -difference
  }), [links, sort])

  const openModal = () => {
    setForm({ name: '', slug: '', value: '', description: '' })
    setSlugTouched(false)
    setFormError(null)
    setModalOpen(true)
  }

  const handleNameChange = (name: string) => {
    setForm(f => ({ ...f, name, slug: slugTouched ? f.slug : toSlug(name) }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const numericValue = Number(form.value.replace(/\./g, '').replace(',', '.'))
    if (!form.name.trim()) { setFormError('Dê um nome para o link.'); return }
    if (!form.slug.trim()) { setFormError('Defina um slug para o link.'); return }
    if (!numericValue || numericValue <= 0) { setFormError('Informe um valor válido.'); return }

    setSaving(true)
    try {
      const res = await createPaymentLink({
        name: form.name.trim(),
        slug: toSlug(form.slug),
        value: numericValue,
        description: form.description.trim() || undefined,
        methods: ['PIX'],
      })
      if (res.success) {
        setModalOpen(false)
        fetchLinks()
      } else {
        setFormError(res.message || 'Não foi possível criar o link.')
      }
    } catch (error: any) {
      setFormError(error?.message || 'Erro ao criar o link. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const handleCopy = async (link: PaymentLink) => {
    try {
      await navigator.clipboard.writeText(`${origin}/pagar/${link.slug}`)
      setCopiedId(link.id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch { /* ignore */ }
  }

  const handleToggleStatus = async (link: PaymentLink) => {
    const next = link.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'
    setLinks(prev => prev.map(l => l.id === link.id ? { ...l, status: next } : l))
    try { await updatePaymentLinkStatus(link.id, next) } catch { fetchLinks() }
  }

  const handleDelete = async (link: PaymentLink) => {
    if (!confirm(`Excluir o link "${link.name}"? Essa ação não pode ser desfeita.`)) return
    setLinks(prev => prev.filter(l => l.id !== link.id))
    try { await deletePaymentLink(link.id) } catch { fetchLinks() }
  }

  return (
    <ErrorBoundary>
      <>
          <main data-dashboard data-screen="links-pagamento">
            <div className="mx-auto w-full max-w-6xl p-5 sm:p-6 lg:p-8">

              <div className="lp-head">
                <div>
                  <h1 className="lp-title">Links de Pagamento</h1>
                  <p className="lp-subtitle">Crie links para receber pagamentos por Pix.</p>
                </div>
                <RippleButton onClick={openModal} className="lp-btn-primary">
                  <Plus size={16} /> Criar link
                </RippleButton>
              </div>

              <div className="lp-stats">
                <div className="lp-card lp-stat-card">
                  <div className="lp-stat-value">{totals.count}</div>
                  <div className="lp-stat-label">Links</div>
                  <div className="lp-stat-sub">Total no filtro atual</div>
                </div>
                <div className="lp-card lp-stat-card">
                  <div className="lp-stat-value">{totals.active}</div>
                  <div className="lp-stat-label">Ativos</div>
                  <div className="lp-stat-sub">Links disponíveis para pagamento</div>
                </div>
                <div className="lp-card lp-stat-card">
                  <div className="lp-stat-value lp-stat-value-green">{money.format(totals.revenue / 100)}</div>
                  <div className="lp-stat-label">Receita</div>
                  <div className="lp-stat-sub">{links.reduce((n, l) => n + l.paymentsCount, 0)} pagamentos</div>
                </div>
              </div>

              <div className="lp-filters">
                <div className="lp-search">
                  <Search size={16} className="lp-search-icon" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Buscar por nome ou slug"
                    className="lp-search-input" aria-label="Buscar por nome ou slug"
                  />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="lp-select" aria-label="Status do link">
                  <option value="all">Status: Todos</option>
                  <option value="ACTIVE">Ativos</option>
                  <option value="PAUSED">Pausados</option>
                  <option value="EXPIRED">Expirados</option>
                </select>
                <select value={sort} onChange={event => setSort(event.target.value === 'oldest' ? 'oldest' : 'recent')} className="lp-select" aria-label="Ordenar links">
                  <option value="recent">Mais recentes</option>
                  <option value="oldest">Mais antigos</option>
                </select>
              </div>

              <div className="lp-list">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[108px] w-full rounded-2xl" />)
                ) : sortedLinks.length === 0 ? (
                  <div className="lp-card lp-empty">
                    <Link2 size={26} className="lp-empty-icon" />
                    <p className="lp-empty-title">Nenhum link por aqui ainda</p>
                    <p className="lp-empty-sub">Crie seu primeiro link de pagamento para começar a receber.</p>
                    <RippleButton onClick={openModal} className="lp-btn-primary">
                      <Plus size={16} /> Criar link
                    </RippleButton>
                  </div>
                ) : (
                  sortedLinks.map(link => (
                    <div key={link.id} className="lp-card lp-link-row">
                      <div className="lp-link-main">
                        <div className="lp-link-icon"><Link2 size={16} /></div>
                        <div className="lp-link-info">
                          <div className="lp-link-name">{link.name}</div>
                          <a href={`/pagar/${link.slug}`} target="_blank" rel="noreferrer" className="lp-link-slug">/{link.slug} <ExternalLink size={11} /></a>
                        </div>
                      </div>
                      <div className="lp-link-values">
                        <span className="lp-link-value">{money.format(link.value / 100)}</span>
                        <span className="lp-link-revenue">{money.format(link.revenue / 100)}</span>
                        <StatusBadge status={link.status} />
                      </div>
                      <div className="lp-link-actions">
                        <button type="button" onClick={() => handleToggleStatus(link)} className="lp-icon-btn" title={link.status === 'ACTIVE' ? 'Pausar link' : 'Reativar link'} aria-label={link.status === 'ACTIVE' ? 'Pausar link' : 'Reativar link'}>
                          {link.status === 'ACTIVE' ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                        </button>
                        <button type="button" onClick={() => handleCopy(link)} className="lp-icon-btn" title="Copiar link" aria-label="Copiar link">
                          {copiedId === link.id ? <Check size={15} className="lp-copied" /> : <Copy size={15} />}
                        </button>
                        <button type="button" onClick={() => handleDelete(link)} className="lp-icon-btn lp-icon-btn-danger" title="Excluir link" aria-label="Excluir link">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </main>
    </>

      {modalOpen && (
        <div className="lp-modal-overlay" onClick={() => !saving && setModalOpen(false)}>
          <div className="lp-modal" onClick={e => e.stopPropagation()}>
            <div className="lp-modal-head">
              <h2>Criar link de pagamento</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="lp-icon-btn" aria-label="Fechar"><X size={17} /></button>
            </div>
            <form onSubmit={handleSubmit} className="lp-form">
              <label className="lp-field">
                <span>Nome do link</span>
                <input value={form.name} onChange={e => handleNameChange(e.target.value)} placeholder="Ex: Curso de marketing" className="lp-input" autoFocus />
              </label>
              <label className="lp-field">
                <span>Slug (URL pública)</span>
                <div className="lp-slug-wrap">
                  <span className="lp-slug-prefix">{origin.replace(/^https?:\/\//, '')}/</span>
                  <input value={form.slug} onChange={e => { setSlugTouched(true); setForm(f => ({ ...f, slug: toSlug(e.target.value) })) }} placeholder="meu-link" className="lp-input lp-slug-input" />
                </div>
              </label>
              <label className="lp-field">
                <span>Valor</span>
                <input value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} placeholder="0,00" inputMode="decimal" className="lp-input" />
              </label>
              <label className="lp-field">
                <span>Descrição (opcional)</span>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="O que está sendo vendido" className="lp-input lp-textarea" rows={2} />
              </label>
              {formError && <p className="lp-form-error">{formError}</p>}
              <RippleButton type="submit" disabled={saving} className="lp-btn-primary lp-btn-full">
                {saving ? 'Criando...' : 'Criar link'}
              </RippleButton>
            </form>
          </div>
        </div>
      )}
    </ErrorBoundary>
  )
}
