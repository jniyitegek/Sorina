import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  className?: string
  children: React.ReactNode
}

// ─── Variant & Size Maps ──────────────────────────────────────
const variantClasses: Record<ButtonVariant, string> = {
  primary: [
    'bg-gradient-to-r from-sorina-accent to-sorina-accent-light',
    'text-sorina-bg font-semibold',
    'shadow-glow-accent',
    'hover:opacity-90 hover:shadow-glow-light',
    'active:scale-95',
  ].join(' '),

  secondary: [
    'bg-sorina-card border border-sorina-border',
    'text-slate-900 font-medium',
    'hover:border-sorina-accent hover:text-sorina-accent',
    'active:scale-95',
  ].join(' '),

  outline: [
    'bg-transparent border border-sorina-accent',
    'text-sorina-accent font-medium',
    'hover:bg-sorina-accent hover:text-sorina-bg',
    'active:scale-95',
  ].join(' '),

  ghost: [
    'bg-transparent',
    'text-sorina-muted font-medium',
    'hover:text-slate-900 hover:bg-slate-100',
    'active:scale-95',
  ].join(' '),
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-7 text-base rounded-xl gap-2.5',
}

// ─── Component ───────────────────────────────────────────────
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  className = '',
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center',
        'transition-all duration-200 cursor-pointer',
        'select-none whitespace-nowrap',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sorina-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sorina-bg',
        variantClasses[variant],
        sizeClasses[size],
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
          {children}
          {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
        </>
      )}
    </button>
  )
}
