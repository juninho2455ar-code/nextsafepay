'use client'
import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { AuthShell, SocialSoon } from '@/components/auth-shell'
import { AuthOTP } from '@/components/auth-otp'
import { InlineTurnstile } from '@/components/inline-turnstile'
import { requestLoginCode, verifyCode, isAuthenticated, requestForgotPasswordCode, resetPassword } from '@/lib/auth'
import { validatePassword } from '@/lib/passwordValidator'

function destination() { const next = new URLSearchParams(window.location.search).get('next') || '/dashboard'; return /^\/dashboard(?:[/?]|$)/.test(next) && !next.includes('\\') ? next : '/dashboard' }

export default function LoginPage() {
  const [step,setStep] = useState<'login'|'code'|'forgot'|'reset'>('login')
  const [email,setEmail] = useState(''), [password,setPassword] = useState(''), [code,setCode] = useState(''), [newPassword,setNewPassword] = useState('')
  const [trustDevice,setTrustDevice] = useState(true), [loading,setLoading] = useState(false), [error,setError] = useState(''), [notice,setNotice] = useState('')
  useEffect(()=>{ const message=sessionStorage.getItem('password_change_notice'); if(message){setNotice(message);sessionStorage.removeItem('password_change_notice')} if(isAuthenticated()) window.location.href=destination() },[])
  function finish(response: { token?: string; user?: unknown }) { if(!response.token)return; localStorage.setItem('token',response.token); if(response.user)sessionStorage.setItem('temp_user',JSON.stringify(response.user)); window.dispatchEvent(new Event('storage')); window.dispatchEvent(new CustomEvent('auth-change',{detail:response})); window.location.href=destination() }
  async function submit(e:FormEvent) {e.preventDefault();setLoading(true);setError('');try { if(step==='login'){const result=await requestLoginCode({email,password});if(result.trustedDevice&&result.token) finish(result);else {setCode('');setStep('code')}} else if(step==='code'){if(code.length!==6)throw Error('Digite os seis números do código.');const result=await verifyCode({email,code,trustDevice});if(result.success)finish(result)} else if(step==='forgot'){await requestForgotPasswordCode(email);setCode('');setStep('reset')}else{if(code.length!==6)throw Error('Digite os seis números do código.');const validation=validatePassword(newPassword);if(!validation.valid)throw Error(validation.errors.join(', '));await resetPassword(email,code,newPassword);setNotice('Senha alterada. Entre com sua nova senha.');setStep('login');setPassword('');setCode('')}}catch(err){setError(err instanceof Error?err.message:'Não foi possível continuar. Tente novamente.')}finally{setLoading(false)}}
  return <AuthShell mode="login"><div className="ns-auth-step-label">ACESSO À SUA CONTA</div><h2>{step==='login'?'Bem-vindo de volta':step==='code'?'Confirme seu acesso':step==='forgot'?'Recupere sua senha':'Crie uma nova senha'}</h2><p className="ns-auth-subtitle">{step==='login'?'Entre para acompanhar seus pagamentos e cuidar do seu negócio.':step==='code'?`Enviamos um código de seis dígitos para ${email}.`:step==='forgot'?'Informe seu e-mail para receber o código de recuperação.':`Digite o código enviado para ${email} e escolha sua nova senha.`}</p>
  {error&&<div className="ns-auth-message" role="alert">{error}</div>}{notice&&<div className="ns-auth-message success" role="status">{notice}</div>}
  {step==='login'&&<><SocialSoon/><div className="ns-auth-divider">ou continue com e-mail</div></>}
  <form onSubmit={submit}>
    {(step==='login'||step==='forgot')&&<div className="ns-auth-field"><label htmlFor="login-email">E-mail</label><input id="login-email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email" required disabled={loading}/></div>}
    {step==='login'&&<><div className="ns-auth-field"><div className="ns-auth-row"><label htmlFor="login-password">Senha</label><button type="button" className="ns-auth-link" onClick={()=>{setStep('forgot');setError('')}}>Esqueceu a senha?</button></div><input id="login-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Digite sua senha" autoComplete="current-password" required disabled={loading}/></div><div className="ns-auth-captcha"><InlineTurnstile action="login"/></div></>}
    {(step==='code'||step==='reset')&&<div className="ns-auth-field"><label htmlFor="login-code">Código de verificação</label><AuthOTP value={code} onChange={setCode} disabled={loading}/><p className="ns-auth-hint">O código expira em dez minutos.</p></div>}
    {step==='code'&&<label className="ns-auth-check"><input type="checkbox" checked={trustDevice} onChange={e=>setTrustDevice(e.target.checked)}/> Confiar neste dispositivo</label>}
    {step==='reset'&&<div className="ns-auth-field"><label htmlFor="new-password">Nova senha</label><input id="new-password" type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} autoComplete="new-password" required minLength={8}/></div>}
    <button className="ns-auth-submit" disabled={loading||(step==='code'||step==='reset')&&code.length!==6}>{loading?'Aguarde...':step==='login'?'Entrar':step==='code'?'Verificar código':step==='forgot'?'Enviar código':'Salvar nova senha'}</button>
  </form>
  {step==='login'?<p className="ns-auth-switch">Ainda não tem conta? <Link className="ns-auth-link" href="/signup">Criar conta</Link></p>:<button type="button" className="ns-auth-backstep" onClick={()=>{setStep('login');setError('')}}>Voltar ao login</button>}
  </AuthShell>
}
