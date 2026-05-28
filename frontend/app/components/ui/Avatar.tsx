import React from 'react'

// ─── Types ────────────────────────────────────────────────────
export interface AvatarProps {
  name: string
  src?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  verified?: boolean
  className?: string
  online?: boolean
}

// ─── Size Config ──────────────────────────────────────────────
const sizeConfig = {
  xs: { wrapper: 'w-7 h-7',  text: 'text-[10px]', badge: 'w-3 h-3 -bottom-0.5 -right-0.5 border' },
  sm: { wrapper: 'w-9 h-9',  text: 'text-xs',     badge: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5 border' },
  md: { wrapper: 'w-11 h-11',text: 'text-sm',     badge: 'w-4 h-4 -bottom-0.5 -right-0.5 border-2' },
  lg: { wrapper: 'w-14 h-14',text: 'text-base',   badge: 'w-5 h-5 bottom-0 -right-0.5 border-2' },
  xl: { wrapper: 'w-20 h-20',text: 'text-xl',     badge: 'w-6 h-6 bottom-0.5 right-0.5 border-2' },
}

// ─── Helpers ─────────────────────────────────────────────────
function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function getAvatarColor(name: string): string {
  return 'from-sorina-accent-light to-sorina-accent'
}

// ─── Component ───────────────────────────────────────────────
export function Avatar({
  name,
  src,
  size = 'md',
  verified = false,
  online = false,
  className = '',
}: AvatarProps) {
  const config = sizeConfig[size]
  const initials = getInitials(name)
  const gradient = getAvatarColor(name)

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={[
          config.wrapper,
          'rounded-full overflow-hidden ring-2',
          verified ? 'ring-sorina-accent/60' : 'ring-sorina-border',
        ].join(' ')}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}
          >
            <span className={`${config.text} font-bold text-sorina-bg select-none`}>
              {initials}
            </span>
          </div>
        )}
      </div>

      {/* Verified badge */}
      {verified && (
        <span
          className={[
            'absolute flex items-center justify-center',
            'bg-sorina-accent rounded-full border-sorina-bg',
            config.badge,
          ].join(' ')}
          aria-label="Verified"
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            className="w-[65%] h-[65%]"
          >
            <path
              d="M2.5 6L5 8.5L9.5 3.5"
              stroke="#0A0F1E"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}

      {/* Online indicator */}
      {online && !verified && (
        <span
          className={[
            'absolute bottom-0 right-0 bg-sorina-accent-light rounded-full border-2 border-sorina-bg',
            size === 'xs' || size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5',
          ].join(' ')}
        />
      )}
    </div>
  )
}
