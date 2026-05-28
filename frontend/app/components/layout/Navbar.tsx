'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Avatar, Button } from '@/app/components/ui'
import { useSession, signOut } from 'next-auth/react'
import { useTranslation } from '@/app/context/LanguageContext'

// ─── Types ────────────────────────────────────────────────────
interface NavItem {
  label: string
  href: string
  active?: boolean
}

interface NavbarProps {
  user: {
    name: string
    role: string
    avatarSrc?: string
    verified?: boolean
    sorinaId?: string
  }
  notificationCount?: number
  className?: string
}

// ─── Nav Links ────────────────────────────────────────────────
const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', active: true },
  { label: 'Jobs', href: '/jobs' },
  { label: 'Messages', href: '/messages' },
  { label: 'Earnings', href: '/earnings' },
]

// ─── Component ───────────────────────────────────────────────
export function Navbar({ user, notificationCount = 0, className = '' }: NavbarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const { language, setLanguage, t } = useTranslation()
  const displayAvatar = user.avatarSrc || session?.user?.image || undefined

  const isClient = (session?.user as any)?.role === 'client' || user.role === 'Employer' || user.role === 'client'
  
  const getNavLabel = (label: string) => {
    if (label === 'Dashboard') return t('nav_dashboard')
    if (label === 'Jobs') return t('nav_browse_jobs')
    if (label === 'Messages') return t('nav_messages')
    if (label === 'Earnings') return t('nav_earnings')
    return label
  }

  const filteredNavItems = isClient
    ? navItems.filter(item => item.label !== 'Earnings')
    : navItems

  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [pendingVerifications, setPendingVerifications] = useState<any[]>([])
  
  const popoverRef = useRef<HTMLDivElement>(null)
  const profileDropdownRef = useRef<HTMLDivElement>(null)

  // Fetch pending verifications directly inside Navbar if worker is logged in
  useEffect(() => {
    if (!session?.user) return
    const token = (session as any).backendToken
    if (!token) return

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/verifications`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setPendingVerifications(data.filter((v: any) => v.status === 'pending'))
        }
      })
      .catch(() => {})
  }, [session, showNotifications])

  // Close notifications and profile dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowNotifications(false)
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setShowProfileDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleNotificationItemClick = (v: any) => {
    setShowNotifications(false)
    // Dispatch global CustomEvent to trigger payout drawer in parent dashboard
    window.dispatchEvent(new CustomEvent('open-payment-drawer', { detail: v }))
  }

  return (
    <header
      className={[
        'sticky top-0 z-50 h-20',
        'bg-sorina-bg/80 backdrop-blur-xl',
        'border-b border-sorina-border',
        className,
      ].join(' ')}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0 group" aria-label="SORINA Home">
          <div
            className="w-60 h-20 bg-sorina-accent group-hover:scale-105 transition-transform duration-300"
            style={{
              WebkitMaskImage: 'url(/logo/SORINA_logo.png)',
              WebkitMaskSize: '120%',
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskPosition: 'left center',
              maskImage: 'url(/logo/SORINA_logo.png)',
              maskSize: '80%',
              maskRepeat: 'no-repeat',
              maskPosition: 'left center',
            }}
          />
        </Link>

        {/* Nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-1">
          {filteredNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={[
                'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                item.active
                  ? 'text-sorina-accent bg-sorina-accent/10'
                  : 'text-sorina-muted hover:text-slate-900 hover:bg-slate-100',
              ].join(' ')}
            >
              {getNavLabel(item.label)}
            </Link>
          ))}
        </nav>

        {/* Right: actions + avatar */}
        <div className="flex items-center gap-3 relative">
          
          {/* Language Selector Button */}
          <button
            onClick={() => setLanguage(language === 'rw' ? 'en' : 'rw')}
            className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-xs font-black uppercase text-sorina-accent bg-slate-50 hover:bg-slate-100 transition-colors shadow-sm shrink-0 tracking-wider font-sans"
            title={language === 'rw' ? 'Switch to English' : 'Hindura mu Kinyarwanda'}
          >
            {language === 'rw' ? 'RW 🇷🇼' : 'EN 🇬🇧'}
          </button>
          
          {/* Notifications Trigger & Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              id="navbar-notifications-btn"
              aria-label="Notifications"
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${showNotifications ? 'bg-sorina-accent/10 text-sorina-accent' : 'text-sorina-muted hover:text-slate-900 hover:bg-slate-100'}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {notificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sorina-accent rounded-full ring-2 ring-sorina-bg animate-pulse" />
              )}
            </button>

            {/* Premium Notifications Popover (with Highlighting for Pending Commissions) */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white border border-slate-100 rounded-2xl shadow-2xl overflow-hidden z-[100] animate-unwrap origin-top-right">
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 text-sm">Notifications</span>
                  {notificationCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                      {notificationCount} Urgent
                    </span>
                  )}
                </div>

                <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100">
                  {pendingVerifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 font-medium text-sm">
                      No new notifications.
                    </div>
                  ) : (
                    pendingVerifications.map((v) => (
                      <div 
                        key={v._id} 
                        className="p-4 hover:bg-slate-50/50 transition-colors bg-amber-500/[0.03] border-l-4 border-amber-500 animate-pulse duration-1000"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-600">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <p className="text-xs text-slate-800 font-bold leading-normal">
                              Work experience for <span className="text-slate-900 font-extrabold">&ldquo;{v.workProvided}&rdquo;</span> is pending unpaid commission of <span className="text-sorina-accent font-black">{(v.sorinaCommission || 0).toLocaleString()} RWF</span>.
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <span className="text-[9px] text-slate-400 font-bold uppercase">Settle to build CV</span>
                              <button 
                                onClick={() => handleNotificationItemClick(v)}
                                className="px-3 py-1 bg-sorina-accent text-white font-extrabold text-[10px] rounded-lg hover:bg-sorina-accent/90 transition-all shadow-sm"
                              >
                                Settle Commission
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Find Work CTA (Workers only) */}
          {!isClient && (
            <Button variant="primary" size="sm" className="hidden md:inline-flex uppercase font-black tracking-wider text-xs" onClick={() => router.push('/jobs')}>
              {t('nav_find_work')}
            </Button>
          )}

          {/* Profile Trigger & Dropdown */}
          <div className="relative" ref={profileDropdownRef}>
            <div 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-2.5 cursor-pointer group hover:opacity-90 transition-opacity"
            >
              <Avatar
                name={user.name}
                src={displayAvatar}
                size="sm"
                verified={user.verified}
              />
              <div className="hidden md:block leading-none">
                <p className="text-sm font-semibold text-slate-900 leading-tight">{user.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-[11px] text-sorina-muted capitalize">{user.role}</p>
                  {user.sorinaId && (
                    <span className="text-[9px] font-black text-sorina-accent uppercase tracking-wider bg-sorina-accent/10 px-1.5 py-0.5 rounded-full select-all">
                      #{user.sorinaId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Dropdown menu */}
            {showProfileDropdown && (
              <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-100 rounded-2xl shadow-2xl overflow-hidden z-[100] animate-unwrap origin-top-right py-2">
                <div className="px-4 py-2 border-b border-slate-50">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{t('nav_profile')}</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5">{user.name}</p>
                  {user.sorinaId && (
                    <p className="text-[10px] text-sorina-accent font-black tracking-widest mt-0.5">#{user.sorinaId}</p>
                  )}
                </div>

                <div className="flex flex-col py-1">
                  <Link 
                    href="/profile" 
                    onClick={() => setShowProfileDropdown(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2.5"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>{t('nav_profile')}</span>
                  </Link>

                  <Link 
                    href="/verify" 
                    onClick={() => setShowProfileDropdown(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2.5"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <path d="M22 4L12 14.01l-3-3" />
                    </svg>
                    <span>{t('nav_verification')}</span>
                  </Link>

                  <Link 
                    href="/settings" 
                    onClick={() => setShowProfileDropdown(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2.5"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                    <span>{t('nav_settings')}</span>
                  </Link>
                </div>

                <div className="border-t border-slate-50 my-1" />

                <div className="px-1 py-0.5">
                  <button 
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="w-full px-3 py-2 text-sm font-bold text-red-500 hover:bg-red-50 hover:text-red-650 transition-colors flex items-center gap-2.5 rounded-lg text-left"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                    </svg>
                    <span>{t('nav_logout')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  )
}
