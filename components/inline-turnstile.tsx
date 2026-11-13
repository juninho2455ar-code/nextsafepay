'use client'
import { useEffect, useRef } from 'react'
import { mountInlineTurnstile } from '@/lib/turnstile'
export function InlineTurnstile({ action }: { action: string }) { const ref=useRef<HTMLDivElement>(null); useEffect(()=>{let cleanup=()=>{}; if(ref.current) mountInlineTurnstile(action,ref.current).then(fn=>{cleanup=fn}).catch(()=>{}); return ()=>cleanup()},[action]); return <div ref={ref} aria-label="Verificação de segurança" className="min-h-[65px]"/> }
