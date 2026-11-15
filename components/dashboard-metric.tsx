'use client'
import type { LucideIcon } from 'lucide-react'
import CountUp from '@/components/react-bits/CountUp/CountUp'

export function DashboardMetric({ label, value, detail, icon: Icon, tone }: {
  label: string
  value: string
  detail?: string
  icon?: LucideIcon
  tone?: 'amber' | 'green'
}) {
  const match = /^(R\$\s*)?([\d.,]+)(%)?$/.exec(value.trim())
  const numeric = match ? Number(match[2].replace(/\./g, '').replace(',', '.')) : NaN
  return <div className="dash-panel dash-metric">
    <dt>{label}</dt>
    <dd><span className="dash-metric-static">{value}</span>{Number.isFinite(numeric) && <span className="dash-metric-count"><CountUp from={0} to={numeric} mode="count" easing="easeOut" format="standard" separator="." prefix={match?.[1] || ''} suffix={match?.[3] || ''} decimals={match?.[2].includes(',') ? match[2].split(',')[1].length : 0} duration={1} trigger="view" replayOnHover style={{fontSize:'inherit',fontWeight:700}}/></span>}{detail && <small>{detail}</small>}</dd>
    {Icon && <span className="dash-metric-icon" data-tone={tone} aria-hidden="true"><Icon size={15} /></span>}
  </div>
}
