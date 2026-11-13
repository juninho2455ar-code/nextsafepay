'use client'
import { scopeLabels, scopeDescriptions } from '@/lib/ai'
export function AiPermissions({ selected, onChange, available = Object.keys(scopeLabels) }: { selected: string[]; onChange: (v: string[]) => void; available?: string[] }) {
  return <fieldset className="ai-permissions"><legend>Permissões do aplicativo</legend>{available.map(scope => <label key={scope}>
    <input type="checkbox" checked={selected.includes(scope)} onChange={e => onChange(e.target.checked ? [...selected, scope] : selected.filter(s => s !== scope))}/>
    <span><strong>{scopeLabels[scope] || scope}</strong><small>{scopeDescriptions[scope]}</small></span>
  </label>)}</fieldset>
}
