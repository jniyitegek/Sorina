import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export type CardVariant = 'default' | 'bordered' | 'dark'

export interface CardProps {
  variant?: CardVariant
  className?: string
  children?: React.ReactNode
  onClick?: () => void
  hoverable?: boolean
}

export interface CardHeaderProps {
  className?: string
  children: React.ReactNode
}

export interface CardBodyProps {
  className?: string
  children: React.ReactNode
}

export interface CardFooterProps {
  className?: string
  children: React.ReactNode
}

// ─── Variant Map ──────────────────────────────────────────────
const variantClasses: Record<CardVariant, string> = {
  default: 'bg-sorina-card shadow-card',
  bordered: 'bg-sorina-card border border-sorina-border shadow-card',
  dark:    'bg-sorina-bg border border-sorina-border shadow-card',
}

// ─── Sub-components ───────────────────────────────────────────
export function CardHeader({ className = '', children }: CardHeaderProps) {
  return (
    <div className={`px-5 pt-5 pb-0 ${className}`}>
      {children}
    </div>
  )
}

export function CardBody({ className = '', children }: CardBodyProps) {
  return (
    <div className={`px-5 py-5 ${className}`}>
      {children}
    </div>
  )
}

export function CardFooter({ className = '', children }: CardFooterProps) {
  return (
    <div className={`px-5 pb-5 pt-0 border-t border-sorina-border ${className}`}>
      {children}
    </div>
  )
}

// ─── Main Card ────────────────────────────────────────────────
export function Card({
  variant = 'default',
  className = '',
  children,
  onClick,
  hoverable = false,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={[
        'rounded-2xl overflow-hidden',
        variantClasses[variant],
        hoverable
          ? 'transition-all duration-300 hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer hover:border-sorina-border'
          : '',
        onClick ? 'cursor-pointer' : '',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  )
}
