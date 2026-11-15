'use client'
import { useRouter } from 'next/navigation'
import type { ComponentType } from 'react'
import BranchedMenu from '@/components/react-bits/BranchedMenu'
const Menu = BranchedMenu as ComponentType<any>
const items=[
 {label:'Começar',children:[{value:'/docs/introducao/visao-geral',label:'Visão geral'},{value:'/docs/introducao/autenticacao',label:'Autenticação'},{value:'/docs/introducao/webhooks',label:'Webhooks'}]},
 {label:'Pix',children:[{value:'/docs/pagamentos/criar',label:'Criar cobrança'},{value:'/docs/pagamentos/consultar',label:'Consultar pagamento'},{value:'/docs/saques/pix',label:'Saque Pix'}]},
 {label:'Integração',children:[{value:'/docs/integracoes/ia',label:'Conectar via MCP'},{value:'/docs/introducao/rate-limits',label:'Limites da API'}]}
]
export function DocsBranchedMenu(){const router=useRouter();return <div className="nsp-branched-menu"><h3 className="text-sm font-semibold mb-4">Caminhos rápidos</h3><Menu items={items} defaultOpen={[0,1]} defaultActive="/docs/introducao/visao-geral" onSelect={(value:string)=>router.push(value)} color="#f5f5f5" accentColor="#55bdb5" lineColor="#3f3f46" width={260} rowHeight={36} indent={40} trunk={14} radius={10} lineWidth={1.5} fontSize={14} drawDuration={400} foldDuration={300}/></div>}
