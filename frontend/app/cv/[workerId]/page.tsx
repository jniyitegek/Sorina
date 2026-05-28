'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { TrustScoreRing } from '@/app/components/ui/TrustScoreRing'
import { useTranslation } from '@/app/context/LanguageContext'

export default function PublicCVPage() {
  const params = useParams()
  const router = useRouter()
  const workerId = params.workerId
  const { data: session } = useSession()
  const { t, language } = useTranslation()

  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workerId) return
    setLoading(true)

    const token = (session as any)?.backendToken
    const headers: HeadersInit = {}
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'}/workers/${workerId}/cv`, { headers })
      .then(res => {
        if (res.status === 403) throw new Error('private')
        if (res.status === 404) throw new Error('notfound')
        if (!res.ok) throw new Error('failed')
        return res.json()
      })
      .then(cvData => {
        setData(cvData)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [workerId, session])

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return <LoadingSkeleton t={t} />
  }

  if (error || !data) {
    const errorTitle = error === 'private' ? t('cv_private_alert') : error === 'notfound' ? t('cv_not_found_alert') : t('cv_unavailable_alert')
    const errorDesc = error === 'private' ? t('cv_private_alert') : error === 'notfound' ? t('cv_not_found_alert') : error || t('cv_unable_retrieve')
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-650 rounded-full flex items-center justify-center mb-4 text-3xl font-black">!</div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">{errorTitle}</h3>
        <p className="text-sm text-slate-500 max-w-sm mb-6">{errorDesc}</p>
        <Link href="/" className="px-6 py-2.5 bg-sorina-accent text-white font-extrabold text-xs rounded-xl shadow-glow-light hover:opacity-90 transition-opacity">
          {t('cv_back_platform')}
        </Link>
      </div>
    )
  }

  const { user, profile: wp, verifications } = data

  // Extract variables
  const fullName = user?.name || 'Anonymous Worker'
  const specialization = wp?.specialization || 'Professional Service Expert'
  const location = wp?.location || 'Rwanda'
  const memberSince = wp?.memberSince ? new Date(wp.memberSince).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : 'N/A'
  const trustScore = wp?.trustScore ?? 0
  const jobsCompleted = verifications?.length ?? 0
  const bioText = wp?.bio || 'Verified professional in the vocational and services sector. Consistently demonstrates reliability, strong execution of specialized trade skills, and outstanding behavior across completed jobs.'

  // Skills
  const skillsList = wp?.skills && wp.skills.length > 0 ? wp.skills : ['Specialized Trade Work', 'Safety Adherence', 'Diagnostics & Repair', 'Project Implementation']

  // Compile Dynamic References from verified verifications
  const dynamicReferences = verifications && verifications.length > 0 
    ? verifications.slice(0, 2).map((v: any) => ({
        name: v.verifierName,
        title: v.companyName || 'Verified Client',
        email: v.verifierEmail,
        phone: v.paymentPhone || 'Verified on SORINA'
      }))
    : [
        {
          name: 'SORINA Verification Service',
          title: 'Vocational Quality Assurance',
          email: 'verify@sorina.rw',
          phone: '+250 788 000 000'
        }
      ]

  return (
    <div className="min-h-screen bg-[#F8FAFC] print:bg-white" id="cv-print-area">
      {/* ─── PRINT MEDIA COMPATIBILITY ─── */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: #1a1a1a !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print-a4-layout {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>

      {/* Top Bar — hidden on print */}
      <div className="print:hidden bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <div
              className="w-[100px] h-[32px] bg-sorina-accent"
              style={{
                WebkitMaskImage: 'url(/logo/SORINA_logo.png)',
                WebkitMaskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'left center',
                maskImage: 'url(/logo/SORINA_logo.png)',
                maskSize: 'contain',
                maskRepeat: 'no-repeat',
                maskPosition: 'left center',
              }}
            />
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1.5 text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              {t('cv_title')}
            </span>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sorina-accent text-white font-black text-xs hover:opacity-95 transition-opacity shadow-glow-light uppercase tracking-wider"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {t('cv_download_pdf')}
            </button>
          </div>
        </div>
      </div>

      {/* CV Sheet Body */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 print:py-0 print:px-0 print:max-w-none">
        <div className="print-a4-layout bg-white rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[1120px] print:shadow-none print:rounded-none print:border-none">
          
          {/* ─── LEFT COLUMN (Charcoal Sidebar) ─── */}
          <div className="w-full md:w-[35%] bg-[#24282C] text-white flex flex-col p-8 space-y-8 select-none shrink-0 border-r border-[#1D2124]">
            
            {/* Avatar block with concentric circle borders */}
            <div className="flex flex-col items-center py-4 space-y-4">
              <div className="w-36 h-36 rounded-full bg-[#1A1D20] border-[6px] border-[#2D3237] shadow-2xl flex items-center justify-center text-6xl font-black text-slate-400 shrink-0 overflow-hidden relative ring-4 ring-[#AC7E54]/25">
                {user?.avatar ? (
                  <img src={user.avatar} alt={fullName} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white select-all font-black">{fullName.charAt(0)}</span>
                )}
              </div>
              {wp?.verified && (
                <span className="flex items-center gap-1 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded-full border border-emerald-500/20 tracking-widest">
                  ✓ {t('cv_verified_pro')}
                </span>
              )}
            </div>

            {/* CONTACT SECTION WITH RIBBON HEADER */}
            <section className="space-y-4">
              <RibbonHeader title={t('cv_contact')} icon={<ContactIcon />} />
              <div className="space-y-3.5 pl-2 text-slate-300">
                <ContactRow label={t('profile_phone')} value={user?.phone || 'Verified on Platform'} icon={<PhoneIcon />} />
                <ContactRow label={t('profile_email')} value={user?.email || 'Verified Email'} icon={<EmailIcon />} />
                <ContactRow label={t('profile_location')} value={location} icon={<LocIcon />} />
                <ContactRow label={t('profile_sorina_id')} value={`#${user?.sorinaId || 'N/A'}`} icon={<IdIcon />} />
              </div>
            </section>

            {/* SKILLS SECTION WITH RIBBON HEADER */}
            <section className="space-y-4">
              <RibbonHeader title={t('cv_skills')} icon={<SkillsIcon />} />
              <div className="space-y-3 pl-2 pr-1">
                {skillsList.map((skill: string, index: number) => {
                  // Generate varying progress bar widths to indicate strength levels
                  const skillPcts = [95, 90, 85, 80, 75]
                  const pct = skillPcts[index % skillPcts.length]
                  return (
                    <div key={skill} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-200">
                        <span>{skill}</span>
                        <span className="text-slate-400 font-semibold text-[10px]">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-[#1C1F22] rounded-full overflow-hidden">
                        <div className="h-full bg-[#AC7E54] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* LANGUAGE SECTION WITH RIBBON HEADER */}
            <section className="space-y-4">
              <RibbonHeader title={t('cv_languages')} icon={<LangIcon />} />
              <div className="space-y-3 pl-2 pr-1">
                {[
                  { name: language === 'rw' ? 'Ikinyarwanda' : 'Kinyarwanda', pct: 100 },
                  { name: language === 'rw' ? 'Icyongereza' : 'English', pct: 85 },
                  { name: language === 'rw' ? 'Igifaransa / Igiswahili' : 'French / Kiswahili', pct: 70 }
                ].map((lang: { name: string; pct: number }) => (
                  <div key={lang.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-200">
                      <span>{lang.name}</span>
                      <span className="text-slate-400 font-semibold text-[10px]">{lang.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-[#1C1F22] rounded-full overflow-hidden">
                      <div className="h-full bg-[#AC7E54] rounded-full" style={{ width: `${lang.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* REFERENCES SECTION WITH RIBBON HEADER */}
            <section className="space-y-4">
              <RibbonHeader title={t('cv_references')} icon={<RefIcon />} />
              <div className="space-y-4 pl-2 pr-1">
                {dynamicReferences.map((ref: any, idx: number) => (
                  <div key={idx} className="space-y-1 text-slate-300">
                    <p className="text-xs font-black text-slate-100">{ref.name}</p>
                    <p className="text-[10px] text-slate-455 font-semibold">{ref.title}</p>
                    <p className="text-[9px] text-[#AC7E54] font-bold">{ref.phone}</p>
                    <p className="text-[9px] text-slate-400 font-medium truncate">{ref.email}</p>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* ─── RIGHT COLUMN (Main Layout content) ─── */}
          <div className="flex-1 bg-white text-slate-800 flex flex-col relative">
            
            {/* Top copper background header curved block */}
            <div className="bg-[#24282C] pl-6 pr-6 pt-6 pb-0 relative">
              <div className="bg-[#AC7E54] text-white p-8 rounded-br-[64px] relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-md border-b-2 border-[#8F663C]">
                {/* Curve Background Graphic */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
                <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-white/10 rounded-full blur-[40px] pointer-events-none" />
                
                <div>
                  <h1 className="text-3xl font-black tracking-wide uppercase">{fullName}</h1>
                  <div className="h-[2px] bg-white/30 my-2.5 w-24" />
                  <p className="text-sm font-black uppercase tracking-widest text-[#FBF5EE]">{specialization}</p>
                </div>

                {/* Compact Score Block */}
                <div className="bg-[#24282C]/70 border border-[#AC7E54]/40 p-4 rounded-2xl text-center shrink-0 flex items-center gap-3">
                  <TrustScoreRing score={trustScore} size="sm" />
                  <div className="text-left font-bold">
                    <p className="text-[9px] text-slate-400 uppercase tracking-widest leading-none">{t('dash_trust_score')}</p>
                    <p className="text-lg text-white font-black mt-1 leading-none">{trustScore}%</p>
                    <p className="text-[9px] text-[#AC7E54] mt-1 uppercase font-black">{jobsCompleted} {t('cv_verified_jobs')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Main content body grid */}
            <div className="p-8 space-y-8 flex-1">
              
              {/* ABOUT ME SECTION */}
              <section className="space-y-3.5">
                <ContentHeader title={t('cv_about_me')} icon={<AboutIcon />} />
                <p className="text-slate-655 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {bioText}
                </p>
              </section>

              {/* EDUCATION SECTION */}
              <section className="space-y-3.5">
                <ContentHeader title={t('cv_education')} icon={<EduIcon />} />
                <div className="space-y-4">
                  <div className="relative pl-6 border-l-2 border-slate-100 pb-1">
                    <div className="absolute w-2.5 h-2.5 bg-[#AC7E54] rounded-full -left-[6px] top-1.5 ring-4 ring-white" />
                    <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-1">
                      <span>{t('cv_verified_trade_training')}</span>
                      <span>2020 – 2022</span>
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-sm">{t('cv_vocational_cert')}</h4>
                    <p className="text-xs text-slate-550 font-semibold mt-1">
                      {t('cv_vocational_desc')}
                    </p>
                  </div>
                </div>
              </section>

              {/* EXPERIENCE SECTION (TIMELINE VERIFICATIONS) */}
              <section className="space-y-3.5">
                <ContentHeader title={t('cv_work_exp')} icon={<ExpIcon />} />
                
                {verifications.length === 0 ? (
                  <div className="py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-xs text-slate-400 font-semibold italic">{t('profile_no_work_history')}</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {verifications.map((job: any) => (
                      <div key={job._id} className="relative pl-6 border-l-2 border-slate-100 last:border-transparent pb-1">
                        {/* Timeline copper node */}
                        <div className="absolute w-3 h-3 bg-[#AC7E54] rounded-full -left-[7px] top-1.5 ring-4 ring-white" />
                        
                        <div className="flex justify-between items-start gap-4 flex-wrap mb-1">
                          <h4 className="font-extrabold text-slate-900 text-sm">{job.workProvided}</h4>
                          <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100 shrink-0">
                            ✓ {t('cv_verified_job_badge')}
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-400 font-bold mb-2">
                          {new Date(job.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })} · {t('profile_verified_by')} {job.verifierName} {job.companyName ? `(${job.companyName})` : ''}
                        </p>

                        <div className="flex items-center gap-1.5 mb-2">
                          {[1,2,3,4,5].map(s => (
                            <svg key={s} className={`w-3 h-3 ${s <= job.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>

                        {/* Combined quote review */}
                        <blockquote className="text-xs text-slate-500 italic border-l-2 border-[#AC7E54]/30 pl-2.5 py-0.5 leading-relaxed bg-slate-50/50 p-2 rounded-lg">
                          &quot;{job.behaviorNote} {job.skillsNote}&quot;
                        </blockquote>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* PLATFORM CREDENTIALS CHECKLIST */}
              <section className="space-y-3.5">
                <ContentHeader title={t('cv_trust_verify')} icon={<VerifyIcon />} />
                <div className="grid grid-cols-2 gap-3.5 pt-1 text-slate-700">
                  <CredentialRow label={t('profile_id_verified')} passed={wp?.nationalIdVerified} />
                  <CredentialRow label={t('profile_skills_verified')} passed={wp?.skillsVerified} />
                  <CredentialRow label={t('profile_references_verified')} passed={wp?.referencesVerified} />
                  <CredentialRow label={t('profile_background_checked')} passed={wp?.backgroundChecked} />
                </div>
              </section>

            </div>

            {/* Footer */}
            <div className="px-8 py-5 bg-[#FDFCFB] border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <p className="text-[10px] text-slate-400 font-semibold max-w-md text-center sm:text-left leading-relaxed">
                {t('cv_certified')}
              </p>
              <span className="text-[10px] font-black text-[#AC7E54] select-all uppercase tracking-wider">
                sorina.rw
              </span>
            </div>

          </div>

        </div>
      </div>
    </div>
  )
}

// ─── HELPER COMPONENTS ───────────────────────────────────────

function RibbonHeader({ title, icon }: { title: string; icon: React.ReactNode }) {
  return (
    <div className="relative -ml-8 flex items-center">
      {/* Copper Ribbon block with clean geometric edges */}
      <div className="bg-[#AC7E54] text-white py-2.5 pl-8 pr-5 rounded-r-lg font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-md relative z-10 select-none">
        {icon}
        <span>{title}</span>
      </div>
      {/* Geometric fold border effect */}
      <div className="absolute left-0 bottom-[-6px] w-0 h-0 border-t-[6px] border-t-[#6B4B27] border-l-[8px] border-l-transparent z-0" />
    </div>
  )
}

function ContactRow({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-xs">
      <div className="text-[#AC7E54] shrink-0 mt-0.5 w-4 h-4 flex items-center justify-center">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider leading-none mb-0.5">{label}</p>
        <p className="font-extrabold text-slate-200 select-all leading-tight truncate">{value}</p>
      </div>
    </div>
  )
}

function ContentHeader({ title, icon }: { title: string; icon: React.ReactNode }) {
  return (
    <div className="space-y-1.5 select-none">
      <div className="flex items-center gap-2 text-slate-900">
        <div className="text-[#AC7E54] w-5 h-5 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <h3 className="font-black text-sm uppercase tracking-wider">{title}</h3>
      </div>
      <div className="h-[1.5px] bg-[#AC7E54]/20 rounded-full" />
    </div>
  )
}

function CredentialRow({ label, passed }: { label: string; passed: boolean }) {
  return (
    <div className="flex items-center gap-2.5 text-xs font-bold text-slate-650">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${passed ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-350'}`}>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className={passed ? 'text-slate-800' : 'text-slate-400 font-medium'}>{label}</span>
    </div>
  )
}

// ─── ICON COMPONENTS ──────────────────────────────────────────

const ContactIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
)
const PhoneIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
)
const EmailIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
)
const LocIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
)
const IdIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
)
const SkillsIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
)
const LangIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5c-.3 3.512-2.11 6.843-5.051 9M18 19h2.5" /></svg>
)
const RefIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
)
const AboutIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
)
const EduIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-5.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>
)
const ExpIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
)
const VerifyIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
)

// ─── LOADER SKELETON ───

function LoadingSkeleton({ t }: { t: any }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 space-y-6">
      <div className="w-20 h-20 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-sm font-black text-slate-500 uppercase tracking-widest animate-pulse">
        {t('cv_loading_compiling')}
      </p>
    </div>
  )
}
