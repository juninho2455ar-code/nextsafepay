'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Bot, Check, Copy, KeyRound, Link2, Plus, ShieldCheck, Unplug, ArrowUpRight, RefreshCw } from 'lucide-react'
import { SidebarDashboard } from '@/components/sidebar-dashboard'
import { DashboardTopbar } from '@/components/dashboard-topbar'
import { AiPermissions } from '@/components/ai-access'
import { apiGet, apiPost } from '@/lib/api'
import { AiOverview, AiAction, date, money, scopeLabels, statusLabels } from '@/lib/ai'
import './ai.css'

export default function AiPage() {
  const [sidebar, setSidebar] = useState(false)
  const [data, setData] = useState<AiOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState('connections')
  const [form, setForm] = useState(false)
  const [name, setName] = useState('')
  const [scopes, setScopes] = useState(['balance:read'])
  const [days, setDays] = useState(7)
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [revoke, setRevoke] = useState('')
  const [selected, setSelected] = useState('')
  const [pin, setPin] = useState('')
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState('')
  const load = useCallback(async () => {
    try { setData(await apiGet<AiOverview>('/v1/ai')); setError(''); setLastUpdated(new Date()) }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível carregar. Tente novamente.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load(); const id = new URLSearchParams(window.location.search).get('approval'); if (id) { setSelected(id); setTab('approvals') } }, [load])
  async function run(work: () => Promise<void>) { setBusy(true); setError(''); setNotice(''); try { await work() } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível concluir.') } finally { setBusy(false) } }
  async function copy(value: string, label: string) { try { await navigator.clipboard.writeText(value); setCopied(label); setTimeout(() => setCopied(''), 2500) } catch { setError('Não foi possível copiar. Selecione o texto e copie manualmente.') } }
  async function decide(action: AiAction, approve: boolean) {
    await run(async () => {
      const result = await apiPost<AiAction>(`/v1/ai/actions/${action.actionId}/${approve ? 'approve' : 'reject'}`, approve ? { withdrawalPin: pin, ...(code ? { verificationCode: code } : {}) } : {})
      setPin(''); setCode(''); setSelected(''); await load()
      setNotice(approve ? `${statusLabels[result.status]}. ${result.result?.body.error || result.result?.body.message || 'Acompanhe a liquidação no extrato.'}` : 'Solicitação recusada.')
    })
  }
  const pending = data?.actions.filter(a => a.kind === 'withdraw' && a.status === 'pending') || []
  const active = data?.grants.filter(g => !g.revokedAt && new Date(g.expiresAt) > new Date()) || []
  return <div className="flex h-screen bg-[#0d0d0d]">
    <SidebarDashboard open={sidebar} onOpenChange={setSidebar}/>
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden"><DashboardTopbar onOpenSidebar={() => setSidebar(true)}/>
      <main className="ai-page flex-1 overflow-auto"><div className="ai-wrap">
        <div className="ai-heading"><div><span className="ai-eyebrow">INTEGRAÇÕES · CONTROLE DA CONTA</span><h1>Sua conta, conectada à IA.</h1><p>Consulte seu saldo, gere cobranças e prepare saques nos seus assistentes. Você escolhe o acesso e confirma cada saída.</p></div><button className="ai-btn ai-btn-primary" disabled={!data || busy} onClick={() => { setForm(!form); setToken('') }}><Plus size={17}/>Conectar assistente</button></div>
        {error && <div className="ai-alert" role="alert">{error} <button className="ai-btn" onClick={() => void load()}>Tentar novamente</button></div>}
        {notice && <div className="ai-alert ai-notice" role="status">{notice}</div>}
        <span className="sr-only" role="status">{copied ? `${copied} copiado` : ''}</span>
        {loading ? <div className="ai-loading" role="status">Carregando suas conexões…</div> : data && <>
          <div className="ai-endpoint"><div><strong>Endereço da conexão MCP</strong><code>{data.endpoint}</code><small>Adicione este endereço no aplicativo de IA e autorize o acesso.</small></div><button className="ai-btn" onClick={() => void copy(data.endpoint, 'Endereço')}>{copied === 'Endereço' ? <Check size={16}/> : <Copy size={16}/>}<span>Copiar</span></button></div>
          {form && <section className="ai-panel ai-form" aria-labelledby="connect-title"><h2 id="connect-title">Conectar um assistente</h2><ol className="ai-instructions"><li>Abra as integrações do seu aplicativo de IA e adicione o endereço MCP acima.</li><li>Entre na NextSafePay e revise as permissões na página de autorização.</li><li>Volte ao aplicativo. Sua conexão aparecerá aqui.</li></ol><details><summary>Meu aplicativo pede um token de acesso</summary>
            {token ? <div><p>Guarde este token no campo de autenticação do aplicativo. Ele é exibido apenas agora. Não envie no chat.</p><code className="ai-secret">{token}</code><div className="ai-actions"><button className="ai-btn" onClick={() => void copy(token, 'Token')}><Copy size={16}/>{copied === 'Token' ? 'Copiado' : 'Copiar token'}</button><button className="ai-btn ai-btn-primary" onClick={() => { setToken(''); setForm(false) }}>Já salvei</button></div></div> : <form onSubmit={e => { e.preventDefault(); void run(async () => { const r = await apiPost<{ token: string }>('/v1/ai/tokens', { name, scopes: scopes.join(' '), days }); setToken(r.token); await load() }) }}>
              <label className="ai-field"><span>Nome da conexão</span><input required maxLength={80} placeholder="Ex.: Meu assistente pessoal" value={name} onChange={e => setName(e.target.value)}/></label>
              <AiPermissions selected={scopes} onChange={setScopes}/>
              <label className="ai-field"><span>Validade do acesso</span><select value={days} onChange={e => setDays(Number(e.target.value))}><option value={1}>1 dia</option><option value={7}>7 dias</option><option value={30}>30 dias</option></select></label>
              <button className="ai-btn ai-btn-primary" disabled={busy || !scopes.length || !name.trim()}><KeyRound size={16}/>{busy ? 'Criando…' : 'Criar token de acesso'}</button>
            </form>}
          </details><button className="ai-btn ai-revoke" onClick={() => { setForm(false); setToken('') }}>Fechar</button></section>}
          <dl className="ai-metrics" aria-label="Resumo das integrações"><div><dt>Conexões ativas</dt><dd>{active.length}</dd></div><div><dt>Aprovações pendentes</dt><dd>{pending.length}</dd></div><div><dt>Solicitações registradas</dt><dd>{data.actions.length}</dd></div></dl>
          <div className="ai-tabs" role="group" aria-label="Integrações com IA">{[['connections', `Conexões (${active.length})`], ['approvals', `Aprovações (${pending.length})`], ['activity', 'Atividade']].map(([id, label]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}<button className="ai-refresh" aria-label="Atualizar conexões" disabled={busy} onClick={() => void run(load)}><RefreshCw size={16} className={busy ? 'animate-spin' : ''}/><span>{busy ? 'Atualizando…' : 'Atualizar'}</span></button></div>{lastUpdated && <p className="ai-update-time" role="status">Atualizado às {lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>}
          <div className="ai-grid"><section id="ai-content" aria-label="Conteúdo da seção selecionada">
            {tab === 'connections' && (data.grants.length ? data.grants.map(g => {
              const live = !g.revokedAt && new Date(g.expiresAt) > new Date()
              return <article className="ai-row" key={g._id}><div><strong>{g.name}</strong> <span className={`ai-badge ${live ? '' : 'ai-badge-muted'}`}>{g.revokedAt ? 'Revogada' : live ? 'Ativa' : 'Expirada'}</span><p>Expira em {date(g.expiresAt)}{g.lastUsedAt ? ` · Último uso ${date(g.lastUsedAt)}` : ' · Ainda sem uso'}</p><ul className="ai-scope-list">{g.scopes.map(s => <li key={s}>{scopeLabels[s]}</li>)}</ul>
                {revoke === g._id && <div className="ai-revoke"><p>O aplicativo perderá o acesso. Solicitações ainda não aprovadas serão canceladas; operações já enviadas continuarão.</p><div className="ai-actions"><button className="ai-btn ai-btn-danger" disabled={busy} onClick={() => void run(async () => { await apiPost(`/v1/ai/grants/${g._id}/revoke`); setRevoke(''); await load(); setNotice('Acesso revogado.') })}>Revogar acesso</button><button className="ai-btn" onClick={() => setRevoke('')}>Manter conexão</button></div></div>}</div>{live && revoke !== g._id && <button className="ai-btn" onClick={() => setRevoke(g._id)}><Unplug size={16}/>Revogar</button>}</article>
            }) : <div className="ai-empty"><Link2 size={36}/><h2>Seu próximo assistente começa aqui</h2><p>Conecte um aplicativo compatível com MCP. Sua senha e seu PIN ficam com você.</p><button className="ai-btn ai-btn-primary" onClick={() => setForm(true)}>Conectar meu primeiro assistente</button></div>)}
            {tab === 'approvals' && (pending.length ? pending.map(a => <article className={`ai-panel ${selected === a.actionId ? 'ai-highlight' : ''}`} key={a.actionId}><span className="ai-badge">Aguardando você</span><h2 style={{ marginTop: 14 }}>Saque solicitado por {a.name}</h2><p>{a.payload.description}</p><dl className="ai-details"><dt>Destino Pix · {a.payload.pixKeyType}</dt><dd>{a.payload.pixKey}</dd><dt>Origem do saldo</dt><dd>{a.payload.provider === 'misticpay' ? 'MisticPay' : a.payload.provider === 'nakenpay' ? 'NakenPay' : 'Carteira'}</dd><dt>Tarifa inclusa</dt><dd>{money(a.payload.feeCents)}</dd><dt>Valor enviado ao destino</dt><dd>{money(a.payload.netCents)}</dd><dt className="ai-total">Total debitado</dt><dd className="ai-total">{money(a.payload.amountCents)}</dd></dl><small>Expira em {date(a.expiresAt)}. Confira a chave completa antes de confirmar.</small>
              {selected === a.actionId ? <form onSubmit={e => { e.preventDefault(); void decide(a, true) }}>
                <label className="ai-field"><span>Seu PIN de saque</span><input type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" required maxLength={6} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))}/></label>
                {data.transferSecurityEnabled && <><button type="button" className="ai-btn" disabled={busy} onClick={() => void run(async () => { await apiPost('/v1/user/security/request-transfer-code', { amount: a.payload.amountCents / 100, pixKey: a.payload.pixKey, pixKeyType: a.payload.pixKeyType }); setNotice('Código enviado ao e-mail da sua conta.') })}>Enviar código por e-mail</button><label className="ai-field"><span>Código de confirmação</span><input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))}/></label></>}
                <div className="ai-actions"><button className="ai-btn ai-btn-primary" disabled={busy || pin.length !== 6 || (data.transferSecurityEnabled && code.length !== 6)}>{busy ? 'Processando…' : `Confirmar saque de ${money(a.payload.amountCents)}`}</button><button type="button" className="ai-btn" disabled={busy} onClick={() => { setSelected(''); setPin(''); setCode('') }}>Voltar</button></div>
              </form> : <div className="ai-actions"><button className="ai-btn ai-btn-primary" disabled={busy} onClick={() => { setSelected(a.actionId); setPin(''); setCode('') }}>Revisar e confirmar</button><button className="ai-btn ai-btn-danger" disabled={busy} onClick={() => void decide(a, false)}>Recusar</button></div>}
            </article>) : <div className="ai-empty"><ShieldCheck size={36}/><h2>Nenhum saque aguardando você</h2><p>Quando a IA solicitar uma saída, o valor, a tarifa e o destino aparecerão aqui para sua confirmação.</p><Link href="/dashboard/summary">Consultar meu extrato <ArrowUpRight size={14} className="inline"/></Link></div>)}
            {tab === 'activity' && <><h2>Solicitações recentes</h2>{!data.actions.length && <p>Nenhuma solicitação feita por IA ainda.</p>}{data.actions.map(a => <article className="ai-row" key={a.actionId}><div><strong>{a.kind === 'pix' ? 'Cobrança Pix' : 'Saque Pix'} · {money(a.payload.amountCents)}</strong><p>{a.name} · {date(a.createdAt)}</p><p>{statusLabels[a.status] || a.status}</p>{a.result?.body.error && <p className="ai-result">{a.result.body.error}</p>}<small>ID: {a.actionId}</small></div></article>)}<h2 style={{ marginTop: 32 }}>Registro de acesso</h2>{!data.events.length && <p>O uso das ferramentas aparecerá aqui.</p>}{data.events.map(e => <div className="ai-event" key={e._id}><div><strong>{e.name}</strong><p>{({ get_balance: 'Consulta de saldo', list_transactions: 'Consulta de transações', create_pix: 'Criação de Pix', request_withdrawal: 'Solicitação de saque', 'connection.created': 'Conexão criada', 'connection.authorized': 'Acesso autorizado', 'connection.revoked': 'Acesso revogado', 'withdrawal.approved': 'Saque aprovado' } as Record<string, string>)[e.operation] || e.operation} · {({ started: 'Iniciado', completed: 'Concluído', failed: 'Falhou' } as Record<string, string>)[e.outcome] || statusLabels[e.outcome] || e.outcome}</p></div><small>{date(e.createdAt)}</small></div>)}</>}
          </section><aside className="ai-aside"><ShieldCheck size={25} color="#c3c3c3"/><h3>O controle continua seu</h3><p>Conectar uma IA não libera saques automáticos. Toda saída precisa da sua confirmação e do seu PIN.</p><h3>Somente o necessário</h3><p>Comece com consulta de saldo. Autorize outras operações apenas quando precisar.</p><h3>Experimente pedir</h3><p>“Qual é meu saldo disponível?”<br/>“Crie um Pix de R$ 50 para receber.”</p><Link href="/docs/integracoes/ia">Guia de conexão <ArrowUpRight size={14} className="inline"/></Link></aside></div>
        </>}
      </div></main>
    </div>
  </div>
}
