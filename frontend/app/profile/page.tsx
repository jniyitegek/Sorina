'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import { SectionHeader } from '@/app/components/ui/SectionHeader'
import { Card } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { TrustScoreRing } from '@/app/components/ui/TrustScoreRing'
import { CVModal } from '@/app/components/ui/CVModal'
import { useWorkerProfile, useVerifications } from '@/lib/hooks'
import { useTranslation } from '@/app/context/LanguageContext'

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const { t, language } = useTranslation()
  const router = useRouter()
  const { profile, loading, updateProfile, toggleCVVisibility } = useWorkerProfile()
  const { verifications } = useVerifications()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [togglingCV, setTogglingCV] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [shareLink, setShareLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleShareCV = () => {
    const link = `${window.location.origin}/cv/${user?._id}`
    setShareLink(link)
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  const [form, setForm] = useState({
    name: '', specialization: '', location: '', bio: '', skills: '', phone: '', email: ''
  })

  if (status === 'unauthenticated') { router.push('/login'); return null }

  const isClient = (session?.user as any)?.role === 'client'
  const user = profile?.user
  const wp = profile?.profile
  const approvedCount = verifications.filter((v: any) => v.status === 'approved').length

  const startEdit = () => {
    setValidationError('')
    setForm({
      name: user?.name ?? '',
      specialization: wp?.specialization ?? '',
      location: wp?.location ?? '',
      bio: wp?.bio ?? '',
      skills: (wp?.skills ?? []).join(', '),
      phone: user?.phone ?? '',
      email: user?.email ?? '',
    })
    setIsEditing(true)
  }

  const saveProfile = async () => {
    setValidationError('')
    if (!form.phone.trim()) {
      setValidationError(t('profile_phone_req'))
      return
    }
    setSaving(true)
    try {
      await updateProfile({
        name: form.name,
        specialization: isClient ? undefined : form.specialization,
        location: isClient ? undefined : form.location,
        bio: isClient ? undefined : form.bio,
        skills: isClient ? undefined : form.skills.split(',').map((s: string) => s.trim()).filter(Boolean),
        phone: form.phone,
        email: form.email,
      })
      setIsEditing(false)
    } catch (e: any) {
      setValidationError(e?.message || t('profile_save_fail'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleCV = async () => {
    setTogglingCV(true)
    try { await toggleCVVisibility() } finally { setTogglingCV(false) }
  }

  if (loading) return (
    <div className="min-h-screen bg-sorina-bg flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-600 font-medium">{t('profile_loading')}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-sorina-bg flex flex-col">
      <Navbar 
        user={{ 
          name: user?.name ?? '', 
          role: isClient ? 'Employer' : (wp?.specialization ?? 'Worker'), 
          verified: isClient ? true : (wp?.verified ?? false), 
          avatarSrc: user?.avatar, 
          sorinaId: user?.sorinaId 
        }} 
        notificationCount={0} 
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto overflow-hidden">
        <Sidebar className="w-64 shrink-0 hidden lg:block" />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          <SectionHeader
            title={isClient ? (language === 'rw' ? "Umwirondoro w'Umukoresha" : "Employer Profile") : t('profile_title')}
            subtitle={isClient ? (language === 'rw' ? "Cunga amakuru ya konti yawe y'umukoresha." : "Manage your employer account details.") : t('profile_subtitle')}
            action={!isClient ? (
              <div className="flex items-center gap-4 flex-wrap">
                {/* CV Public Toggle */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <span className="text-sm font-bold text-slate-600">{t('profile_cv_public')}</span>
                  <button
                    onClick={handleToggleCV}
                    disabled={togglingCV}
                    className={`w-12 h-6 rounded-full p-1 transition-colors ${wp?.isPublicCV ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${wp?.isPublicCV ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </label>

                {wp?.isPublicCV && (
                  <Button variant="outline" onClick={handleShareCV} className="uppercase font-black text-xs tracking-wider">
                    <svg className="w-4 h-4 mr-2 text-sorina-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 10.742l4.636-2.318m0 0a3 3 0 102.267-4.043 3 3 0 00-2.267 4.043zm0 0L8.684 13.258m0 0a3 3 0 102.268 4.042 3 3 0 00-2.268-4.042z" />
                    </svg>
                    {t('profile_share_cv')}
                  </Button>
                )}

                <Button variant="primary" onClick={() => setIsModalOpen(true)} className="uppercase font-black text-xs tracking-wider">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  {t('profile_preview_cv')}
                </Button>
              </div>
            ) : undefined}
          />

          {shareLink && (
            <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top duration-300">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    {copied ? t('share_copied') : t('share_your_link')}
                  </p>
                  <p className="text-sm font-extrabold text-slate-700 select-all mt-0.5 break-all">
                    {shareLink}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShareLink(null)} 
                className="p-1.5 rounded-full hover:bg-emerald-100 text-emerald-600 shrink-0 transition-colors"
              >
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 xl:grid-cols-3 gap-8">

            {/* Left Column */}
            <div className={isClient ? "xl:col-span-3 max-w-2xl mx-auto w-full space-y-6" : "xl:col-span-1 space-y-6"}>
              {/* Profile Card */}
              <Card className="p-8 border border-slate-200 flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-28 h-28 rounded-full bg-slate-100 border-4 border-white shadow-lg flex items-center justify-center text-4xl font-black text-slate-400 overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0) ?? '?'
                    )}
                  </div>
                  {!isClient && wp?.verified && (
                    <div className="absolute bottom-1 right-1 w-8 h-8 bg-sorina-accent rounded-full border-4 border-white flex items-center justify-center text-white">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="w-full space-y-4 text-left">
                    {validationError && (
                      <p className="text-xs text-red-500 font-bold">{validationError}</p>
                    )}
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('profile_full_name')}</label>
                      <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                        placeholder={t('profile_full_name')}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('profile_phone')} ({t('profile_mandatory')}) *</label>
                      <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                        placeholder="Phone Number (e.g. 078XXXXXXX)"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none font-bold" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('profile_email')} ({t('profile_optional')})</label>
                      <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                        placeholder="Email Address"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none" />
                    </div>

                    {!isClient && (
                      <>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{language === 'rw' ? 'Umwuga w\'ibanze' : 'Specialization'}</label>
                          <input value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })}
                            placeholder={language === 'rw' ? 'Umwuga w\'ibanze' : 'Specialization (e.g. Electrician)'}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none" />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('profile_location')}</label>
                          <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                            placeholder={language === 'rw' ? 'Aho uherereye' : 'Location (e.g. Kigali, Rwanda)'}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none" />
                        </div>
                      </>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button variant="primary" size="sm" className="flex-1" onClick={saveProfile} disabled={saving}>
                        {saving ? t('profile_saving') : t('profile_save')}
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => setIsEditing(false)}>
                        {t('profile_cancel')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center">
                    <h2 className="text-2xl font-extrabold text-slate-900">{user?.name ?? '—'}</h2>
                    {user?.sorinaId && !isClient && (
                      <span className="text-[10px] font-black tracking-widest text-sorina-accent bg-sorina-accent/10 px-2.5 py-1 rounded-full mt-2 select-all shadow-glow-light">
                        {t('profile_sorina_id')}: #{user.sorinaId}
                      </span>
                    )}
                    {isClient && (
                      <span className="px-3 py-1 bg-sorina-accent/10 text-sorina-accent text-[10px] font-black uppercase rounded-full mt-2">
                        {t('profile_employer_acct')}
                      </span>
                    )}
                    
                    {!isClient && (
                      <>
                        <p className="text-sorina-accent font-semibold mt-1.5">{wp?.specialization || t('profile_add_specialization')}</p>
                        
                        <div className="flex items-center gap-2 mt-3 text-sm text-slate-500 font-medium">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          {wp?.location || t('profile_add_location')}
                        </div>
                      </>
                    )}

                    {/* Contact Details Displays */}
                    <div className="w-full mt-6 pt-4 border-t border-slate-150 text-left space-y-2 text-sm font-semibold text-slate-700 bg-slate-50 p-5 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="text-sorina-accent shrink-0 w-8 h-8 rounded-full bg-sorina-accent/10 flex items-center justify-center">
                          <PhoneIcon />
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">{t('profile_phone')}</p>
                          <p className="text-slate-900 mt-1 font-extrabold">{user?.phone || t('profile_not_added_req')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-sorina-accent shrink-0 w-8 h-8 rounded-full bg-sorina-accent/10 flex items-center justify-center">
                          <EmailIcon />
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">{t('profile_email')}</p>
                          <p className="text-slate-900 mt-1 font-extrabold">{user?.email || t('profile_not_added_opt')}</p>
                        </div>
                      </div>
                    </div>

                    <div className="w-full flex gap-3 mt-5">
                      <Button variant="outline" size="sm" className="flex-1" onClick={startEdit}>
                        {t('profile_edit')}
                      </Button>
                    </div>
                  </div>
                )}
              </Card>

              {!isClient && (
                <Card className="p-6 border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">{t('dash_trust_score')}</h3>
                  <div className="flex justify-center mb-4">
                    <TrustScoreRing score={wp?.trustScore ?? 0} size="md" />
                  </div>
                  <p className="text-xs text-sorina-muted text-center font-medium leading-relaxed">
                    {t('profile_trust_desc')}
                  </p>
                </Card>
              )}
            </div>

            {/* Right Column: Bio, Skills, and Reviews (Workers only) */}
            {!isClient && (
              <div className="xl:col-span-2 space-y-6">
                {/* Bio & Skills */}
                <Card className="p-6 border border-slate-200 space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-3">{t('profile_about')}</h3>
                    {isEditing ? (
                      <textarea
                        value={form.bio}
                        onChange={e => setForm({ ...form, bio: e.target.value })}
                        placeholder={t('profile_bio_placeholder')}
                        className="w-full h-32 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none resize-none font-semibold text-slate-800"
                      />
                    ) : (
                      <p className="text-slate-600 leading-relaxed text-sm">
                        {wp?.bio || t('profile_bio_empty')}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-200 pt-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-3">{t('profile_skills')}</h3>
                    {isEditing ? (
                      <input
                        value={form.skills}
                        onChange={e => setForm({ ...form, skills: e.target.value })}
                        placeholder={t('profile_skills_placeholder')}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-800"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {wp?.skills?.length ? (
                          wp.skills.map((skill: string) => (
                            <span key={skill} className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-full flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                              {skill}
                            </span>
                          ))
                        ) : (
                          <p className="text-sm text-slate-400 italic">{t('profile_no_skills_yet')}</p>
                        )}
                      </div>
                    )}
                  </div>
                </Card>

                {/* Verifications and Reviews List */}
                <Card className="p-6 border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">{t('profile_verified_work_history')} ({approvedCount})</h3>
                  {approvedCount === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-sm font-semibold text-slate-400">{t('profile_no_work_history')}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {verifications.filter((v: any) => v.status === 'approved').map((v: any) => (
                        <div key={v._id} className="p-4 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="font-extrabold text-slate-900 text-sm">{v.workProvided}</p>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <svg key={s} className={`w-3.5 h-3.5 ${s <= v.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-655 font-semibold leading-relaxed">&ldquo;{v.skillsNote}&rdquo;</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 font-semibold">
                            <span>{t('profile_verified_by')} {v.verifierName}</span>
                            <span>{new Date(v.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}

          </div>
        </main>
      </div>

      {!isClient && (
        <CVModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          worker={{
            name: user?.name || '',
            avatarSrc: user?.avatar,
            specialization: wp?.specialization || 'Professional Worker',
            location: wp?.location || 'Rwanda',
            memberSince: new Date(wp?.memberSince ?? Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            skills: wp?.skills || [],
            phone: user?.phone || 'Verified on Platform',
            email: user?.email || 'Verified Email',
            sorinaId: user?.sorinaId || 'N/A',
            bio: wp?.bio || '',
            nationalIdVerified: wp?.nationalIdVerified || false,
            skillsVerified: wp?.skillsVerified || false,
            referencesVerified: wp?.referencesVerified || false,
            backgroundChecked: wp?.backgroundChecked || false,
            verified: wp?.verified || false
          }} 
          stats={{
            trustScore: wp?.trustScore || 0,
            jobsCompleted: wp?.jobsCompleted || 0
          }}
          verifications={verifications.filter((v: any) => v.status === 'approved')} 
        />
      )}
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
