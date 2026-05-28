import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export interface StatCardProps {
  label: string
  value: string | number
  icon?: React.ReactNode
  trend?: {
    value: number
    label?: string
  }
  accentColor?: 'accent' | 'light' | 'purple' | 'orange'
  className?: string
}

// ─── Accent Color Map ─────────────────────────────────────────
const accentMap = {
  accent: {
    icon: 'bg-sorina-accent/10 text-sorina-accent',
    value: 'text-sorina-accent',
    glow: 'shadow-glow-accent',
    trend: 'text-sorina-accent',
  },
  light: {
    icon: 'bg-sorina-accent-light/10 text-sorina-accent-light',
    value: 'text-sorina-accent-light',
    glow: 'shadow-glow-light',
    trend: 'text-sorina-accent-light',
  },
  purple: {
    icon: 'bg-purple-500/10 text-purple-400',
    value: 'text-purple-400',
    glow: '',
    trend: 'text-purple-400',
  },
  orange: {
    icon: 'bg-orange-500/10 text-orange-400',
    value: 'text-orange-400',
    glow: '',
    trend: 'text-orange-400',
  },
}

// ─── Component ───────────────────────────────────────────────
export function StatCard({
  label,
  value,
  icon,
  trend,
  accentColor = 'accent',
  className = '',
}: StatCardProps) {
  const colors = accentMap[accentColor]
  const trendPositive = trend ? trend.value >= 0 : true

  return (
    <div
      className={[
        'relative bg-sorina-card rounded-2xl p-5 border border-sorina-border',
        'overflow-hidden group',
        'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover',
        className,
      ].join(' ')}
    >
      {/* Background glow on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-sorina-accent/5 blur-xl" />
      </div>

      <div className="relative flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-sorina-muted uppercase tracking-widest mb-3">
            {label}
          </p>
          <p className={`text-3xl font-extrabold tracking-tight ${colors.value}`}>
            {value}
          </p>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${colors.trend}`}>
              <span>{trendPositive ? '↑' : '↓'}</span>
              <span>
                {Math.abs(trend.value)}% {trend.label ?? 'this month'}
              </span>
            </div>
          )}
        </div>

        {icon && (
          <div
            className={[
              'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
              colors.icon,
            ].join(' ')}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
