'use client'

import { useState, useEffect, useRef } from 'react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { DashboardHeader } from '@/components/dashboard-header'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCopy,
  faPlus,
  faCheck,
  faSpinner
} from '@fortawesome/free-solid-svg-icons'
import { RippleButton } from '@/components/ripple-button'
import {
  listApiKeys,
  getApiKeyPermissions,
  createApiKey,
  resetApiKey,
  resetSecondaryApiKey,
  updateApiKey,
  deleteApiKey,
  listAuthorizedIPs,
  addAuthorizedIP,
  removeAuthorizedIP,
  ApiKey,
  AuthorizedIP
} from '@/lib/apiKeys'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
})

export default function CredentialsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [permissions, setPermissions] = useState<Record<string, string>>({})
  const [authorizedIPs, setAuthorizedIPs] = useState<AuthorizedIP[]>([])
  const [ipLoadError, setIpLoadError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showResetDialog, setShowResetDialog] = useState<{ key: ApiKey; newKey?: string } | null>(null)
  const [showEditDialog, setShowEditDialog] = useState<ApiKey | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // Estados do formulário de criação
  const [newKeyName, setNewKeyName] = useState('')
  const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>([])
  const [newKeyWebhookUrl, setNewKeyWebhookUrl] = useState('')
  const [newKeyPlan, setNewKeyPlan] = useState<'WHITE' | 'BLACK'>('WHITE')
  const [creating, setCreating] = useState(false)

  // Estados do formulário de edição
  const [editKeyName, setEditKeyName] = useState('')
  const [editKeyPermissions, setEditKeyPermissions] = useState<string[]>([])
  const [editKeyWebhookUrl, setEditKeyWebhookUrl] = useState('')
  const [editKeyActive, setEditKeyActive] = useState(true)
  const [editKeyPlan, setEditKeyPlan] = useState<'WHITE' | 'BLACK'>('WHITE')
  const [updating, setUpdating] = useState(false)

  // Estados para IPs
  const [newIP, setNewIP] = useState('')
  const [addingIP, setAddingIP] = useState(false)

  const dataLoaded = useRef(false)

  useEffect(() => {
    if (!dataLoaded.current) {
      loadData()
      dataLoaded.current = true
    }
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setIpLoadError(false)
      const [keysRes, permsRes, ipsRes, mainKeyRes] = await Promise.all([
        listApiKeys(),
        getApiKeyPermissions(),
        listAuthorizedIPs().catch(() => {
          setIpLoadError(true)
          return { success: true, data: { authorizedIPs: [], total: 0, hasRestriction: false } }
        }),
        // Buscar a chave da API key principal para poder copiar
        import('@/lib/apiKeys').then(m => m.getMainApiKey()).catch(() => ({ success: true, data: { apiKey: '', webhookUrl: null } }))
      ])

      // Adicionar a chave à API key principal se não tiver
      const keys = keysRes.data.apiKeys.map(key => {
        if (key.type === 'main' && !key.key) {
          return { ...key, key: mainKeyRes.data.apiKey }
        }
        return key
      })

      setApiKeys(keys)
      setPermissions(permsRes.data.permissions)
      setAuthorizedIPs(ipsRes.data.authorizedIPs)
    } catch (error) {
      alert('Erro ao carregar credenciais')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (key: string, id: string) => {
    navigator.clipboard.writeText(key).then(() => {
      setCopiedKey(id)
      setTimeout(() => setCopiedKey(null), 2000)
    }).catch(() => alert('Não foi possível copiar a chave. Verifique a permissão da área de transferência.'))
  }

  const handleReset = async (key: ApiKey) => {
    if (!confirm(`Tem certeza que deseja resetar a chave "${key.name || 'API Key'}"? A chave anterior será invalidada.`)) {
      return
    }

    try {
      setLoading(true)
      let response
      if (key.type === 'main') {
        response = await resetApiKey()
      } else {
        // Resetar API key secundária pelo índice
        if (key.id === undefined) {
          alert('Não é possível resetar esta chave')
          return
        }
        response = await resetSecondaryApiKey(key.id)
      }
      setShowResetDialog({ key, newKey: response.data.apiKey })
      await loadData()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao resetar chave')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newKeyName.trim() || newKeyPermissions.length === 0) {
      alert('Preencha o nome e selecione pelo menos uma permissão')
      return
    }

    try {
      setCreating(true)
      const response = await createApiKey({
        name: newKeyName.trim(),
        permissions: newKeyPermissions,
        webhookUrl: newKeyWebhookUrl.trim() || undefined,
        plan: newKeyPlan
      })

      setShowResetDialog({
        key: {
          type: 'secondary',
          name: response.data.name,
          permissions: response.data.permissions,
          active: true,
          createdAt: new Date().toISOString()
        } as ApiKey,
        newKey: response.data.apiKey
      })

      setNewKeyName('')
      setNewKeyPermissions([])
      setNewKeyWebhookUrl('')
      setNewKeyPlan('WHITE')
      setShowCreateDialog(false)
      await loadData()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao criar chave')
    } finally {
      setCreating(false)
    }
  }

  const handleUpdate = async () => {
    if (!showEditDialog) return

    if (showEditDialog.type === 'main') {
      // Atualizar apenas webhook da principal
      try {
        setUpdating(true)
        const { updateMainApiKey } = await import('@/lib/apiKeys')
        await updateMainApiKey({
          webhookUrl: editKeyWebhookUrl.trim() || undefined
        })

        setShowEditDialog(null)
        await loadData()
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Erro ao atualizar chave')
      } finally {
        setUpdating(false)
      }
      return
    }

    if (showEditDialog.id === undefined) {
      alert('Não é possível atualizar esta chave')
      return
    }

    if (!editKeyName.trim() || editKeyPermissions.length === 0) {
      alert('Preencha o nome e selecione pelo menos uma permissão')
      return
    }

    try {
      setUpdating(true)
      await updateApiKey(showEditDialog.id, {
        name: editKeyName.trim(),
        permissions: editKeyPermissions,
        active: editKeyActive,
        webhookUrl: editKeyWebhookUrl.trim() || undefined,
        plan: editKeyPlan
      })

      setShowEditDialog(null)
      await loadData()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao atualizar chave')
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async (key: ApiKey) => {
    if (key.type === 'main') {
      if (!confirm('Tem certeza que deseja resetar esta API Key? Uma nova chave será gerada e a anterior será invalidada.')) {
        return
      }
      // Para a principal, apenas resetar (não deletar completamente)
      try {
        setLoading(true)
        await resetApiKey()
        await loadData()
        alert('API Key foi resetada. Uma nova chave foi gerada.')
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Erro ao resetar chave')
      } finally {
        setLoading(false)
      }
      return
    }

    if (key.id === undefined) {
      alert('Não é possível deletar esta chave')
      return
    }

    if (!confirm(`Tem certeza que deseja deletar a chave "${key.name}"?`)) {
      return
    }

    try {
      setLoading(true)
      await deleteApiKey(key.id)
      await loadData()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao deletar chave')
    } finally {
      setLoading(false)
    }
  }

  const togglePermission = (permission: string, isEdit: boolean = false) => {
    if (isEdit) {
      setEditKeyPermissions(prev =>
        prev.includes(permission)
          ? prev.filter(p => p !== permission)
          : [...prev, permission]
      )
    } else {
      setNewKeyPermissions(prev =>
        prev.includes(permission)
          ? prev.filter(p => p !== permission)
          : [...prev, permission]
      )
    }
  }

  const openEditDialog = async (key: ApiKey) => {
    if (key.type === 'main') {
      // Para a principal, buscar a chave atual e webhook
      try {
        const { getMainApiKey } = await import('@/lib/apiKeys')
        const mainKeyRes = await getMainApiKey()
        setEditKeyName('API Key')
        setEditKeyPermissions(['admin:all'])
        setEditKeyWebhookUrl(mainKeyRes.data.webhookUrl || '')
        setEditKeyActive(true)
        setShowEditDialog({ ...key, key: mainKeyRes.data.apiKey } as ApiKey)
      } catch (error) {
        alert('Erro ao carregar dados da API Key')
      }
    } else {
      setEditKeyName(key.name || '')
      setEditKeyPermissions(key.permissions || [])
      setEditKeyWebhookUrl(key.webhookUrl || '')
      setEditKeyActive(key.active !== false)
      setEditKeyPlan(((key as any).plan as 'WHITE' | 'BLACK') || 'WHITE')
      setShowEditDialog(key)
    }
  }

  const handleAddIP = async () => {
    if (!newIP.trim()) {
      alert('Digite um IP válido')
      return
    }

    try {
      setAddingIP(true)
      const response = await addAuthorizedIP(newIP.trim())
      setNewIP('')
      // Atualizar estado imediatamente sem esperar loadData
      if (response.data) {
        setAuthorizedIPs(prev => [...prev, {
          ip: response.data.ip,
          active: response.data.active,
          createdAt: response.data.createdAt
        }])
      }
      // Recarregar dados para garantir sincronização
      await loadData()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao adicionar IP')
    } finally {
      setAddingIP(false)
    }
  }

  const handleRemoveIP = async (ip: string) => {
    if (!confirm(`Tem certeza que deseja remover o IP "${ip}"?`)) {
      return
    }

    try {
      await removeAuthorizedIP(ip)
      // Atualizar estado imediatamente
      setAuthorizedIPs(prev => prev.filter(ipData => ipData.ip !== ip))
      // Recarregar dados para garantir sincronização
      await loadData()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao remover IP')
    }
  }

  const handleClearAllIPs = async () => {
    // Adicionar IP 0.0.0.0 que libera todos os IPs
    if (!confirm('Permitir requisições de qualquer IP? Isso remove a proteção por origem das suas chaves.')) return
    try {
      // Verificar se já existe
      const hasWildcard = authorizedIPs.some(ip => ip.ip === '0.0.0.0')
      if (!hasWildcard) {
        const response = await addAuthorizedIP('0.0.0.0')
        // Atualizar estado imediatamente
        if (response.data) {
          setAuthorizedIPs(prev => [...prev, {
            ip: response.data.ip,
            active: response.data.active,
            createdAt: response.data.createdAt
          }])
        }
        // Recarregar dados para garantir sincronização
        await loadData()
      } else {
        alert('O IP 0.0.0.0 já está na lista. Ele permite requisições de qualquer IP.')
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao adicionar IP')
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <SidebarDashboard open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardTopbar onOpenSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main data-dashboard data-screen="credentials" className="flex-1 overflow-auto">
          <div className="p-6 lg:p-8 w-full">
            <DashboardHeader loading={loading} />
            <span role="status" aria-live="polite" className="sr-only">{copiedKey ? 'Chave copiada' : ''}</span>

            <div className="mx-auto max-w-6xl space-y-8 pb-12">
              <section aria-labelledby="credentials-heading" className="border-b border-foreground/10 pb-7 pt-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-2xl">
                    <h2 id="credentials-heading" className="text-2xl font-semibold tracking-tight text-foreground">Acessos da integração</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Controle as chaves que conectam seus sistemas à NextSafe e os endereços autorizados a fazer requisições.</p>
                  </div>
                  <RippleButton onClick={() => setShowCreateDialog(true)} disabled={loading} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50">
                    <FontAwesomeIcon icon={faPlus} className="h-4 w-4" /> Criar chave
                  </RippleButton>
                </div>
              </section>

              <section aria-labelledby="keys-heading" className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 id="keys-heading" className="text-lg font-semibold text-foreground">Chaves de API</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Use uma chave diferente para cada integração. Edite permissões e revogue acessos aqui.</p>
                  </div>
                  {!loading && <span className="text-sm tabular-nums text-muted-foreground">{apiKeys.length} {apiKeys.length === 1 ? 'chave' : 'chaves'}</span>}
                </div>
                <div className="overflow-hidden rounded-xl border border-foreground/10 bg-foreground/[0.025]">
                  {loading ? (
                    <div className="space-y-5 p-5" aria-label="Carregando chaves">
                      {[0, 1].map(index => <Skeleton key={index} className="h-24 w-full rounded-lg" />)}
                    </div>
                  ) : apiKeys.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <p className="font-medium text-foreground">Nenhuma chave disponível</p>
                      <p className="mt-1 text-sm text-muted-foreground">Crie uma chave para conectar sua primeira integração.</p>
                    </div>
                  ) : apiKeys.map((key, index) => {
                    const keyId = key.type === 'main' ? 'main' : String(key.id)
                    return (
                      <article key={keyId} className={`px-4 py-5 sm:px-6 ${index > 0 ? 'border-t border-foreground/10' : ''}`}>
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0 flex-1 space-y-4">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                              <h3 className="min-w-0 break-words text-base font-semibold text-foreground">{key.name || (key.type === 'main' ? 'Chave principal' : `Chave #${key.id}`)}</h3>
                              <span className="rounded border border-foreground/15 px-2 py-0.5 text-xs text-muted-foreground">{key.type === 'main' ? 'Principal' : 'Secundária'}</span>
                              {key.type !== 'main' && (key as any).plan && <span className="rounded border border-foreground/15 px-2 py-0.5 text-xs text-muted-foreground">Rota {(key as any).plan}</span>}
                              <span className={`text-xs font-medium ${key.active === false ? 'text-red-500' : 'text-emerald-500'}`}>{key.active === false ? 'Inativa' : 'Ativa'}</span>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <p className="text-xs font-medium text-muted-foreground">Permissões</p>
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  {key.permissions.length ? key.permissions.map(perm => <span key={perm} className="rounded-md bg-foreground/[0.07] px-2 py-1 text-xs text-foreground">{permissions[perm] || perm}</span>) : <span className="text-sm text-muted-foreground">Nenhuma</span>}
                                </div>
                              </div>
                              <div className="space-y-2 text-xs text-muted-foreground">
                                <p>Criada em <time dateTime={key.createdAt}>{dateFormatter.format(new Date(key.createdAt))}</time></p>
                                <p>{key.lastUsedAt ? <>Último uso em <time dateTime={key.lastUsedAt}>{dateFormatter.format(new Date(key.lastUsedAt))}</time></> : 'Ainda não utilizada'}</p>
                                {key.webhookUrl && <p className="min-w-0 break-all">Webhook: {key.webhookUrl}</p>}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 lg:max-w-64 lg:justify-end" aria-label={`Ações da chave ${key.name || keyId}`}>
                            {key.key && <RippleButton onClick={() => handleCopy(key.key!, keyId)} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-foreground/15 px-3 text-xs font-medium text-foreground hover:bg-foreground/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Copiar ${key.name || 'chave'}`}><FontAwesomeIcon icon={copiedKey === keyId ? faCheck : faCopy} />{copiedKey === keyId ? 'Copiada' : 'Copiar'}</RippleButton>}
                            <RippleButton onClick={() => openEditDialog(key)} className="min-h-9 rounded-md border border-foreground/15 px-3 text-xs font-medium text-foreground hover:bg-foreground/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Editar ${key.name || 'chave'}`}>Editar</RippleButton>
                            <RippleButton onClick={() => handleReset(key)} className="min-h-9 rounded-md border border-foreground/15 px-3 text-xs font-medium text-foreground hover:bg-foreground/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Gerar nova versão de ${key.name || 'chave'}`}>Gerar nova</RippleButton>
                            {key.type !== 'main' && <RippleButton onClick={() => handleDelete(key)} className="min-h-9 rounded-md px-3 text-xs font-medium text-red-500 hover:bg-red-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500" aria-label={`Excluir ${key.name || 'chave'}`}>Excluir</RippleButton>}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">A geração de uma nova chave invalida a anterior. Atualize a integração que usa essa credencial após a troca.</p>
              </section>

              <section aria-labelledby="ips-heading" className="space-y-4 border-t border-foreground/10 pt-8">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-2xl">
                    <h2 id="ips-heading" className="text-lg font-semibold text-foreground">Origens autorizadas</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Defina os IPs dos servidores que podem usar suas chaves. O endereço 0.0.0.0 permite acesso de qualquer IP.</p>
                  </div>
                  {!loading && !ipLoadError && <span className={`text-xs font-medium ${authorizedIPs.some(item => item.ip === '0.0.0.0') ? 'text-amber-500' : 'text-muted-foreground'}`}>{authorizedIPs.some(item => item.ip === '0.0.0.0') ? 'Acesso por IP aberto' : `${authorizedIPs.length} ${authorizedIPs.length === 1 ? 'IP listado' : 'IPs listados'}`}</span>}
                </div>
                <div className="rounded-xl border border-foreground/10 bg-foreground/[0.025]">
                  <form className="flex flex-col gap-3 border-b border-foreground/10 p-4 sm:flex-row sm:items-end sm:p-6" onSubmit={event => { event.preventDefault(); handleAddIP() }}>
                    <div className="min-w-0 flex-1 space-y-2">
                      <Label htmlFor="authorized-ip">Endereço IP</Label>
                      <Input id="authorized-ip" name="authorized-ip" autoComplete="off" spellCheck={false} type="text" inputMode="decimal" value={newIP} onChange={event => setNewIP(event.target.value)} placeholder="Ex.: 192.0.2.10" disabled={loading || addingIP || ipLoadError} className="min-h-10" />
                    </div>
                    <RippleButton type="submit" disabled={loading || addingIP || ipLoadError || !newIP.trim()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">{addingIP ? 'Adicionando...' : 'Adicionar IP'}</RippleButton>
                  </form>
                  {loading ? <div className="p-5"><Skeleton className="h-16 w-full" /></div> : ipLoadError ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-8" role="status"><p className="text-sm text-foreground">Não foi possível carregar os IPs autorizados.</p><RippleButton onClick={loadData} className="min-h-9 rounded-md border border-foreground/15 px-3 text-sm text-foreground hover:bg-foreground/[0.07]">Tentar novamente</RippleButton></div>
                  ) : authorizedIPs.length === 0 ? (
                    <div className="px-5 py-8"><p className="font-medium text-foreground">Nenhum IP na lista</p><p className="mt-1 text-sm text-muted-foreground">Adicione o endereço do seu servidor para configurar a lista de origens autorizadas.</p></div>
                  ) : <ul className="divide-y divide-foreground/10">
                    {authorizedIPs.map(ipData => <li key={ipData.ip} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1"><code className="break-all text-sm text-foreground">{ipData.ip}</code><span className={`text-xs ${ipData.active ? 'text-emerald-500' : 'text-muted-foreground'}`}>{ipData.ip === '0.0.0.0' ? 'Qualquer origem' : ipData.active ? 'Ativo' : 'Inativo'}</span></div>
                      <RippleButton onClick={() => handleRemoveIP(ipData.ip)} className="min-h-9 rounded-md px-3 text-xs font-medium text-red-500 hover:bg-red-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500" aria-label={`Remover IP ${ipData.ip}`}>Remover</RippleButton>
                    </li>)}
                  </ul>}
                </div>
                {!loading && !ipLoadError && !authorizedIPs.some(item => item.ip === '0.0.0.0') && <div className="flex flex-col gap-3 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between"><p className="max-w-2xl text-sm leading-relaxed text-foreground">Precisa aceitar requisições de qualquer IP? Isso reduz a proteção por origem.</p><RippleButton onClick={handleClearAllIPs} className="min-h-9 shrink-0 rounded-md border border-amber-500/30 px-3 text-sm font-medium text-foreground hover:bg-amber-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500">Permitir qualquer IP</RippleButton></div>}
              </section>
            </div>

          </div>
        </main>
      </div>

      {/* Dialog de criação */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-foreground/15 bg-background p-5 sm:p-7">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Criar chave de API</DialogTitle>
            <DialogDescription>
              Identifique a integração, escolha a rota e conceda apenas as permissões necessárias.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="keyName">Nome da integração</Label>
              <Input
                id="keyName"
                name="keyName"
                autoComplete="off"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="Ex.: checkout do site"
                className="min-h-10"
              />
              <p className="text-xs text-muted-foreground">Um nome reconhecível facilita encontrar e revogar o acesso depois.</p>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-foreground">Rota da integração</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['WHITE', 'BLACK'] as const).map((plan) => (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => setNewKeyPlan(plan)}
                    aria-pressed={newKeyPlan === plan}
                    className={`min-h-12 rounded-lg border px-3 py-2 text-left text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${newKeyPlan === plan ? 'border-primary bg-primary/10 text-foreground' : 'border-foreground/15 text-muted-foreground hover:border-foreground/30'}`}
                  >
                    Rota {plan}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-foreground">Permissões</legend>
              <p className="text-xs text-muted-foreground">Selecione pelo menos uma permissão para esta chave.</p>
              <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-foreground/10 p-2">
                {Object.entries(permissions).filter(([perm]) => perm !== 'admin:all').map(([perm, desc]) => (
                  <div key={perm} className="flex items-start gap-3 rounded-md px-2 py-2 hover:bg-foreground/[0.05]">
                    <Checkbox
                      id={`perm-${perm}`}
                      checked={newKeyPermissions.includes(perm)}
                      onCheckedChange={() => togglePermission(perm)}
                    />
                    <label
                      htmlFor={`perm-${perm}`}
                      className="min-w-0 flex-1 cursor-pointer text-sm text-foreground"
                    >
                      <span className="block break-all font-medium">{perm}</span>
                      <span className="block text-xs text-muted-foreground">{desc}</span>
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="webhookUrl">URL do webhook <span className="font-normal text-muted-foreground">(opcional)</span></Label>
              <Input
                id="webhookUrl"
                name="webhookUrl"
                autoComplete="url"
                spellCheck={false}
                type="url"
                value={newKeyWebhookUrl}
                onChange={(e) => setNewKeyWebhookUrl(e.target.value)}
                placeholder="https://seusite.com/webhook"
                className="min-h-10"
              />
              <p className="text-xs text-muted-foreground">Destino das notificações de eventos desta chave.</p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-foreground/10 pt-5 sm:flex-row sm:justify-end">
              <RippleButton
                onClick={() => setShowCreateDialog(false)}
                className="min-h-10 rounded-lg border border-foreground/15 px-4 py-2 text-sm font-medium text-foreground hover:bg-foreground/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Cancelar
              </RippleButton>
              <RippleButton
                onClick={handleCreate}
                disabled={creating || !newKeyName.trim() || newKeyPermissions.length === 0}
                className="min-h-10 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
              >
                {creating ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                    Criando...
                  </>
                ) : (
                  'Criar chave'
                )}
              </RippleButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog de reset */}
      {showResetDialog && (
        <Dialog open={!!showResetDialog} onOpenChange={() => setShowResetDialog(null)}>
          <DialogContent className="w-[calc(100vw-2rem)] max-w-lg rounded-xl border border-foreground/15 bg-background p-5 sm:p-7">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Chave pronta para copiar</DialogTitle>
              <DialogDescription>
                {showResetDialog.newKey
                  ? 'Copie a nova chave e atualize sua integração. A chave anterior não funciona mais.'
                  : 'Gerando a nova chave...'}
              </DialogDescription>
            </DialogHeader>

            {showResetDialog.newKey && (
              <div className="mt-5 space-y-5">
                <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.06] p-4">
                  <p className="text-sm font-medium text-foreground">Guarde em um local seguro</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">A chave não é exibida em texto nesta tela. Use o botão para copiá-la diretamente para a área de transferência.</p>
                  <div className="mt-4">
                    <RippleButton
                      onClick={() => handleCopy(showResetDialog.newKey!, 'reset')}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <FontAwesomeIcon icon={copiedKey === 'reset' ? faCheck : faCopy} />
                      {copiedKey === 'reset' ? 'Chave copiada' : 'Copiar nova chave'}
                    </RippleButton>
                  </div>
                </div>

                <RippleButton
                  onClick={() => setShowResetDialog(null)}
                  className="min-h-10 w-full rounded-lg border border-foreground/15 px-4 py-2 text-sm font-medium text-foreground hover:bg-foreground/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  Concluir
                </RippleButton>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog de edição */}
      {showEditDialog && (
        <Dialog open={!!showEditDialog} onOpenChange={() => setShowEditDialog(null)}>
          <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-foreground/15 bg-background p-5 sm:p-7">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">{showEditDialog.type === 'main' ? 'Configurar chave principal' : 'Editar chave de API'}</DialogTitle>
              <DialogDescription>
                {showEditDialog.type === 'main' ? 'A chave principal tem acesso total. Aqui você pode alterar o destino do webhook.' : 'Revise o nome, as permissões, a rota e o estado desta integração.'}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-5 space-y-6">
              {showEditDialog.type === 'main' ? (
                // Para API Key principal, mostrar apenas webhook
                <div className="space-y-2">
                  <Label htmlFor="editWebhookUrl">URL do webhook <span className="font-normal text-muted-foreground">(opcional)</span></Label>
                  <Input
                    id="editWebhookUrl"
                    name="editWebhookUrl"
                    autoComplete="url"
                    spellCheck={false}
                    type="url"
                    value={editKeyWebhookUrl}
                    onChange={(e) => setEditKeyWebhookUrl(e.target.value)}
                    placeholder="https://seusite.com/webhook"
                    className="min-h-10"
                  />
                  <p className="text-xs text-muted-foreground">Permissão da chave principal: acesso total (admin:all).</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="editKeyName">Nome da integração</Label>
                    <Input
                      id="editKeyName"
                      name="editKeyName"
                      autoComplete="off"
                      value={editKeyName}
                      onChange={(e) => setEditKeyName(e.target.value)}
                      className="min-h-10"
                    />
                  </div>

                  <fieldset className="space-y-2">
                    <legend className="text-sm font-medium text-foreground">Permissões</legend>
                    <p className="text-xs text-muted-foreground">Mantenha somente os acessos que esta integração usa.</p>
                    <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-foreground/10 p-2">
                      {Object.entries(permissions).filter(([perm]) => perm !== 'admin:all').map(([perm, desc]) => (
                        <div key={perm} className="flex items-start gap-3 rounded-md px-2 py-2 hover:bg-foreground/[0.05]">
                          <Checkbox
                            id={`edit-perm-${perm}`}
                            checked={editKeyPermissions.includes(perm)}
                            onCheckedChange={() => togglePermission(perm, true)}
                          />
                          <label
                            htmlFor={`edit-perm-${perm}`}
                            className="min-w-0 flex-1 cursor-pointer text-sm text-foreground"
                          >
                            <span className="block break-all font-medium">{perm}</span>
                            <span className="block text-xs text-muted-foreground">{desc}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </fieldset>

                  <div className="space-y-2">
                    <Label htmlFor="editWebhookUrl">URL do webhook <span className="font-normal text-muted-foreground">(opcional)</span></Label>
                    <Input
                      id="editWebhookUrl"
                      name="editWebhookUrl"
                      autoComplete="url"
                      spellCheck={false}
                      type="url"
                      value={editKeyWebhookUrl}
                      onChange={(e) => setEditKeyWebhookUrl(e.target.value)}
                      placeholder="https://seusite.com/webhook"
                      className="min-h-10"
                    />
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-foreground/10 p-3">
                    <Checkbox
                      id="editActive"
                      checked={editKeyActive}
                      onCheckedChange={(checked) => setEditKeyActive(checked === true)}
                    />
                    <label htmlFor="editActive" className="text-sm text-foreground cursor-pointer">
                      Chave ativa
                    </label>
                  </div>

                  <fieldset className="space-y-2">
                    <legend className="text-sm font-medium text-foreground">Rota da integração</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(['WHITE', 'BLACK'] as const).map((plan) => (
                        <button
                          key={plan}
                          type="button"
                          onClick={() => setEditKeyPlan(plan)}
                          aria-pressed={editKeyPlan === plan}
                          className={`min-h-12 rounded-lg border px-3 py-2 text-left text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${editKeyPlan === plan ? 'border-primary bg-primary/10 text-foreground' : 'border-foreground/15 text-muted-foreground hover:border-foreground/30'}`}
                        >
                          Rota {plan}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-foreground/10 pt-5 sm:flex-row sm:justify-end">
                <RippleButton
                  onClick={() => setShowEditDialog(null)}
                  className="min-h-10 rounded-lg border border-foreground/15 px-4 py-2 text-sm font-medium text-foreground hover:bg-foreground/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  Cancelar
                </RippleButton>
                <RippleButton
                  onClick={handleUpdate}
                  disabled={updating || (showEditDialog.type !== 'main' && (!editKeyName.trim() || editKeyPermissions.length === 0))}
                  className="min-h-10 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
                >
                  {updating ? (
                    <>
                      <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                      Atualizando...
                    </>
                  ) : (
                    'Salvar alterações'
                  )}
                </RippleButton>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
