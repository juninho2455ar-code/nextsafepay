'use client'
import { scopeLabels, scopeDescriptions } from '@/lib/ai'
import SpringCheck from '@/components/react-bits/SpringCheck'
export function AiPermissions({ selected, onChange, available = Object.keys(scopeLabels) }: { selected: string[]; onChange: (v: string[]) => void; available?: string[] }) {
  return <fieldset className="ai-permissions"><legend>Permissões do aplicativo</legend>{available.map(scope => <div className="ai-permission-bit" key={scope}>
    <SpringCheck label={scopeLabels[scope] || scope} checked={selected.includes(scope)} onChange={(checked: boolean) => onChange(checked ? [...selected, scope] : selected.filter(s => s !== scope))} color="#f5f5f5" fillColor="#f5f5f5" checkColor="#0b0b0f" boxSize={24} boxRadius={7} fontSize={15} bounce={0.2} strike="none" doneOpacity={1}/>
    <small>{scopeDescriptions[scope]}</small>
  </div>)}</fieldset>
}
