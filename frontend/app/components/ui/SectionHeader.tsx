import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export interface SectionHeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  badge?: React.ReactNode
  align?: 'left' | 'center'
  className?: string
}

// ─── Component ───────────────────────────────────────────────
export function SectionHeader({
  title,
  subtitle,
  action,
  badge,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  const alignClass = align === 'center' ? 'items-center text-center' : 'items-start text-left'

  return (
    <div
      className={[
        'flex flex-col md:flex-row md:items-center md:justify-between gap-3',
        className,
      ].join(' ')}
    >
      <div className={`flex flex-col gap-1.5 ${alignClass}`}>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h2>
          {badge}
        </div>
        {subtitle && (
          <p className="text-sm text-sorina-muted leading-relaxed">{subtitle}</p>
        )}
      </div>

      {action && (
        <div className="shrink-0 flex items-center gap-2">{action}</div>
      )}
    </div>
  )
}
