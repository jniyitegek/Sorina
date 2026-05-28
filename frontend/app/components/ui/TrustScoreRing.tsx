'use client'

import React, { useEffect, useRef } from 'react'

// ─── Types ────────────────────────────────────────────────────
export interface TrustScoreRingProps {
  score: number          // 0–100
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showLabel?: boolean
  label?: string
  className?: string
  animated?: boolean
}

// ─── Size Config ──────────────────────────────────────────────
const sizeConfig = {
  sm: { wrapper: 120, stroke: 8,  valueText: 'text-2xl', labelText: 'text-[10px]' },
  md: { wrapper: 160, stroke: 10, valueText: 'text-3xl', labelText: 'text-xs' },
  lg: { wrapper: 200, stroke: 12, valueText: 'text-4xl', labelText: 'text-sm' },
  xl: { wrapper: 240, stroke: 14, valueText: 'text-5xl', labelText: 'text-sm' },
}

// ─── Score Color ──────────────────────────────────────────────
function getScoreColor(score: number): { primary: string; secondary: string } {
  if (score >= 80) return { primary: '#574874', secondary: '#7E6B9E' }
  if (score >= 60) return { primary: '#7E6B9E', secondary: '#6366f1' }
  if (score >= 40) return { primary: '#f59e0b', secondary: '#f97316' }
  return { primary: '#ef4444', secondary: '#f97316' }
}

// ─── Component ───────────────────────────────────────────────
export function TrustScoreRing({
  score,
  size = 'lg',
  showLabel = true,
  label = 'Trust Score',
  className = '',
  animated = true,
}: TrustScoreRingProps) {
  const clampedScore = Math.min(100, Math.max(0, score))
  const config = sizeConfig[size]
  const { primary, secondary } = getScoreColor(clampedScore)

  const radius = (config.wrapper - config.stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clampedScore / 100) * circumference

  const circleRef = useRef<SVGCircleElement>(null)

  // Animate stroke on mount
  useEffect(() => {
    if (!animated || !circleRef.current) return
    const el = circleRef.current
    el.style.strokeDashoffset = String(circumference)
    // trigger reflow
    void el.getBoundingClientRect()
    el.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
    el.style.strokeDashoffset = String(offset)
  }, [animated, circumference, offset])

  const gradientId = `trust-gradient-${size}`
  const trackId = `trust-track-${size}`
  const center = config.wrapper / 2

  return (
    <div
      className={`relative inline-flex flex-col items-center ${className}`}
      style={{ width: config.wrapper, height: config.wrapper }}
    >
      <svg
        width={config.wrapper}
        height={config.wrapper}
        viewBox={`0 0 ${config.wrapper} ${config.wrapper}`}
        fill="none"
        role="img"
        aria-label={`${label}: ${clampedScore}%`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
          {/* Glow filter */}
          <filter id={`glow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track (background ring) */}
        <circle
          id={trackId}
          cx={center}
          cy={center}
          r={radius}
          stroke="#1E293B"
          strokeWidth={config.stroke}
          strokeLinecap="round"
        />

        {/* Subtle inner glow ring */}
        <circle
          cx={center}
          cy={center}
          r={radius - config.stroke}
          stroke={primary}
          strokeWidth={1}
          strokeOpacity={0.08}
        />

        {/* Progress arc */}
        <circle
          ref={circleRef}
          cx={center}
          cy={center}
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={config.stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animated ? circumference : offset}
          transform={`rotate(-90 ${center} ${center})`}
          filter={`url(#glow-${size})`}
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`${config.valueText} font-extrabold tracking-tight`}
          style={{ color: primary }}
        >
          {clampedScore}
        </span>
        {showLabel && (
          <span className={`${config.labelText} text-sorina-muted font-medium mt-0.5`}>
            {label}
          </span>
        )}
      </div>
    </div>
  )
}
