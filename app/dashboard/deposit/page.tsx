'use client'

import { useState, useEffect, useRef } from 'react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { DashboardHeader } from '@/components/dashboard-header'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faQrcode, faCopy, faSpinner, faCheck, faArrowLeft, faArrowDown, faAlignLeft, faWallet, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { RippleButton } from '@/components/ripple-button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { createPayment, CreatePaymentResponse, listPayments, getBalance } from '@/lib/wallet'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { TransactionModal } from '@/components/transaction-modal'
import { useAuth } from '@/hooks/useAuth'
import { getOperationLimits, DEFAULT_LIMITS, formatBRL, type OperationLimits } from '@/lib/publicConfig'
import { InlineTurnstile } from '@/components/inline-turnstile'
import { getCommercialFeeCents, getCommercialFeeLabel, useCommercialFeeTiers } from '@/lib/commercial-fees'

export default function DepositPage() {
  useCommercialFeeTiers()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [amount, setAmount] = useState('')
  const [limits, setLimits] = useState<OperationLimits>(DEFAULT_LIMITS)
  const [description, setDescription] = useState('')
  const [coverFee, setCoverFee] = useState(false)
  const [paymentData, setPaymentData] = useState<CreatePaymentResponse['data'] | null>(null)
  const [copied, setCopied] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalStatus, setModalStatus] = useState<'success' | 'error' | 'loading'>('loading')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [balance, setBalance] = useState<number | null>(null)
  const [showBalance, setShowBalance] = useState(true)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()
  const { user } = useAuth()

  useEffect(() => {
    const loadData = async () => {
      try {
        const balanceRes = await getBalance()
        setBalance(balanceRes.data.balance.total / 100)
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

  useEffect(() => { getOperationLimits().then(setLimits).catch(() => {}) }, [])

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading || depositAmountCents <= 0 || depositOutOfLimits || transactionFee === null) return
    setLoading(true)
    setPaymentData(null)
    setModalOpen(true)
    setModalStatus('loading')

    try {
      const response = await createPayment({
        value: amount,
        description: description || undefined,
        coverFee: coverFee || undefined
      })

      setPaymentData(response.data)
      setModalStatus('success')
    } catch (error) {
      setModalStatus('error')
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao criar pagamento')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPix = async () => {
    if (paymentData?.copyPaste) {
      try {
        await navigator.clipboard.writeText(paymentData.copyPaste)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {
        setErrorMessage('Não foi possível copiar automaticamente. Selecione o código PIX e copie manualmente.')
      }
    }
  }

  const handleDownloadQrCode = async () => {
    const qr = paymentData?.qrcodeUrl
    if (!qr) {
      setErrorMessage('O provedor não retornou a imagem do QR Code para esta cobrança. Use o código PIX Copia e Cola enquanto isso.')
      return
    }
    try {
      const response = await fetch(qr)
      if (!response.ok) throw new Error('Não foi possível baixar a imagem')
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = `pix-qrcode-${paymentData?.id || 'pagamento'}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch {
      // Data URLs funcionam sem fetch; para URLs externas, abrir a imagem é um fallback seguro.
      if (qr.startsWith('data:image/')) {
        const link = document.createElement('a')
        link.href = qr
        link.download = `pix-qrcode-${paymentData?.id || 'pagamento'}.png`
        link.click()
      } else {
        window.open(qr, '_blank', 'noopener,noreferrer')
        setErrorMessage('O navegador abriu a imagem do QR Code. Use o menu do navegador para salvar.')
      }
    }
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

  const parseAmount = (value: string): number => {
    if (!value) return 0
    const cleaned = value.replace(/\./g, '').replace(',', '.')
    const num = parseFloat(cleaned)
    return isNaN(num) ? 0 : num
  }

  const depositAmountCents = Math.round(parseAmount(amount) * 100)
  const transactionFee = getCommercialFeeCents('receipt', depositAmountCents)
  const depositOutOfLimits = depositAmountCents > 0 && (depositAmountCents < limits.minDeposit || (limits.maxDeposit > 0 && depositAmountCents > limits.maxDeposit))

  // Polling para verificar status do pagamento
  useEffect(() => {
    if (!paymentData || paymentData.status === 'COMPLETED' || paymentData.status === 'PAID') {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
      return
    }

    // Verificar status a cada 2 segundos para resposta mais rápida
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const response = await listPayments({ limit: 10 })
        const payment = response.data.payments.find(p => p.id === paymentData.id)

        if (payment && (payment.status === 'COMPLETED' || payment.status === 'PAID')) {
          // Atualizar dados do pagamento
          setPaymentData(prev => prev ? {
            ...prev,
            status: 'COMPLETED'
          } : null)

          // Parar polling
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current)
            pollingIntervalRef.current = null
          }
        }
      } catch (error) {
        console.error('Erro ao verificar status do pagamento:', error)
      }
    }, 2000)

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [paymentData])

  return (
    <div className="flex h-screen bg-background">
      <TransactionModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        type="deposit"
        status={modalStatus}
        message={modalStatus === 'error' ? errorMessage : undefined}
        details={paymentData ? {
          amount: paymentData.value,
          fee: paymentData.fee,
          netAmount: paymentData.netValue,
          transactionId: paymentData.id
        } : undefined}
      />
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main data-dashboard data-screen="deposit" className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <DashboardHeader loading={pageLoading} />

            {pageLoading ? (
              <div className="space-y-5">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ) : paymentData ? (
              <div className="mx-auto max-w-3xl space-y-6">
                <div className="rounded-xl border border-border/70 bg-card p-5 sm:p-8">
                  <div className="space-y-5">
                    <div className="border-b border-border/70 pb-5">
                    <h2 className="text-xl font-semibold text-foreground">
                      {paymentData.status === 'COMPLETED' || paymentData.status === 'PAID'
                        ? 'Pagamento confirmado'
                        : 'Cobrança PIX pronta'}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {paymentData.status === 'COMPLETED' || paymentData.status === 'PAID'
                        ? 'O pagamento foi confirmado e o status da cobrança foi atualizado.'
                        : 'Compartilhe o QR Code ou o código PIX com quem vai pagar.'}
                    </p>
                    </div>

                    {paymentData.qrcodeUrl && (paymentData.status !== 'COMPLETED' && paymentData.status !== 'PAID') && (
                      <div className="flex flex-col items-center gap-3 rounded-xl border border-border/70 bg-background p-5 sm:p-7">
                        <div className="p-4 bg-white rounded-xl shadow-sm">
                          <Image
                            src={paymentData.qrcodeUrl}
                            alt="QR Code da cobrança PIX"
                            width={256}
                            height={256}
                            unoptimized
                            className="w-64 h-64 object-contain"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleDownloadQrCode}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/15 bg-foreground/5 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-foreground/10"
                        >
                          <FontAwesomeIcon icon={faArrowDown} className="h-4 w-4" />
                          Baixar QR Code
                        </button>
                      </div>
                    )}

                    {(paymentData.status === 'COMPLETED' || paymentData.status === 'PAID') && <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-400"><FontAwesomeIcon icon={faCheck} className="mr-2" />Pagamento recebido</p>}

                    {paymentData.copyPaste && (paymentData.status !== 'COMPLETED' && paymentData.status !== 'PAID') && (
                      <div className="space-y-2">
                        <label htmlFor="generated-pix-code" className="block text-sm font-medium text-foreground">
                          Código PIX (Copiar e Colar)
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="generated-pix-code"
                            type="text"
                            value={paymentData.copyPaste}
                            readOnly
                            className="flex-1 px-4 py-3 rounded-lg bg-foreground/5 border border-foreground/10 text-foreground text-sm font-mono"
                          />
                          <RippleButton
                            onClick={handleCopyPix}
                            aria-label={copied ? 'Código PIX copiado' : 'Copiar código PIX'}
                            className="min-h-11 rounded-lg bg-foreground px-4 py-3 text-background transition-colors hover:bg-foreground/85"
                          >
                            <FontAwesomeIcon icon={copied ? faCheck : faCopy} className="w-4 h-4" />
                          </RippleButton>
                        </div>
                        {copied && (
                          <p className="text-xs text-green-500">Código copiado!</p>
                        )}
                        {errorMessage && (
                          <p role="status" className="text-xs text-amber-500">{errorMessage}</p>
                        )}
                      </div>
                    )}

                    <div className="space-y-3 border-t border-border/70 pt-5 tabular-nums">
                      <h3 className="text-base font-semibold text-foreground">Detalhes da cobrança</h3>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Valor:</span>
                        <span className="text-sm font-bold text-foreground">
                          R$ {(paymentData.value / 100).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Taxa:</span>
                        <span className="text-sm text-foreground">
                          R$ {(paymentData.fee / 100).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Valor líquido:</span>
                        <span className="text-sm font-bold text-green-500">
                          R$ {(paymentData.netValue / 100).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Status:</span>
                        <div className="flex items-center gap-2">
                          {paymentData.status === 'COMPLETED' || paymentData.status === 'PAID' ? (
                            <>
                              <FontAwesomeIcon icon={faCheck} className="w-4 h-4 text-green-500" />
                              <span className="text-sm font-semibold text-green-500">
                                Pagamento confirmado!
                              </span>
                            </>
                          ) : (
                            <>
                              <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 text-yellow-500 animate-spin" />
                              <span className="text-sm font-semibold text-yellow-500">
                                Aguardando pagamento...
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <RippleButton
                      onClick={() => {
                        setPaymentData(null)
                        setAmount('')
                        setDescription('')
                        setCoverFee(false)
                      }}
                      className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold transition-colors hover:bg-foreground/5"
                    >
                      <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
                      <span>Criar novo pagamento</span>
                    </RippleButton>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)] lg:gap-8">
                <aside className="order-2 space-y-5 lg:sticky lg:top-6" aria-label="Resumo da cobrança">
                {balance !== null && (
                  <div className="rounded-xl border border-border/70 bg-card p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <FontAwesomeIcon icon={faWallet} className="w-4 h-4" />
                          <span className="text-sm font-medium">Saldo disponível</span>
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

                <div className="rounded-xl border border-border/70 bg-card p-5 sm:p-6">
                  <h2 className="text-base font-semibold text-foreground">Prévia da cobrança</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Valores estimados com a tarifa Pix válida para a faixa do valor informado.</p>
                  <dl className="mt-5 divide-y divide-border/70 text-sm">
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Valor informado</dt><dd className="font-medium tabular-nums">{formatBRL(Math.round(parseAmount(amount) * 100))}</dd></div>
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Taxa Pix ({getCommercialFeeLabel('receipt', depositAmountCents)})</dt><dd className="font-medium tabular-nums">{transactionFee === null ? 'A calcular' : formatBRL(transactionFee)}</dd></div>
                    <div className="flex justify-between gap-4 py-3 font-semibold"><dt>{coverFee ? 'Total do QR Code' : 'Valor líquido estimado'}</dt><dd className="tabular-nums">{transactionFee === null ? 'A calcular' : formatBRL(Math.max(0, depositAmountCents + (coverFee ? transactionFee : -transactionFee)))}</dd></div>
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-muted-foreground">O pagamento só aparecerá como confirmado após a compensação. O valor final é informado na cobrança criada.</p>
                </div>
                </aside>

                <div className="order-1 min-w-0 rounded-xl border border-border/70 bg-card p-5 sm:p-7">
                  <div className="mb-7 border-b border-border/70 pb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Criar cobrança PIX</h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">Defina quanto deseja receber. Confira a taxa antes de gerar o código para pagamento.</p>
                  </div>
                  <form onSubmit={handleDeposit} className="space-y-7">
                    <div className="rounded-lg border border-foreground/10 bg-foreground/[0.03] p-3"><p className="mb-2 text-xs text-muted-foreground">Confirmação de segurança</p><InlineTurnstile action="charge" /></div>
                    {/* Valor e descrição */}
                    <section className="space-y-5" aria-labelledby="deposit-value-title">
                      <div className="border-b border-border/70 pb-3"><h3 id="deposit-value-title" className="text-base font-semibold">Valor da cobrança</h3><p className="mt-1 text-sm text-muted-foreground">Escolha o valor e quem paga a taxa.</p></div>
                      <div className="space-y-2">
                        <label htmlFor="deposit-amount" className="text-sm font-medium text-foreground flex items-center gap-2">
                          <FontAwesomeIcon icon={faArrowDown} className="w-3.5 h-3.5 text-muted-foreground" />
                          Valor da cobrança
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                            R$
                          </span>
                          <input
                            id="deposit-amount"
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
                          Valor mínimo: {formatBRL(limits.minDeposit)} | Valor máximo: {limits.maxDeposit > 0 ? formatBRL(limits.maxDeposit) : 'sem limite'}
                        </p>
                        {depositOutOfLimits && <p role="alert" className="text-sm text-amber-400">O valor está fora dos limites permitidos para depósitos.</p>}
                        {depositAmountCents === 2000 && <p role="alert" className="text-sm text-amber-400">A taxa para R$ 20,00 ainda não foi definida.</p>}

                      </div>

                      <div className="rounded-lg border border-border/70 bg-background p-4">
                        <Checkbox
                          id="coverFee"
                          checked={coverFee}
                          onCheckedChange={(checked) => setCoverFee(checked === true)}
                          label="Cobrir taxa"
                          description="O valor digitado será o valor líquido recebido. A taxa será adicionada ao total do pagamento."
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="deposit-description" className="text-sm font-medium text-foreground flex items-center gap-2">
                          <FontAwesomeIcon icon={faAlignLeft} className="w-3.5 h-3.5 text-muted-foreground" />
                          Descrição <span className="text-muted-foreground font-normal text-xs">(opcional)</span>
                        </label>
                        <input
                          id="deposit-description"
                          type="text"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Ex: Pagamento de serviço"
                          className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
                        />
                      </div>
                    </section>

                    <button
                      type="submit"
                      disabled={loading || depositAmountCents <= 0 || depositOutOfLimits || transactionFee === null}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-5 py-3 font-semibold text-background transition-colors hover:bg-foreground/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                          <span>Criando pagamento...</span>
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faQrcode} />
                          <span>Gerar código PIX</span>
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
