import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export interface TypographyProps {
  className?: string
  children: React.ReactNode
  as?: React.ElementType
}

// ─── H1 ───────────────────────────────────────────────────────
export function H1({ className = '', children, as: Tag = 'h1' }: TypographyProps) {
  return (
    <Tag
      className={`text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight ${className}`}
    >
      {children}
    </Tag>
  )
}

// ─── H2 ───────────────────────────────────────────────────────
export function H2({ className = '', children, as: Tag = 'h2' }: TypographyProps) {
  return (
    <Tag
      className={`text-2xl md:text-3xl font-bold text-slate-900 leading-snug tracking-tight ${className}`}
    >
      {children}
    </Tag>
  )
}

// ─── H3 ───────────────────────────────────────────────────────
export function H3({ className = '', children, as: Tag = 'h3' }: TypographyProps) {
  return (
    <Tag
      className={`text-xl font-semibold text-slate-900 leading-snug ${className}`}
    >
      {children}
    </Tag>
  )
}

// ─── Body ─────────────────────────────────────────────────────
export function Body({ className = '', children, as: Tag = 'p' }: TypographyProps) {
  return (
    <Tag className={`text-sm text-sorina-muted leading-relaxed ${className}`}>
      {children}
    </Tag>
  )
}

// ─── Caption ──────────────────────────────────────────────────
export function Caption({ className = '', children, as: Tag = 'span' }: TypographyProps) {
  return (
    <Tag className={`text-xs text-sorina-muted leading-normal ${className}`}>
      {children}
    </Tag>
  )
}

// ─── Label ────────────────────────────────────────────────────
export function Label({ className = '', children, as: Tag = 'label' }: TypographyProps) {
  return (
    <Tag className={`text-xs font-semibold text-sorina-muted uppercase tracking-widest ${className}`}>
      {children}
    </Tag>
  )
}
