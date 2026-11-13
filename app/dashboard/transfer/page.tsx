'use client'

import { useState, useEffect, useRef } from 'react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { DashboardHeader } from '@/components/dashboard-header'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faQrcode, faSpinner, faWallet, faArrowUp, faEnvelope, faExchangeAlt, faKey, faDollarSign, faAlignLeft, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { RippleButton } from '@/components/ripple-button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { createWithdraw, createInternalTransfer, getBalance } from '@/lib/wallet'
import { useRouter } from 'next/navigation'
import { TransactionModal } from '@/components/transaction-modal'
import { Checkbox } from '@/components/ui/checkbox'
import { TransferVerificationModal } from '@/components/transfer-verification-modal'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { getSecurityStatus, type SecurityStatusResponse } from '@/lib/security'
import { SelectNative } from '@/components/ui/select-native'
import { useAuth } from '@/hooks/useAuth'
import { getOperationLimits, DEFAULT_LIMITS, formatBRL, type OperationLimits } from '@/lib/publicConfig'
import { getCommercialFeeCents, useCommercialFeeTiers } from '@/lib/commercial-fees'

export default function TransferPage() {
  useCommercialFeeTiers()
  const [withdrawalPin, setWithdrawalPin] = useState('')
  const [pinModalOpen, setPinModalOpen] = useState(false)
  const { user } = useAuth() // Usar useAuth para manter estado do usuário sincronizado
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const submitting = useRef(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [transferType, setTransferType] = useState<'pix' | 'internal'>('pix')
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'internal') setTransferType('internal')
  }, [])
  const [recipientEmail, setRecipientEmail] = useState('')
  const [pixKey, setPixKey] = useState('')
  const [pixKeyType, setPixKeyType] = useState<'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'RANDOM'>('CPF')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [coverFee, setCoverFee] = useState(false)
  const [balance, setBalance] = useState<number | null>(null)
  const [pendingBalance, setPendingBalance] = useState(0)
  const [showBalance, setShowBalance] = useState(true)
  type Provider = 'misticpay' | 'nakenpay'
  const [sourceBalances, setSourceBalances] = useState<Record<Provider,number>>({misticpay:0,nakenpay:0})
  const [unknownBalance,setUnknownBalance] = useState(0)
  const [sourceActive,setSourceActive] = useState<Record<Provider,boolean>>({misticpay:true,nakenpay:true})
  const [withdrawSource,setWithdrawSource] = useState<Provider | ''>('')
  const [verificationDetails, setVerificationDetails] = useState({ amount: 0, pixKey: '', pixKeyType: '' })
  const [modalOpen, setModalOpen] = useState(false)
  const [modalStatus, setModalStatus] = useState<'success' | 'error' | 'loading'>('loading')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [withdrawData, setWithdrawData] = useState<any>(null)
  const [verificationModalOpen, setVerificationModalOpen] = useState(false)
  const [transferSecurityEnabled, setTransferSecurityEnabled] = useState(false)
  const [verificationCode, setVerificationCode] = useState<string | null>(null)
  const [pendingWithdraw, setPendingWithdraw] = useState<{
    id: string
    status: string
    value: number
    createdAt: string
  } | null>(null)
  const [limits, setLimits] = useState<OperationLimits>(DEFAULT_LIMITS)
  const router = useRouter()

  const parseAmount = (value: string) => {
    if (!value) return 0
    // Remover separadores de milhar e normalizar vírgula para ponto
    const cleaned = value.replace(/\./g, '').replace(',', '.')
    const num = parseFloat(cleaned)
    return Number.isFinite(num) ? num : 0
  }

  // Valor digitado fora dos limites definidos no painel admin (em centavos)
  const amountCents = Math.round(parseAmount(amount) * 100)
  const transactionFee = getCommercialFeeCents('withdrawal', amountCents)
  const debitCents = amountCents + (transferType === 'pix' && coverFee ? (transactionFee ?? 0) : 0)
  const hasMultipleSources = sourceBalances.misticpay > 0 && sourceBalances.nakenpay > 0
  const sourceUnavailable = transferType === 'pix' && (
    !withdrawSource || !sourceActive[withdrawSource] || debitCents > sourceBalances[withdrawSource]
  )
  const minCents = transferType === 'internal' ? limits.minInternalTransfer : limits.minWithdraw
  const maxCents = transferType === 'internal' ? limits.maxInternalTransfer : limits.maxWithdraw
  const isOutOfLimits = amountCents > 0 && (amountCents < minCents || (maxCents > 0 && amountCents > maxCents))

  useEffect(() => {
    const loadData = async () => {
      try {
        // Verificar se há código PIX salvo do chat da IA (apenas no cliente)
        if (typeof window !== 'undefined') {
          const savedPixKey = localStorage.getItem('nextsafe_pix_key_to_transfer')
          const savedPixKeyType = localStorage.getItem('nextsafe_pix_key_type_to_transfer')

          if (savedPixKey) {
            setPixKey(savedPixKey)
            if (savedPixKeyType) {
              setPixKeyType(savedPixKeyType as 'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'RANDOM')
            } else {
              // Detectar tipo automaticamente se for chave aleatória (32 caracteres)
              if (savedPixKey.length === 32 && /^[a-zA-Z0-9]+$/.test(savedPixKey)) {
                setPixKeyType('RANDOM')
              }
            }
            // Limpar após usar
            localStorage.removeItem('nextsafe_pix_key_to_transfer')
            localStorage.removeItem('nextsafe_pix_key_type_to_transfer')
          }
        }

        const [balanceRes, securityRes, limitsRes] = await Promise.all([
          getBalance(),
          getSecurityStatus().catch(() => ({ data: { transferSecurityEnabled: false } })),
          getOperationLimits()
        ])

        setLimits(limitsRes)

        setBalance(balanceRes.data.balance.total / 100)
        setPendingBalance(balanceRes.data.balance.pendingPayments || 0)
        const buckets = balanceRes.data.balance.providerBalances || {misticpay:0,nakenpay:0}
        setSourceBalances(buckets)
        setUnknownBalance(balanceRes.data.balance.unattributed || 0)
        setSourceActive(balanceRes.data.balance.providerActive || {misticpay:true,nakenpay:true})
        const positive = (['misticpay','nakenpay'] as const).filter(x=>buckets[x]>0)
        setWithdrawSource(positive.length===1?positive[0]:'')

        setTransferSecurityEnabled(securityRes.data.transferSecurityEnabled)
      } catch (error) {
        console.error('Erro ao carregar dados:', error)
      } finally {
        // Sincronizar com tempo de loading da página
        setTimeout(() => {
          setPageLoading(false)
        }, 800)
      }
    }
    loadData()
  }, [])

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault()

    if (loading || submitting.current || pendingWithdraw || amountCents <= 0 || isOutOfLimits || sourceUnavailable || (transferType === 'pix' && transactionFee === null)) return
    setWithdrawalPin('')
    setPinModalOpen(true)
  }

  const executeTransfer = async (code = verificationCode) => {
    if (submitting.current || pendingWithdraw) return
    submitting.current = true
    setLoading(true)
    setModalOpen(true)
    setModalStatus('loading')

    try {
      // Garantir valor em número
      const amountNumber = parseAmount(amount)

      let response: any

      if (transferType === 'internal') {
        // Transferência interna (sem taxa, sem limite)
        response = await createInternalTransfer({
          email: recipientEmail,
          amount: amountNumber,
          withdrawalPin,
          description: description || undefined
        })
      } else {
        // Transferência PIX
        let keyToSend = pixKey
        if (pixKeyType === 'CPF' || pixKeyType === 'CNPJ' || pixKeyType === 'PHONE') {
          keyToSend = pixKey.replace(/\D/g, '')
        }

        response = await createWithdraw({
          withdrawalPin,
          amount: amountNumber,
          pixKey: keyToSend || undefined,
          pixKeyType: pixKeyType,
          description: description || undefined,
          coverFee: coverFee,
          provider: withdrawSource || undefined,
          verificationCode: code || undefined
        })
      }

      const status = String(response.data?.status || '').toUpperCase()
      const isPending = response.pending === true || (transferType === 'pix' && response.success === true && (!status || ['PENDING', 'PROCESSING', 'WAITING', 'CREATED', 'QUEUED', 'ACTIVE'].includes(status)))
      if (isPending) {
        setPendingWithdraw({
          id: response.id || response.data?.id || 'Não informado',
          status: status || 'EM ANÁLISE',
          value: response.data?.value ?? Math.round(amountNumber * 100),
          createdAt: response.data?.createdAt || new Date().toISOString()
        })
        setVerificationCode(null)
        setModalOpen(false)
        return
      }
      if (response.success !== true || (status && !['COMPLETED', 'PAID'].includes(status))) {
        throw new Error(response.message || 'Não foi possível confirmar a transferência.')
      }
      setWithdrawData(response.data)
      setModalStatus('success')
      setPixKey('')
      setRecipientEmail('')
      setAmount('')
      setDescription('')
      setCoverFee(false)
      setVerificationCode(null)
      setPendingWithdraw(null)

      // Recarregar saldo
      getBalance().then(res => { setBalance(res.data.balance.total / 100); setSourceBalances(res.data.balance.providerBalances || {misticpay:0,nakenpay:0}); setUnknownBalance(res.data.balance.unattributed||0) }).catch(() => {})
    } catch (error: any) {
      // Verificar se é erro de saque/transferência pendente
      if (error?.pendingWithdrawId || error?.pendingTransferId || error?.message?.includes('em processamento')) {
        setPendingWithdraw({
          id: error.pendingWithdrawId || error.pendingTransferId || 'N/A',
          status: error.pendingWithdrawStatus || 'PROCESSING',
          value: error.pendingWithdrawValue || error.pendingTransferAmount || 0,
          createdAt: error.pendingWithdrawCreatedAt || error.pendingTransferCreatedAt || new Date().toISOString()
        })
        setModalOpen(false)
        setLoading(false)
        return
      }

      setModalStatus('error')
      if (error?.status === 0 || error?.status >= 500) {
        setErrorMessage(`Não foi possível confirmar o resultado da transferência. Consulte o histórico e o saldo antes de tentar novamente.${error?.transferId ? ` ID: ${error.transferId}` : ''}`)
      } else {
        setErrorMessage(error instanceof Error ? error.message : (error?.message || 'Erro ao realizar transferência'))
      }

      // O código pode já ter sido consumido; uma nova tentativa exige outro.
      setVerificationCode(null)
    } finally {
      setWithdrawalPin('')
      submitting.current = false
      setLoading(false)
    }
  }

  const handleCodeVerified = (code: string) => {
    setVerificationCode(code)
    setVerificationModalOpen(false)
    // Executar transferência após código verificado
    setTimeout(() => {
      executeTransfer(code)
    }, 100)
  }

  const handleVerificationCancel = () => {
    setVerificationModalOpen(false)
    setVerificationCode(null)
  }

  const formatCurrency = (value: string) => {
    // Remove tudo exceto números, vírgula e ponto
    let cleaned = value.replace(/[^\d,.]/g, '')

    // Garantir apenas um separador decimal
    // Se tiver tanto ponto quanto vírgula, manter apenas o último como decimal
    const lastComma = cleaned.lastIndexOf(',')
    const lastDot = cleaned.lastIndexOf('.')

    // Determinar qual é o separador decimal (o último)
    if (lastComma > lastDot) {
      // Vírgula é decimal, remover pontos de milhar
      cleaned = cleaned.replace(/\./g, '')
    } else if (lastDot > lastComma) {
      // Ponto é decimal, remover vírgulas de milhar e converter para vírgula
      cleaned = cleaned.replace(/,/g, '').replace('.', ',')
    }

    // Garantir máximo 2 casas decimais
    const parts = cleaned.split(',')
    if (parts.length > 1 && parts[1].length > 2) {
      cleaned = parts[0] + ',' + parts[1].substring(0, 2)
    }

    return cleaned
  }

  return (
    <div className="flex h-screen bg-background">
      <Dialog open={pinModalOpen} onOpenChange={(open) => { setPinModalOpen(open); if (!open) setWithdrawalPin('') }}>
        <DialogContent className="sm:max-w-md border border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle>Confirme a transferência</DialogTitle>
            <DialogDescription>Confira o valor e o destino antes de informar seu PIN de 6 dígitos.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-sm text-muted-foreground">{transferType === 'pix' ? 'Transferência PIX' : 'Transferência interna'}</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">{formatBRL(amountCents)}</p>
              <p className="mt-4 border-t border-border pt-4 break-all text-sm text-foreground">{transferType === 'pix' ? `Chave PIX: ${pixKey}` : `Destinatário: ${recipientEmail}`}</p>
              {transferType === 'pix' && <p className="mt-2 text-sm font-semibold">Provedora de saque: {withdrawSource === 'misticpay' ? 'Mistic Pay' : withdrawSource === 'nakenpay' ? 'NakenPay' : 'não selecionada'}</p>}
              {transferType === 'pix' && <p className="mt-2 text-sm text-muted-foreground">{coverFee ? 'Taxa adicional' : 'Taxa descontada do valor enviado'}: {transactionFee === null ? 'Taxa não definida para R$ 20,00' : formatBRL(transactionFee)}</p>}
              {transferType === 'pix' && coverFee && transactionFee !== null && <p className="mt-2 text-sm font-semibold tabular-nums">Total a debitar: {formatBRL(amountCents + transactionFee)}</p>}
            </div>
            <label className="block text-sm font-medium">PIN de transferência
              <input autoFocus type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={withdrawalPin} onChange={e => setWithdrawalPin(e.target.value.replace(/\D/g, ''))} className="mt-2 min-h-11 w-full rounded-lg border border-border bg-background px-4 text-base tracking-widest text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setPinModalOpen(false)} className="min-h-11 flex-1 rounded-lg border border-border font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Cancelar</button>
              <button type="button" disabled={withdrawalPin.length !== 6 || loading} onClick={async () => {
                if (transferType === 'pix' && transferSecurityEnabled) {
                  let feeCents = 0
                  if (coverFee) {
                    try {
                      if (transactionFee === null) throw new Error()
                      feeCents = transactionFee
                    } catch {
                      setErrorMessage('Não foi possível determinar a taxa. Tente novamente.')
                      setModalStatus('error')
                      setModalOpen(true)
                      return
                    }
                  }
                  const keyToSend = ['CPF', 'CNPJ', 'PHONE'].includes(pixKeyType) ? pixKey.replace(/\D/g, '') : pixKey
                  setVerificationDetails({ amount: (amountCents + feeCents) / 100, pixKey: keyToSend, pixKeyType })
                  setPinModalOpen(false)
                  setVerificationModalOpen(true)
                } else {
                  setPinModalOpen(false)
                  void executeTransfer()
                }
              }} className="min-h-11 flex-1 rounded-lg bg-foreground px-3 font-semibold text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50">{loading ? 'Enviando…' : 'Confirmar envio'}</button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <TransferVerificationModal
        open={verificationModalOpen}
        onOpenChange={setVerificationModalOpen}
        amount={verificationDetails.amount}
        pixKey={verificationDetails.pixKey}
        pixKeyType={verificationDetails.pixKeyType}
        onVerified={handleCodeVerified}
        onCancel={handleVerificationCancel}
      />
      <TransactionModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        type="withdraw"
        status={modalStatus}
        message={modalStatus === 'error' ? errorMessage : undefined}
        details={withdrawData ? {
          amount: withdrawData.value || withdrawData.amount,
          fee: withdrawData.fee || 0,
          netAmount: withdrawData.sent || withdrawData.amount,
          transactionId: withdrawData.id,
          recipientName: withdrawData.recipient?.name,
          recipientEmail: withdrawData.recipient?.email
        } : undefined}
      />
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main data-dashboard data-screen="transfer" className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <DashboardHeader loading={pageLoading} titleOverride={transferType === 'internal' ? 'Transferência interna' : undefined} descriptionOverride={transferType === 'internal' ? 'Envie saldo para outra conta da plataforma com segurança.' : undefined} />

            {pageLoading ? (
              <div className="space-y-5">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)] lg:gap-8">
                {transferType === 'internal' && <>
                  <dl className="transfer-internal-metrics grid grid-cols-2 gap-3 lg:col-span-2 xl:grid-cols-4">
                    <div><dt>Saldo disponível</dt><dd>{formatBRL(Math.round((balance ?? 0) * 100))}</dd></div>
                    <div><dt>Saldo pendente</dt><dd>{formatBRL(pendingBalance)}</dd></div>
                    <div><dt>Mínimo por transferência</dt><dd>{formatBRL(limits.minInternalTransfer)}</dd></div>
                    <div><dt>Máximo por transferência</dt><dd>{limits.maxInternalTransfer > 0 ? formatBRL(limits.maxInternalTransfer) : 'Sem limite'}</dd></div>
                  </dl>
                  <section className="transfer-favorites rounded-xl border border-border bg-card p-5 lg:col-span-2">
                    <h2 className="text-sm font-semibold">Favoritos</h2>
                    <p className="mt-1 text-xs text-muted-foreground">Contas que você usa com frequência aparecem aqui.</p>
                    <div className="mt-3 rounded-lg border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">Nenhum destinatário favorito salvo.</div>
                  </section>
                </>}
                <aside className="order-2 space-y-5 lg:sticky lg:top-6" aria-label="Resumo da transferência">
                {balance !== null && (
                  <div className="rounded-xl border border-border/70 bg-card p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <FontAwesomeIcon icon={faWallet} className="w-4 h-4" />
                          <span className="text-sm font-medium">Disponível para transferir</span>
                        </div>
                        <div className="flex items-start">
                          {showBalance ? (
                            <>
                              <span className="text-3xl font-semibold tabular-nums text-foreground">
                                R$ {Math.floor(balance).toLocaleString('pt-BR')}
                              </span>
                              <span className="ml-0.5 text-lg font-semibold tabular-nums text-foreground/70">
                                ,{String(Math.round((balance % 1) * 100)).padStart(2, '0')}
                              </span>
                            </>
                          ) : (
                            <span className="text-3xl font-semibold text-foreground">••••••</span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={showBalance ? 'Ocultar saldo' : 'Mostrar saldo'}
                        onClick={() => setShowBalance(!showBalance)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                      >
                        <FontAwesomeIcon
                          icon={showBalance ? faEye : faEyeSlash}
                          className="w-4 h-4 text-muted-foreground"
                        />
                      </button>
                    </div>
                  </div>
                )}

                {/* Aviso de saque pendente */}
                {pendingWithdraw && (
                  <div role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center">
                        <span className="text-yellow-500 text-sm">⏳</span>
                      </div>
                      <div className="flex-1 space-y-2">
                        <p className="text-sm font-medium text-yellow-500">
                          Transferência em processamento
                        </p>
                        <p className="text-xs text-yellow-500/80">
                          Transferência de <strong>R$ {(pendingWithdraw.value / 100).toFixed(2).replace('.', ',')}</strong> em análise ou processamento.
                          Não repita a solicitação; consulte o extrato e aguarde a confirmação.
                        </p>
                        <div className="flex items-center gap-2 text-xs text-yellow-500/60">
                          <span>ID: {pendingWithdraw.id}</span>
                          <span>•</span>
                          <span>Status: {pendingWithdraw.status}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => router.push('/dashboard/transactions')}
                          className="text-xs text-yellow-500 hover:text-yellow-400 underline"
                        >
                          Ver extrato completo
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-border/70 bg-card p-5 sm:p-6">
                  <h2 className="text-base font-semibold text-foreground">Antes de confirmar</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Confira quem recebe e quanto sai da sua conta.</p>
                  <dl className="mt-5 divide-y divide-border/70 text-sm">
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Destino</dt><dd className="max-w-[65%] break-all text-right font-medium text-foreground">{transferType === 'pix' ? (pixKey ? `${pixKeyType}: ${pixKey}` : 'Informe uma chave PIX') : (recipientEmail || 'Informe um e-mail')}</dd></div>
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Valor informado</dt><dd className="font-medium tabular-nums text-foreground">{formatBRL(Math.max(0, amountCents))}</dd></div>
                    {transferType === 'pix' && <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Taxa de saque Pix</dt><dd className="font-medium tabular-nums text-foreground">{transactionFee === null ? 'Taxa não definida para R$ 20,00' : formatBRL(transactionFee)}</dd></div>}
                    {transferType === 'pix' && !coverFee && <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Valor enviado estimado</dt><dd className="font-medium tabular-nums text-foreground">{transactionFee === null ? 'A calcular' : formatBRL(Math.max(0, amountCents - transactionFee))}</dd></div>}
                    <div className="flex justify-between gap-4 py-3 font-semibold"><dt>Total a debitar</dt><dd className="tabular-nums">{transferType === 'pix' && coverFee && transactionFee === null ? 'A calcular' : formatBRL(Math.max(0, amountCents) + (transferType === 'pix' && coverFee && transactionFee !== null ? transactionFee : 0))}</dd></div>
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-muted-foreground">A transferência só é enviada depois da confirmação com seu PIN{transferType === 'pix' && transferSecurityEnabled ? ' e da verificação adicional por e-mail' : ''}.</p>
                </div>
                </aside>

                <div className="order-1 min-w-0 rounded-xl border border-border/70 bg-card p-5 sm:p-7">
                  <div className="mb-7 border-b border-border/70 pb-6">
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">Nova transferência</h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">Informe o destino e o valor. Você poderá revisar tudo antes de digitar o PIN.</p>
                  </div>
                  <form onSubmit={handleTransfer} className="space-y-7">
                    {/* Toggle PIX / Interna */}
                    <fieldset className="space-y-3">
                      <legend className="mb-3 text-sm font-semibold text-foreground">Como deseja transferir?</legend>
                      <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-background p-1.5">
                      <button
                        type="button"
                        onClick={() => setTransferType('pix')}
                        aria-pressed={transferType === 'pix'}
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${transferType === 'pix'
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
                          }`}
                      >
                        <FontAwesomeIcon icon={faQrcode} className="w-4 h-4" />
                        PIX
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransferType('internal')}
                        aria-pressed={transferType === 'internal'}
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${transferType === 'internal'
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
                          }`}
                      >
                        <FontAwesomeIcon icon={faExchangeAlt} className="w-4 h-4" />
                        Interna
                      </button>
                      </div>
                    </fieldset>



                    {/* Campos de destino */}
                    <section className="space-y-4" aria-labelledby="transfer-destination-title">
                      <div className="border-b border-border/70 pb-3"><h3 id="transfer-destination-title" className="text-base font-semibold">Destinatário</h3><p className="mt-1 text-sm text-muted-foreground">{transferType === 'pix' ? 'Confira a chave PIX antes de enviar.' : 'Use o e-mail cadastrado na conta NextSafe.'}</p></div>
                      {transferType === 'pix' ? (
                        <>
                          <div className="space-y-2">
                            <label htmlFor="transfer-pix-type" className="text-sm font-medium text-foreground flex items-center gap-2">
                              <FontAwesomeIcon icon={faKey} className="w-3.5 h-3.5 text-muted-foreground" />
                              Tipo de chave PIX
                            </label>
                            <SelectNative
                              id="transfer-pix-type"
                              value={pixKeyType}
                              onChange={(e) => setPixKeyType(e.target.value as 'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'RANDOM')}
                            >
                              <option value="CPF">CPF</option>
                              <option value="CNPJ">CNPJ</option>
                              <option value="EMAIL">E-mail</option>
                              <option value="PHONE">Telefone</option>
                              <option value="RANDOM">Chave aleatória</option>
                            </SelectNative>
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="transfer-pix-key" className="text-sm font-medium text-foreground flex items-center gap-2">
                              <FontAwesomeIcon icon={faQrcode} className="w-3.5 h-3.5 text-muted-foreground" />
                              Chave PIX
                            </label>
                            <div className="relative">
                              <FontAwesomeIcon
                                icon={faQrcode}
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                              />
                              <input
                                id="transfer-pix-key"
                                type="text"
                                value={pixKey}
                                onChange={(e) => setPixKey(e.target.value)}
                                placeholder={
                                  pixKeyType === 'CPF' ? '000.000.000-00' :
                                    pixKeyType === 'CNPJ' ? '00.000.000/0000-00' :
                                      pixKeyType === 'EMAIL' ? 'exemplo@email.com' :
                                        pixKeyType === 'PHONE' ? '(00) 00000-0000' :
                                          'Chave aleatória'
                                }
                                className="min-h-11 w-full rounded-lg border border-border bg-background py-3 pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
                                required
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        /* Transferência interna - email */
                        <div className="space-y-2">
                          <label htmlFor="transfer-recipient-email" className="text-sm font-medium text-foreground flex items-center gap-2">
                            <FontAwesomeIcon icon={faEnvelope} className="w-3.5 h-3.5 text-muted-foreground" />
                            Email do destinatário
                          </label>
                          <div className="relative">
                            <FontAwesomeIcon
                              icon={faEnvelope}
                              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                            />
                            <input
                              id="transfer-recipient-email"
                              type="email"
                              value={recipientEmail}
                              onChange={(e) => setRecipientEmail(e.target.value)}
                              placeholder="usuario@email.com"
                              className="min-h-11 w-full rounded-lg border border-border bg-background py-3 pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
                              required
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Transfira para outra conta NextSafe Wallet usando o email
                          </p>
                        </div>
                      )}
                    </section>

                    <Separator />

                    {/* Valor e descrição */}
                    <section className="space-y-4" aria-labelledby="transfer-amount-title">
                      <div className="border-b border-border/70 pb-3"><h3 id="transfer-amount-title" className="text-base font-semibold">Valor e custos</h3><p className="mt-1 text-sm text-muted-foreground">A taxa estimada depende da provedora de origem selecionada.</p></div>
                      <div className="space-y-2">
                        <label htmlFor="transfer-amount" className="text-sm font-medium text-foreground flex items-center gap-2">
                          <FontAwesomeIcon icon={faDollarSign} className="w-3.5 h-3.5 text-muted-foreground" />
                          Valor
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                            R$
                          </span>
                          <input
                            id="transfer-amount"
                            type="text"
                            inputMode="decimal"
                            value={amount}
                            onChange={(e) => {
                              const formatted = formatCurrency(e.target.value)
                              setAmount(formatted)
                            }}
                            placeholder="0,00"
                            className="min-h-12 w-full rounded-lg border border-border bg-background py-3 pl-10 pr-3 text-lg font-medium tabular-nums text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
                            required
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {transferType === 'internal'
                            ? `Valor mínimo: ${formatBRL(limits.minInternalTransfer)}${limits.maxInternalTransfer > 0 ? ` • Máximo: ${formatBRL(limits.maxInternalTransfer)}` : ''}`
                            : `Valor mínimo: ${formatBRL(limits.minWithdraw)}${limits.maxWithdraw > 0 ? ` • Máximo: ${formatBRL(limits.maxWithdraw)}` : ''}`}
                        </p>
                        {isOutOfLimits && <p role="alert" className="text-sm text-amber-400">O valor está fora dos limites permitidos para esta transferência.</p>}
                        {transferType === 'pix' && amountCents === 2000 && <p role="alert" className="text-sm text-amber-400">A tarifa Pix para exatamente R$ 20,00 ainda não foi definida. Esta operação está indisponível.</p>}
                        {balance !== null && amountCents > 0 && (transferType === 'internal' ? parseAmount(amount) > balance : (coverFee && transactionFee !== null ? parseAmount(amount) + transactionFee / 100 > balance : parseAmount(amount) > balance)) && <p role="alert" className="text-sm text-amber-400">Saldo insuficiente para este valor.</p>}
                        {transferType === 'internal' && (
                          <p className="text-xs text-green-400 !mt-0">Sem taxa • Instantânea</p>
                        )}

                      </div>

                      {transferType === 'pix' && (
                        <div className="space-y-3 rounded-lg border border-border/70 bg-background p-4">
                          <label htmlFor="withdraw-origin" className="block text-sm font-semibold">Provedora de origem do saldo</label>
                          <select id="withdraw-origin" className="min-h-11 w-full rounded-lg border border-border bg-background px-3" value={withdrawSource} onChange={e=>setWithdrawSource(e.target.value as Provider | '')}>
                            <option value="">Selecione a origem do saldo</option>
                            <option value="misticpay">Mistic Pay · {formatBRL(sourceBalances.misticpay)} disponível</option>
                            <option value="nakenpay">NakenPay · {formatBRL(sourceBalances.nakenpay)} disponível</option>
                          </select>
                          {hasMultipleSources && <p className="text-sm text-amber-400">Seu saldo vem de duas provedoras. Faça um saque por provedora. Não é permitido juntar os valores em um único saque.</p>}
                          {unknownBalance>0 && <p className="text-sm text-amber-400">{formatBRL(unknownBalance)} de saldo antigo ainda sem origem identificada. Esse valor depende de conciliação antes do saque.</p>}
                          {withdrawSource && !sourceActive[withdrawSource] && <p role="alert" className="text-sm text-red-400">Provedora original pausada. Saque bloqueado, sem troca automática de gateway.</p>}
                          {withdrawSource && debitCents>sourceBalances[withdrawSource] && <p role="alert" className="text-sm text-amber-400">Saldo insuficiente na provedora selecionada. Limite dessa origem: {formatBRL(sourceBalances[withdrawSource])}.</p>}
                          <p className="text-xs text-muted-foreground">O saque será enviado obrigatoriamente pela provedora selecionada, que recebeu o pagamento original.</p>
                        </div>
                      )}

                      {transferType === 'pix' && (
                        <div className="rounded-lg border border-border/70 bg-background p-4">
                          <Checkbox
                            id="coverFee"
                            checked={coverFee}
                            onCheckedChange={(checked) => setCoverFee(checked === true)}
                            label="Cobrir taxa"
                            description="O valor digitado será o valor enviado. A taxa será adicionada ao total debitado."
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <label htmlFor="transfer-description" className="text-sm font-medium text-foreground flex items-center gap-2">
                          <FontAwesomeIcon icon={faAlignLeft} className="w-3.5 h-3.5 text-muted-foreground" />
                          Descrição <span className="text-muted-foreground font-normal text-xs">(opcional)</span>
                        </label>
                        <input
                          id="transfer-description"
                          type="text"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Ex: Pagamento almoço"
                          className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
                        />
                      </div>
                    </section>

                    <button
                      type="submit"
                      disabled={
                        loading ||
                        amountCents <= 0 ||
                        (transferType === 'pix' ? (!pixKey || transactionFee === null) : !recipientEmail) ||
                        !!pendingWithdraw ||
                        isOutOfLimits ||
                        sourceUnavailable ||
                        (transferType === 'pix' && balance !== null && transactionFee !== null && (() => {
                          const fee = Number.isFinite(transactionFee) ? (transactionFee as number) / 100 : 0
                          const amountNum = parseAmount(amount)
                          return coverFee ? amountNum + fee > balance : amountNum > balance
                        })()) ||
                        (transferType === 'internal' && balance !== null && parseAmount(amount) > balance)
                      }
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-5 py-3 font-semibold text-background transition-colors hover:bg-foreground/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                          <span>Processando...</span>
                        </>
                      ) : pendingWithdraw ? (
                        <span>Aguarde a transferência pendente</span>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faArrowUp} className="w-4 h-4" />
                          <span>Revisar transferência</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
