'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { TrustScoreRing } from './TrustScoreRing'
import { Badge } from './Badge'
import { Button } from './Button'
import { useTranslation } from '@/app/context/LanguageContext'

interface WorkerDrawerProps {
  isOpen: boolean
  onClose: () => void
  workerId: string | null
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

export function WorkerDrawer({ isOpen, onClose, workerId }: WorkerDrawerProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const { t, language } = useTranslation()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [isCallDrawerOpen, setIsCallDrawerOpen] = useState(false)

  useEffect(() => {
    if (isOpen && workerId) {
      setLoading(true)
      fetch(`${API_URL}/workers/${workerId}/cv`)
        .then(res => res.json())
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false))
    } else {
      setData(null)
    }
  }, [isOpen, workerId])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" 
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md md:max-w-xl h-full bg-white shadow-2xl overflow-y-auto animate-unwrap flex flex-col">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors z-10"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data && !data.error ? (
          <div className="flex-1 flex flex-col pb-12">
            {/* Header Banner */}
            <div className="h-40 bg-gradient-to-r from-sorina-accent-light to-sorina-accent relative shrink-0">
              <div className="absolute -bottom-12 left-8 w-24 h-24 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden flex items-center justify-center text-3xl font-bold text-sorina-accent">
                {data.user?.avatar ? (
                  <img src={data.user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  data.user?.name?.charAt(0) ?? 'W'
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="px-8 mt-16">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-2xl font-extrabold text-slate-900">{data.user?.name}</h2>
                    {data.user?.sorinaId && (
                      <span className="text-[10px] font-black tracking-widest text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                        #{data.user.sorinaId}
                      </span>
                    )}
                  </div>
                  <p className="text-sorina-accent font-semibold">{data.profile?.specialization || t('cv_verified_pro')}</p>
                  <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    {data.profile?.location || 'Rwanda'}
                  </p>
                </div>
                <div className="text-center">
                  <TrustScoreRing score={data.profile?.trustScore || 0} size="md" />
                  <p className="text-xs font-bold text-slate-500 mt-2">{t('dash_trust_score')}</p>
                </div>
              </div>

              {/* Contact Information (Required Phone & Optional Email) */}
              <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">{t('profile_contact')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-semibold text-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="text-sorina-accent shrink-0 w-8 h-8 rounded-full bg-sorina-accent/10 flex items-center justify-center">
                      <PhoneIcon />
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">{t('profile_phone')}</p>
                      <p className="text-slate-900 mt-1 font-extrabold">{data.user?.phone || t('profile_not_added_opt')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sorina-accent shrink-0 w-8 h-8 rounded-full bg-sorina-accent/10 flex items-center justify-center">
                      <EmailIcon />
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">{t('profile_email')}</p>
                      <p className="text-slate-900 mt-1 truncate max-w-[180px] font-extrabold" title={data.user?.email || t('profile_not_added_opt')}>
                        {data.user?.email || t('profile_not_added_opt')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">{t('cv_about')}</h3>
                <p className="text-slate-700 leading-relaxed font-medium">
                  {data.profile?.bio || (language === 'rw' ? 'Uyu munyamwuga ntabwo arashyiraho amakuru ye.' : 'This professional has not added a bio yet.')}
                </p>
              </div>

              {data.profile?.skills?.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">{t('profile_skills')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {data.profile.skills.map((skill: string) => (
                      <span key={skill} className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-bold flex items-center gap-1.5 border border-emerald-100">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats Grid */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                  <p className="text-3xl font-black text-slate-900">{data.verifications?.length || 0}</p>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{t('cv_verified_jobs')}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                  <p className="text-3xl font-black text-slate-900">{data.profile?.successRate || 100}%</p>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{t('dash_success_rate')}</p>
                </div>
              </div>

              {/* Verified Jobs History */}
              {data.verifications?.length > 0 && (
                <div className="mt-10">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">{language === 'rw' ? 'Imirimo Yarangiye Vuba' : 'Recent Verified Work'}</h3>
                  <div className="space-y-4">
                    {data.verifications.map((v: any) => (
                      <div key={v._id} className="border border-slate-200 p-4 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-bold text-slate-900">{v.workProvided}</p>
                          <div className="flex items-center gap-0.5">
                            {[1,2,3,4,5].map(s => (
                              <svg key={s} className={`w-3 h-3 ${s <= v.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-slate-500 italic">"{v.skillsNote}"</p>
                        <p className="text-xs text-slate-400 mt-3 font-semibold">— {t('profile_verified_by')} {v.verifierName}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-10 space-y-3">
                {data.profile?.isPublicCV && (
                  <button
                    type="button"
                    className="w-full py-3.5 px-4 rounded-xl bg-slate-900 text-white font-extrabold hover:opacity-90 transition-opacity text-center text-sm flex items-center justify-center gap-2 shadow-md uppercase tracking-wider"
                    onClick={() => window.open(`/cv/${data.user?._id}`, '_blank')}
                  >
                    <svg className="w-4 h-4 text-[#AC7E54]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>{t('cv_view_public')}</span>
                  </button>
                )}
                <div className="flex gap-4">
                  <button 
                    type="button"
                    className="flex-1 py-3.5 px-4 rounded-xl border border-sorina-accent text-sorina-accent font-bold hover:bg-sorina-accent/5 transition-colors text-center text-sm"
                    onClick={() => {
                      if (!session) {
                        router.push('/login')
                        return
                      }
                      onClose()
                      router.push(`/messages?userId=${data.user?._id}&userName=${encodeURIComponent(data.user?.name || '')}`)
                    }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <MessageIcon />
                      <span>{t('action_message_worker')}</span>
                    </span>
                  </button>
                  <Button 
                    variant="primary" 
                    className="flex-1 py-3.5 font-bold text-sm"
                    onClick={() => {
                      if (!session) {
                        router.push('/login')
                        return
                      }
                      setIsCallDrawerOpen(true)
                    }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <PhoneIcon />
                      <span>{t('action_call')}</span>
                    </span>
                  </Button>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            <p>{data?.error || t('cv_unable_retrieve')}</p>
          </div>
        )}

        {/* ─── Call Drawer (Accent color background nested panel) ─── */}
        {isCallDrawerOpen && data && (
          <div className="absolute inset-0 bg-slate-900/60 z-[120] flex flex-col justify-end animate-in fade-in duration-200">
            {/* Clickable Backdrop to close */}
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setIsCallDrawerOpen(false)}
            />
            {/* Sliding Panel */}
            <div 
              className="relative bg-gradient-to-br from-[#8d79b2] to-[#605080] text-white p-8 rounded-t-[2.5rem] shadow-2xl flex flex-col items-center text-center space-y-6 animate-in slide-in-from-bottom duration-300 border-t border-white/20 z-10"
            >
              {/* Top grab bar */}
              <div className="w-12 h-1.5 bg-white/30 rounded-full mx-auto" />

              <div className="space-y-1">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-white/60">{t('action_get_in_touch')}</h3>
                <p className="text-xl font-extrabold">{data.user?.name}</p>
              </div>

              {/* Big Phone Card */}
              <div className="w-full bg-white/10 rounded-2xl p-6 border border-white/15 space-y-1 select-all transition-transform hover:scale-102">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/50">{language === 'rw' ? 'Hamagara kuri terefone' : 'Call Phone Number'}</p>
                <p className="text-2xl md:text-3xl font-black tracking-wide text-white">{data.user?.phone || t('profile_not_added_opt')}</p>
              </div>

              {/* Big Email Card */}
              <div className="w-full bg-white/10 rounded-2xl p-6 border border-white/15 space-y-1 select-all transition-transform hover:scale-102">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/50">{language === 'rw' ? 'Ohereza Imeli' : 'Send Email'}</p>
                <p className="text-lg md:text-xl font-extrabold tracking-wide text-white truncate max-w-full">{data.user?.email || t('profile_not_added_opt')}</p>
              </div>

              {/* Action/Close Buttons */}
              <div className="w-full flex gap-3 pt-2">
                {data.user?.phone && (
                  <a 
                    href={`tel:${data.user.phone}`}
                    className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
                  >
                    <PhoneIcon />
                    <span>{t('action_start_call')}</span>
                  </a>
                )}
                <button 
                  onClick={() => setIsCallDrawerOpen(false)}
                  className="flex-1 py-4 bg-white/15 hover:bg-white/25 text-white font-bold rounded-xl transition-all text-sm"
                >
                  {t('action_close')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes unwrap-drawer {
          0% {
            transform: perspective(1500px) rotateY(-85deg);
            opacity: 0;
          }
          100% {
            transform: perspective(1500px) rotateY(0deg);
            opacity: 1;
          }
        }
        .animate-unwrap {
          animation: unwrap-drawer 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          transform-origin: right center;
          will-change: transform, opacity;
        }
      `}</style>
    </div>
  )
}

// ─── ICON HELPER COMPONENTS ───────────────────────────────────

const PhoneIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const EmailIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const MessageIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
)
