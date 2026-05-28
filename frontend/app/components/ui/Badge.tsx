import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export type BadgeVariant = 'verified' | 'pending' | 'rejected' | 'active' | 'info' | 'untrusted'

export interface BadgeProps {
  variant?: BadgeVariant
  className?: string
  children: React.ReactNode
  dot?: boolean
  size?: 'sm' | 'md'
}

// ─── Variant Map ──────────────────────────────────────────────
const variantConfig: Record<BadgeVariant, { classes: string; dot: string }> = {
  verified: {
    classes: 'bg-sorina-accent/15 text-sorina-accent border border-sorina-accent/30',
    dot:     'bg-sorina-accent',
  },
  pending: {
    classes: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30',
    dot:     'bg-yellow-400',
  },
  rejected: {
    classes: 'bg-red-500/15 text-red-400 border border-red-500/30',
    dot:     'bg-red-400',
  },
  active: {
    classes: 'bg-sorina-accent-light/15 text-sorina-accent-light border border-sorina-accent-light/30',
    dot:     'bg-sorina-accent-light',
  },
  info: {
    classes: 'bg-slate-100 text-sorina-muted border border-slate-200',
    dot:     'bg-sorina-muted',
  },
  untrusted: {
    classes: 'bg-red-600/15 text-red-600 border border-red-600/30',
    dot:     'bg-red-600',
  },
}

const sizeClasses = {
  sm: 'text-[10px] px-2 py-0.5 rounded-md gap-1',
  md: 'text-xs px-2.5 py-1 rounded-lg gap-1.5',
}

// ─── Component ───────────────────────────────────────────────
export function Badge({
  variant = 'verified',
  className = '',
  children,
  dot = false,
  size = 'md',
}: BadgeProps) {
  const config = variantConfig[variant]

  return (
    <span
      className={[
        'inline-flex items-center font-medium',
        config.classes,
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      {dot && (
        <span
          className={[
            'rounded-full shrink-0',
            size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2',
            config.dot,
          ].join(' ')}
        />
      )}
      {children}
    </span>
  )
}
