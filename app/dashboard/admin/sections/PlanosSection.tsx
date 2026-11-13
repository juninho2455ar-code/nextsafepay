'use client'

import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSearch, faSpinner, faPlus, faEdit, faTrash, faSave,
  faTimes, faToggleOn, faToggleOff, faUndo, faChevronDown, faChevronUp,
  faPercent, faCoins, faExchangeAlt, faLayerGroup, faCalculator, faArrowRight,
} from '@fortawesome/free-solid-svg-icons'
import {
  getAdminPlans, createPlan, updatePlan, deletePlan, restorePlan,
  Plan, PlanCreateRequest, PlanUpdateRequest,
} from '@/lib/admin'

// ─── helpers ────────────────────────────────────────────────────────────────

const fmt = (cents: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100)

const emptyForm = (): Partial<PlanCreateRequest> => ({
  id: '',
  name: '',
  description: '',
  transactionFee: 0,
  monthlyFee: 0,
  minTransactions: 0,
  maxTransactions: null,
  downgradeTo: '',
  order: 0,
  transactionFeePercent: undefined,
  transactionFeeFixed: undefined,
  splitFee: undefined,
  useSeparateMistic: false,
})

// ─── FieldRow ────────────────────────────────────────────────────────────────

function FieldRow({
  label, hint, children,
}: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-foreground/70 uppercase tracking-wider">
        {label}
      </label>
      {hint && <p className="text-xs text-foreground/40">{hint}</p>}
      {children}
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2 rounded-lg bg-background border border-foreground/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-foreground/30'

// As tarifas comerciais são únicas por faixa e não são editadas por plano.

// ─── Modal ───────────────────────────────────────────────────────────────────

interface ModalProps {
  plan: Plan | null   // null = criar novo
  onClose: () => void
  onSaved: () => void
}

function PlanModal({ plan, onClose, onSaved }: ModalProps) {
  const isEdit = !!plan
  const [form, setForm] = useState<Partial<PlanCreateRequest>>(
    plan
      ? {
          id: plan.id,
          name: plan.name,
          description: plan.description ?? '',
          transactionFee: plan.transactionFee,
          monthlyFee: plan.monthlyFee,
          minTransactions: plan.minTransactions,
          maxTransactions: plan.maxTransactions,
          downgradeTo: plan.downgradeTo ?? '',
          order: plan.order,
          transactionFeePercent: plan.transactionFeePercent ?? undefined,
          transactionFeeFixed: plan.transactionFeeFixed ?? undefined,
          splitFee: plan.splitFee ?? undefined,
          useSeparateMistic: plan.useSeparateMistic ?? false,
        }
      : emptyForm()
  )
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const set = (k: keyof typeof form, v: any) => setForm((f) => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.id || !form.name) { setErr('ID e Nome são obrigatórios'); return }
    setSaving(true); setErr(null)
    try {
      if (isEdit) {
        const { transactionFee, transactionFeePercent, transactionFeeFixed, splitFee, ...allowed } = form
        const payload: PlanUpdateRequest = { ...allowed, downgradeTo: form.downgradeTo || null }
        await updatePlan(plan!.id, payload)
      } else {
        await createPlan({ ...(form as PlanCreateRequest), transactionFee: 0, transactionFeePercent: null, transactionFeeFixed: null, splitFee: 0, id: (form.id ?? '').toUpperCase(), downgradeTo: form.downgradeTo || null })
      }
      onSaved()
    } catch (e: any) {
      setErr(e.message || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-2xl border border-foreground/10 w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-foreground/10 flex-shrink-0">
          <h3 className="text-lg font-bold text-foreground">
            {isEdit ? `Editar — ${plan!.id}` : 'Novo Plano'}
          </h3>
          <button onClick={onClose} className="text-foreground/50 hover:text-foreground p-1 rounded-lg hover:bg-foreground/10">
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {err && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{err}</div>
          )}

          {/* ID — apenas criação */}
          {!isEdit && (
            <FieldRow label="ID do Plano *" hint="Maiúsculas automáticas, ex: PREMIUM">
              <input
                className={inputCls}
                value={form.id}
                onChange={(e) => set('id', e.target.value.toUpperCase().replace(/\s/g, '_'))}
                placeholder="PREMIUM"
              />
            </FieldRow>
          )}

          {/* Nome */}
          <FieldRow label="Nome *">
            <input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex: Premium" />
          </FieldRow>

          {/* Descrição */}
          <FieldRow label="Descrição">
            <textarea className={inputCls + ' resize-none'} rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Descrição opcional..." />
          </FieldRow>

          <div className="rounded-xl border border-foreground/10 p-4 space-y-3">
            <p className="text-sm font-medium">Tarifas Pix padronizadas (independentes do plano)</p>
            <p className="text-xs text-muted-foreground">As tarifas Pix comerciais não variam conforme o plano. Para editar as tarifas de recebimento e saque, abra a seção “Taxas comerciais e provedoras”. A operação exatamente R$ 20,00 continua sem regra definida.</p>
            <FieldRow label="Mensalidade (¢)" hint={form.monthlyFee ? fmt(form.monthlyFee) : 'Grátis'}><input type="number" min={0} className={inputCls} value={form.monthlyFee ?? ''} onChange={(e) => set('monthlyFee', Number(e.target.value))} placeholder="0" /></FieldRow>
          </div>

          {/* Limites de transação */}
          <div className="grid grid-cols-2 gap-4">
            <FieldRow label="Mín. transações / mês">
              <input type="number" min={0} className={inputCls} value={form.minTransactions ?? ''} onChange={(e) => set('minTransactions', Number(e.target.value))} placeholder="0" />
            </FieldRow>
            <FieldRow label="Máx. transações (vazio = ∞)">
              <input type="number" min={0} className={inputCls}
                value={form.maxTransactions === null || form.maxTransactions === undefined ? '' : form.maxTransactions}
                onChange={(e) => set('maxTransactions', e.target.value === '' ? null : Number(e.target.value))}
                placeholder="Ilimitado"
              />
            </FieldRow>
          </div>

          {/* Downgrade & Ordem */}
          <div className="grid grid-cols-2 gap-4">
            <FieldRow label="Plano de downgrade (ID)">
              <input className={inputCls} value={form.downgradeTo ?? ''} onChange={(e) => set('downgradeTo', e.target.value.toUpperCase())} placeholder="FREE" />
            </FieldRow>
            <FieldRow label="Ordem de exibição">
              <input type="number" className={inputCls} value={form.order ?? ''} onChange={(e) => set('order', Number(e.target.value))} placeholder="0" />
            </FieldRow>
          </div>

          <div className="rounded-xl border border-foreground/10 p-4">
            <FieldRow label="Usar conta Mistic separada"><button type="button" onClick={() => set('useSeparateMistic', !form.useSeparateMistic)} className="rounded border px-3 py-2 text-sm">{form.useSeparateMistic ? 'Ativado' : 'Desativado'}</button></FieldRow>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-foreground/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-foreground/10 text-foreground/70 hover:bg-foreground/5 transition-colors text-sm">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 text-sm font-semibold"
          >
            {saving ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : <FontAwesomeIcon icon={faSave} />}
            {saving ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Section ─────────────────────────────────────────────────────────────

export function PlanosSection() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showInactive, setShowInactive] = useState(false)
  const [modal, setModal] = useState<{ open: boolean; plan: Plan | null }>({ open: false, plan: null })

  const load = async () => {
    setLoading(true); setErr(null)
    try {
      const res = await getAdminPlans({ includeInactive: showInactive })
      setPlans(res.data.plans)
    } catch (e: any) {
      setErr(e.message || 'Erro ao carregar planos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [showInactive])

  const showSuccess = (msg: string) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }

  const handleDelete = async (plan: Plan) => {
    if (!confirm(`Desativar o plano "${plan.name}" (${plan.id})?`)) return
    try {
      await deletePlan(plan.id)
      showSuccess('Plano desativado.')
      load()
    } catch (e: any) { setErr(e.message) }
  }

  const handleRestore = async (plan: Plan) => {
    try {
      await restorePlan(plan.id)
      showSuccess('Plano reativado.')
      load()
    } catch (e: any) { setErr(e.message) }
  }

  const filtered = plans.filter((p) => {
    if (!search) return true
    const q = search.toLowerCase()
    return p.id.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q)
  })

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">Gerenciar Planos</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInactive(!showInactive)}
            className={`px-3 py-2 rounded-lg text-sm border transition-colors flex items-center gap-2 ${
              showInactive ? 'border-primary/40 bg-primary/10 text-primary' : 'border-foreground/10 text-foreground/60 hover:bg-foreground/5'
            }`}
          >
            <FontAwesomeIcon icon={faLayerGroup} />
            {showInactive ? 'Mostrando inativos' : 'Só ativos'}
          </button>
          <button onClick={load} className="px-3 py-2 rounded-lg border border-foreground/10 text-foreground/70 hover:bg-foreground/5 transition-colors text-sm">
            Atualizar
          </button>
          <button
            onClick={() => setModal({ open: true, plan: null })}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-2 text-sm font-semibold"
          >
            <FontAwesomeIcon icon={faPlus} /> Novo Plano
          </button>
        </div>
      </div>

      {/* Alerts */}
      {success && <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">{success}</div>}
      {err && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{err}</div>}

      {/* Search */}
      <div className="relative">
        <FontAwesomeIcon icon={faSearch} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40 text-sm" />
        <input
          className="w-full pl-9 pr-4 py-2 rounded-lg bg-foreground/3 border border-foreground/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-foreground/30"
          placeholder="Buscar por ID, nome ou descrição…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-foreground/10 bg-foreground/2 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-foreground/5 border-b border-foreground/10">
              <tr>
                {['ID', 'Nome', 'Tarifa Pix', 'Mensalidade', 'Transações', 'Tarifa de saque', 'Split', 'Ordem', 'Status', 'Ações'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-foreground/50 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/5">
              {loading ? (
                <tr><td colSpan={10} className="py-10 text-center"><FontAwesomeIcon icon={faSpinner} className="text-primary animate-spin text-xl" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={10} className="py-10 text-center text-foreground/40">Nenhum plano encontrado</td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className={`hover:bg-foreground/5 transition-colors ${!p.active ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3 font-mono font-bold text-foreground/80">{p.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-foreground">{p.name}</div>
                    {p.description && <div className="text-xs text-foreground/40 mt-0.5 max-w-[160px] truncate">{p.description}</div>}
                  </td>
                  <td className="px-4 py-3 text-foreground/70">Por faixa de valor</td>
                  <td className="px-4 py-3 text-foreground/70">{p.monthlyFee ? fmt(p.monthlyFee) : <span className="text-foreground/30">—</span>}</td>
                  <td className="px-4 py-3 text-foreground/60 text-xs">
                    {p.minTransactions} – {p.maxTransactions === null ? '∞' : p.maxTransactions}
                  </td>
                  <td className="px-4 py-3 text-xs text-foreground/60">
                    <span className="text-foreground/60">Padrão Pix</span></td>
                  <td className="px-4 py-3 text-foreground/60 text-xs">
                    —
                  </td>
                  <td className="px-4 py-3 text-foreground/50">{p.order}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${p.active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      {p.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setModal({ open: true, plan: p })}
                        title="Editar"
                        className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      {p.active ? (
                        <button
                          onClick={() => handleDelete(p)}
                          title="Desativar"
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRestore(p)}
                          title="Reativar"
                          className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                        >
                          <FontAwesomeIcon icon={faUndo} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-foreground/30">{filtered.length} plano(s) exibido(s)</p>

      {/* Modal */}
      {modal.open && (
        <PlanModal
          plan={modal.plan}
          onClose={() => setModal({ open: false, plan: null })}
          onSaved={() => { setModal({ open: false, plan: null }); showSuccess(modal.plan ? 'Plano atualizado!' : 'Plano criado!'); load() }}
        />
      )}
    </div>
  )
}
