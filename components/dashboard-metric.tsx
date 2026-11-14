import type { LucideIcon } from 'lucide-react'

export function DashboardMetric({ label, value, detail, icon: Icon, tone }: {
  label: string
  value: string
  detail?: string
  icon?: LucideIcon
  tone?: 'amber' | 'green'
}) {
  return <div className="dash-panel dash-metric">
    <dt>{label}</dt>
    <dd>{value}{detail && <small>{detail}</small>}</dd>
    {Icon && <span className="dash-metric-icon" data-tone={tone} aria-hidden="true"><Icon size={15} /></span>}
  </div>
}
