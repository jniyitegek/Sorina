'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { useTranslation } from '@/app/context/LanguageContext'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

// ─── Types ────────────────────────────────────────────────────
interface SidebarLink {
  label: string
  href: string
  icon: React.ReactNode
  active?: boolean
  badge?: string | number
}

interface SidebarProps {
  className?: string
}

// ─── Icons ───────────────────────────────────────────────────
function Icon({ d, className = '' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`w-5 h-5 ${className}`}>
      <path d={d} />
    </svg>
  )
}

// ─── Nav items ───────────────────────────────────────────────
const mainLinks: SidebarLink[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
    active: true,
  },
  {
    label: 'My Jobs',
    href: '/jobs',
    icon: <Icon d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />,
  },
  {
    label: 'Messages',
    href: '/messages',
    icon: <Icon d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  },
  {
    label: 'Earnings',
    href: '/earnings',
    icon: <Icon d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
  },
  {
    label: 'Reviews',
    href: '/reviews',
    icon: <Icon d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  },
]

const accountLinks: SidebarLink[] = [
  {
    label: 'My Profile',
    href: '/profile',
    icon: <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />,
  },
  {
    label: 'Verification',
    href: '/verify',
    icon: <Icon d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />,
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />,
  },
]

// ─── Link Item ───────────────────────────────────────────────
function SidebarLinkItem({ link }: { link: SidebarLink }) {
  const { t } = useTranslation()

  const getTranslatedLabel = (label: string) => {
    switch (label) {
      case 'Dashboard': return t('nav_dashboard')
      case 'My Jobs': return t('nav_browse_jobs')
      case 'Messages': return t('nav_messages')
      case 'Earnings': return t('nav_earnings')
      case 'Reviews': return t('nav_reviews')
      case 'My Profile': return t('nav_profile')
      case 'Verification': return t('nav_verification')
      case 'Settings': return t('nav_settings')
      default: return label
    }
  }

  return (
    <Link
      href={link.href}
      className={[
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
        'transition-all duration-200 group relative',
        link.active
          ? 'bg-sorina-accent/10 text-sorina-accent'
          : 'text-sorina-muted hover:text-slate-900 hover:bg-slate-100',
      ].join(' ')}
    >
      {/* Active indicator */}
      {link.active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-sorina-accent rounded-r-full" />
      )}

      <span
        className={[
          'transition-colors duration-200',
          link.active ? 'text-sorina-accent' : 'text-sorina-muted group-hover:text-slate-900',
        ].join(' ')}
      >
        {link.icon}
      </span>

      <span className="flex-1">{getTranslatedLabel(link.label)}</span>

      {link.badge !== undefined && (
        <span className="min-w-[20px] h-5 px-1.5 text-[10px] font-bold bg-sorina-accent text-sorina-bg rounded-full flex items-center justify-center">
          {link.badge}
        </span>
      )}
    </Link>
  )
}

// ─── Component ───────────────────────────────────────────────
export function Sidebar({ className = '' }: SidebarProps) {
  const { data: session } = useSession()
  const { t } = useTranslation()
  const isClient = (session?.user as any)?.role === 'client'
  const myId = (session?.user as any)?.id
  const token = (session as any)?.backendToken

  const [jobsCount, setJobsCount] = useState<number | undefined>(undefined)
  const [messagesCount, setMessagesCount] = useState<number | undefined>(undefined)

  useEffect(() => {
    if (!token) return

    // Fetch Jobs Count
    const jobsUrl = isClient ? `/jobs?clientId=${myId}` : '/jobs'
    fetch(`${API_URL}${jobsUrl}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setJobsCount(data.length)
        }
      })
      .catch(() => {})

    // Fetch Messages Count
    fetch(`${API_URL}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setMessagesCount(data.length)
        }
      })
      .catch(() => {})
  }, [token, isClient, myId])

  const filteredMain = (isClient
    ? mainLinks.filter(l => l.label !== 'Earnings' && l.label !== 'Reviews')
    : mainLinks
  ).map(link => {
    if (link.label === 'My Jobs') {
      return { ...link, badge: jobsCount }
    }
    if (link.label === 'Messages') {
      return { ...link, badge: messagesCount }
    }
    return link
  })

  const filteredAccount = accountLinks

  return (
    <aside
      className={[
        'hidden lg:flex flex-col w-60 shrink-0',
        'bg-sorina-card border-r border-sorina-border',
        'py-6 px-3 gap-1 h-[calc(100vh-80px)] sticky top-20',
        className,
      ].join(' ')}
    >
      {/* Main nav */}
      <div className="flex flex-col gap-0.5">
        <p className="text-[10px] font-bold text-sorina-muted/60 uppercase tracking-widest px-3 mb-2">
          {t('nav_main')}
        </p>
        {filteredMain.map((link) => (
          <SidebarLinkItem key={link.label} link={link} />
        ))}
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-sorina-border" />

      {/* Account nav */}
      <div className="flex flex-col gap-0.5">
        <p className="text-[10px] font-bold text-sorina-muted/60 uppercase tracking-widest px-3 mb-2">
          {t('nav_account')}
        </p>
        {filteredAccount.map((link) => (
          <SidebarLinkItem key={link.label} link={link} />
        ))}
      </div>

      {/* Bottom spacing & Logout */}
      <div className="mt-auto pt-4 border-t border-sorina-border">
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:text-red-650 hover:bg-red-50/50 transition-all duration-200"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          <span>{t('nav_logout')}</span>
        </button>
      </div>
    </aside>
  )
}
