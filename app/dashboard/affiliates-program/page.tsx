'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Check, Copy, Link2 } from 'lucide-react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { getAffiliateData, registerAsAffiliate, updateAffiliateCode, type AffiliateData } from '@/lib/wallet'
import { toast } from 'sonner'

const currency = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function AffiliatesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isAffiliate, setIsAffiliate] = useState(false)
  const [affiliateData, setAffiliateData] = useState<AffiliateData | null>(null)
  const [newCode, setNewCode] = useState('')
  const [updatingCode, setUpdatingCode] = useState(false)
  const [joining, setJoining] = useState(false)
  const [copied, setCopied] = useState(false)

  const fetchAffiliateData = async () => {
    setLoading(true)
    setLoadError(false)
    try {
      const res = await getAffiliateData()
      if (res.success && res.data) {
        setIsAffiliate(true)
        setAffiliateData(res.data)
        setNewCode(res.data.code)
      } else {
        setIsAffiliate(false)
      }
    } catch (error: unknown) {
      const apiError = error as { message?: string; status?: number }
      if (apiError?.message?.includes('afiliado') || apiError?.status === 404 || apiError?.status === 400) {
        setIsAffiliate(false)
      } else {
        console.error('Erro ao buscar dados de afiliado', error)
        setLoadError(true)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void fetchAffiliateData() }, [])

  const handleJoin = async () => {
    setJoining(true)
    try {
      const res = await registerAsAffiliate()
      if (res.success) {
        toast.success(res.message || 'Participação ativada.')
        await fetchAffiliateData()
      } else {
        toast.error('Não foi possível entrar no programa.')
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Erro ao entrar no programa.')
    } finally {
      setJoining(false)
    }
  }

  const handleUpdateCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!affiliateData || newCode.length < 3 || newCode === affiliateData.code) return
    setUpdatingCode(true)
    try {
      const res = await updateAffiliateCode(newCode)
      if (res.success) {
        toast.success(res.message || 'Código atualizado.')
        setAffiliateData({ ...affiliateData, code: res.data.code, link: res.data.link })
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Erro ao atualizar código.')
    } finally {
      setUpdatingCode(false)
    }
  }

  const copyToClipboard = async () => {
    if (!affiliateData?.link) return
    try {
      await navigator.clipboard.writeText(affiliateData.link)
      setCopied(true)
      toast.success('Link copiado.')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Não foi possível copiar. Selecione o link e copie manualmente.')
    }
  }

  const referrals = affiliateData?.totalReferrals
  const earnings = affiliateData?.totalEarnings
  const clicks = affiliateData?.stats?.clicks

  return (
    <div className="flex h-screen bg-background text-foreground">
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main data-dashboard data-screen="affiliates" className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-6xl space-y-8 p-5 pb-16 sm:p-8 lg:space-y-10 lg:p-10">
            <header className="border-b border-white/10 pb-6">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Programa de Afiliados</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {isAffiliate ? 'Compartilhe seu convite e acompanhe os resultados da sua indicação.' : 'Participe do programa e receba um link próprio para convidar pessoas.'}
              </p>
            </header>

            {loading ? (
              <div role="status" aria-label="Carregando programa de afiliados" className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
                <div className="h-64 animate-pulse rounded-2xl bg-white/5" />
                <div className="h-64 animate-pulse rounded-2xl bg-white/5" />
              </div>
            ) : loadError ? (
              <section className="rounded-2xl border border-white/10 bg-[#14171a] p-7" aria-labelledby="affiliate-error-title">
                <h2 id="affiliate-error-title" className="text-lg font-semibold">Não foi possível carregar o programa</h2>
                <p className="mt-2 text-sm text-muted-foreground">Tente consultar seus dados novamente.</p>
                <button type="button" onClick={() => void fetchAffiliateData()} className="mt-5 min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Tentar novamente</button>
              </section>
            ) : !isAffiliate ? (
              <>
                <section className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#141b20] lg:grid-cols-[1.35fr_0.8fr]" aria-labelledby="affiliate-join-title">
                  <div className="p-7 sm:p-9 lg:p-11">
                    <h2 id="affiliate-join-title" className="max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Seu convite começa com um link</h2>
                    <p className="mt-5 max-w-lg text-sm leading-6 text-muted-foreground">Ative sua participação para criar o código de indicação e compartilhar o link gerado para sua conta.</p>
                    <button type="button" onClick={handleJoin} disabled={joining} className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      {joining ? 'Ativando participação…' : 'Ativar participação'} {!joining && <ArrowRight size={17} aria-hidden="true" />}
                    </button>
                  </div>
                  <div className="flex flex-col justify-center border-t border-white/10 bg-white/[0.025] p-7 sm:p-9 lg:border-l lg:border-t-0">
                    <p className="text-sm font-semibold text-foreground">O que acontece depois</p>
                    <ol className="mt-6 space-y-6">
                      <li className="flex gap-4"><span className="text-sm tabular-nums text-primary">01</span><div><p className="text-sm font-medium">Receba seu link</p><p className="mt-1 text-xs leading-5 text-muted-foreground">O código identifica suas indicações.</p></div></li>
                      <li className="flex gap-4"><span className="text-sm tabular-nums text-primary">02</span><div><p className="text-sm font-medium">Convide pessoas</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Compartilhe o link em seus canais.</p></div></li>
                      <li className="flex gap-4"><span className="text-sm tabular-nums text-primary">03</span><div><p className="text-sm font-medium">Acompanhe os resultados</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Veja indicações e ganhos aqui no painel.</p></div></li>
                    </ol>
                  </div>
                </section>
              </>
            ) : (
              <>
                <section className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(250px,0.7fr)]" aria-labelledby="affiliate-link-title">
                  <div className="rounded-2xl border border-white/10 bg-[#141b20] p-6 sm:p-8">
                    <div className="flex items-center gap-3 text-primary"><Link2 size={20} aria-hidden="true" /><h2 id="affiliate-link-title" className="text-lg font-semibold text-foreground">Seu link de convite</h2></div>
                    <p className="mt-2 text-sm text-muted-foreground">Compartilhe este endereço para identificar suas indicações.</p>
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <div className="flex min-h-12 min-w-0 flex-1 items-center rounded-lg border border-white/15 bg-black/20 px-4 text-sm text-foreground">
                        <span className="break-all">{affiliateData?.link || 'Link indisponível'}</span>
                      </div>
                      <button type="button" onClick={copyToClipboard} disabled={!affiliateData?.link} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label="Copiar link de convite">
                        {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}{copied ? 'Copiado' : 'Copiar link'}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-[#14171a] p-6 sm:p-8">
                    <p className="text-sm text-muted-foreground">Indicações registradas</p>
                    <p className="mt-2 text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">{typeof referrals === 'number' ? referrals.toLocaleString('pt-BR') : '—'}</p>
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">{referrals === 0 ? 'Compartilhe seu link para começar.' : 'Total registrado para o seu código.'}</p>
                  </div>
                </section>

                <section aria-labelledby="affiliate-results-title">
                  <h2 id="affiliate-results-title" className="mb-5 text-xl font-semibold tracking-tight">Resultados do programa</h2>
                  <dl className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#14171a] sm:grid-cols-3">
                    <div className="border-b border-white/10 p-6 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"><dt className="text-sm text-muted-foreground">Ganhos acumulados</dt><dd className="mt-3 break-words text-2xl font-semibold tabular-nums">{typeof earnings === 'number' ? currency(earnings) : '—'}</dd></div>
                    <div className="border-b border-white/10 p-6 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"><dt className="text-sm text-muted-foreground">Cliques no link</dt><dd className="mt-3 text-2xl font-semibold tabular-nums">{typeof clicks === 'number' ? clicks.toLocaleString('pt-BR') : '—'}</dd></div>
                    <div className="p-6"><dt className="text-sm text-muted-foreground">Comissão por transação</dt><dd className="mt-3 text-2xl font-semibold tabular-nums">{affiliateData?.commissionRateInReais || (typeof affiliateData?.commissionRate === 'number' ? currency(affiliateData.commissionRate) : '—')}</dd></div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-white/10 bg-[#14171a] p-6 sm:p-8" aria-labelledby="affiliate-code-title">
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-end">
                    <div>
                      <h2 id="affiliate-code-title" className="text-lg font-semibold">Personalizar código</h2>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Seu código aparece no link de convite. Use de 3 a 20 letras ou números.</p>
                    </div>
                    <form onSubmit={handleUpdateCode} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="min-w-0 flex-1">
                        <label htmlFor="affiliate-code" className="mb-2 block text-sm font-medium">Código de indicação</label>
                        <div className="flex min-h-11 items-center rounded-lg border border-white/15 bg-black/20 focus-within:border-primary">
                          <span aria-hidden="true" className="pl-3 text-sm text-muted-foreground">ref=</span>
                          <input id="affiliate-code" name="affiliateCode" value={newCode} onChange={(event) => setNewCode(event.target.value.replace(/[^a-zA-Z0-9]/g, '').toLowerCase())} minLength={3} maxLength={20} autoComplete="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground" placeholder="seucodigo" />
                        </div>
                      </div>
                      <button type="submit" disabled={updatingCode || newCode === affiliateData?.code || newCode.length < 3} className="min-h-11 shrink-0 rounded-lg border border-white/15 px-5 text-sm font-medium hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{updatingCode ? 'Salvando…' : 'Salvar código'}</button>
                    </form>
                  </div>
                </section>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
