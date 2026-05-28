'use client'

import React, { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import {
  StatCard, TrustScoreRing, SectionHeader, Card, CardHeader, CardBody,
  Badge, Avatar, Button, H1, Body, Label, OnboardingModal
} from '@/app/components/ui'
import { useWorkerProfile, useVerifications } from '@/lib/hooks'
import { useTranslation } from '@/app/context/LanguageContext'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

function Ico({ d, className = '' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" className={`w-5 h-5 ${className}`}>
      <path d={d} />
    </svg>
  )
}

function VerifyRow({ 
  label, 
  passed, 
  detailText, 
  documentUrl 
}: { 
  label: string 
  passed: boolean 
  detailText?: string 
  documentUrl?: string 
}) {
  const { t, language } = useTranslation()

  const getTranslatedLabel = (l: string) => {
    if (l === 'National ID Verification') return t('profile_id_verified')
    if (l === 'Skills Assessment') return t('profile_skills_verified')
    if (l === 'Background Check') return t('profile_background_checked')
    if (l === 'Reference Check') return t('profile_references_verified')
    return l
  }

  return (
    <div className="py-3 border-b border-slate-100 last:border-0">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-slate-800">{getTranslatedLabel(label)}</span>
        <span className={['flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-full border', passed ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-amber-600 bg-amber-50 border-amber-100'].join(' ')}>
          {passed ? (
            <>
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5"><circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity={0.15} /><path d="M5 8l2.5 2.5L11 5.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>{t('dash_approved')}</span>
            </>
          ) : (
            <>
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5"><circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity={0.15} /><path d="M10 6L6 10M6 6l4 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
              <span>{t('dash_pending')}</span>
            </>
          )}
        </span>
      </div>
      {(detailText || documentUrl) && (
        <div className="mt-2.5 pl-3 border-l-2 border-slate-200 flex flex-wrap items-center gap-4 text-xs text-slate-500 font-semibold">
          {detailText && (
            <span>
              {t('profile_id_verified')}: <span className="font-mono font-black text-slate-755">{detailText}</span>
            </span>
          )}
          {documentUrl && (
            <a 
              href={documentUrl} 
              target="_blank" 
              rel="noreferrer"
              className="text-sorina-accent font-black hover:underline uppercase text-[9px] tracking-wider flex items-center gap-1"
            >
              {language === 'rw' ? 'Reba Inyandiko ↗' : 'View Document ↗'}
            </a>
          )}
        </div>
      )}
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 bg-slate-100 rounded-xl w-64" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl" />)}
      </div>
      <div className="h-64 bg-slate-100 rounded-2xl" />
    </div>
  )
}

// ─── Employer/Client Dashboard Component ────────────────────────
function EmployerDashboard() {
  const { data: session } = useSession()
  const router = useRouter()
  const { t } = useTranslation()
  const token = (session as any)?.backendToken
  const userId = (session?.user as any)?.id

  // Stats & listings
  const [postedJobs, setPostedJobs] = useState<any[]>([])
  const [submittedVerifications, setSubmittedVerifications] = useState<any[]>([])
  const [loadingStats, setLoadingStats] = useState(true)

  // Job Posting state
  const [jobTitle, setJobTitle] = useState('')
  const [jobCategory, setJobCategory] = useState('Electrical')
  const [jobLocation, setJobLocation] = useState('Kigali, Rwanda')
  const [jobBudget, setJobBudget] = useState('')
  const [jobUrgency, setJobUrgency] = useState<'Low' | 'Medium' | 'High'>('Medium')
  const [jobDescription, setJobDescription] = useState('')
  const [jobPostingLoading, setJobPostingLoading] = useState(false)
  const [jobPostingSuccess, setJobPostingSuccess] = useState(false)

  // Worker Verification State
  const [workerLookupId, setWorkerLookupId] = useState('')
  const [lookedUpWorker, setLookedUpWorker] = useState<any>(null)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')

  // Verification Form State
  const [workProvided, setWorkProvided] = useState('')
  const [skillsNote, setSkillsNote] = useState('')
  const [behaviorNote, setBehaviorNote] = useState('')
  const [rating, setRating] = useState(5)
  const [paidAmount, setPaidAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'sorina_momo'>('sorina_momo')
  const [paymentPhone, setPaymentPhone] = useState('')
  
  // Simulated MoMo drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [momoStep, setMomoStep] = useState(0) // 0: invoice info, 1: connecting, 2: USSD PIN, 3: completed
  const [settlingLoading, setSettlingLoading] = useState(false)
  const [settlingError, setSettlingError] = useState('')

  // Applicants Drawer States
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState<any>(null)
  const [isApplicantsDrawerOpen, setIsApplicantsDrawerOpen] = useState(false)
  const [applicants, setApplicants] = useState<any[]>([])
  const [loadingApplicants, setLoadingApplicants] = useState(false)
  const [applicantsError, setApplicantsError] = useState('')

  const handleJobClick = async (job: any) => {
    setSelectedJobForApplicants(job)
    setIsApplicantsDrawerOpen(true)
    setLoadingApplicants(true)
    setApplicantsError('')
    try {
      const res = await fetch(`${API_URL}/applications/job/${job._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to load applications')
      const data = await res.json()
      setApplicants(data)
    } catch (err: any) {
      setApplicantsError(err.message)
    } finally {
      setLoadingApplicants(false)
    }
  }

  const handleAcceptApplication = async (appId: string) => {
    try {
      const res = await fetch(`${API_URL}/applications/${appId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status: 'accepted' })
      })
      if (!res.ok) throw new Error('Failed to accept application')
      
      // Reload applicants & posted jobs
      if (selectedJobForApplicants) {
        handleJobClick(selectedJobForApplicants)
      }
      fetchEmployerData()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const fetchEmployerData = async () => {
    if (!token || !userId) return
    try {
      // 1. Get posted jobs for this client
      const resJobs = await fetch(`${API_URL}/jobs?clientId=${userId}`)
      if (resJobs.ok) setPostedJobs(await resJobs.json())

      // 2. Get submitted verifications
      const resVerifications = await fetch(`${API_URL}/verifications`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (resVerifications.ok) setSubmittedVerifications(await resVerifications.json())
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingStats(false)
    }
  }

  useEffect(() => {
    fetchEmployerData()
  }, [token, userId])

  // Handle typing inside 6-digit ID worker lookup
  const handleWorkerIdLookup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '') // numbers only
    setWorkerLookupId(val)
    setLookupError('')

    if (val.length === 6) {
      setLookupLoading(true)
      try {
        const res = await fetch(`${API_URL}/workers/lookup/${val}`)
        const data = await res.json()
        if (res.ok && data && !data.error) {
          setLookedUpWorker(data)
        } else {
          setLookupError(data.error || 'No worker found with this SORINA ID.')
          setLookedUpWorker(null)
        }
      } catch {
        setLookupError('Network error looking up worker ID.')
        setLookedUpWorker(null)
      } finally {
        setLookupLoading(false)
      }
    } else {
      setLookedUpWorker(null)
    }
  }

  // Handle new job submission
  const handlePostJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!jobTitle || !jobBudget || !jobDescription) return

    setJobPostingLoading(true)
    setJobPostingSuccess(false)
    try {
      const res = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: jobTitle,
          category: jobCategory,
          location: jobLocation,
          budget: jobBudget,
          urgency: jobUrgency,
          description: jobDescription
        })
      })
      if (res.ok) {
        setJobPostingSuccess(true)
        setJobTitle('')
        setJobBudget('')
        setJobDescription('')
        fetchEmployerData()
        setTimeout(() => setJobPostingSuccess(false), 3000)
      }
    } catch {
      alert('Failed to post job. Please try again.')
    } finally {
      setJobPostingLoading(false)
    }
  }

  // Handle verification form submission
  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lookedUpWorker || !workProvided || !skillsNote || !behaviorNote) {
      alert('Please fill out all required fields')
      return
    }

    if (paymentMethod === 'sorina_momo') {
      if (!paymentPhone) {
        alert('Please fill out your Mobile Money phone number')
        return
      }
      setMomoStep(0)
      setIsDrawerOpen(true)
    } else {
      // Direct Cash submission (Files a pending verification worker will settle later)
      setSettlingLoading(true)
      try {
        const res = await fetch(`${API_URL}/verifications`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workerId: lookedUpWorker.user._id,
            verifierName: session?.user?.name || 'Employer',
            verifierEmail: session?.user?.email || 'employer@example.com',
            verifierType: 'individual',
            workProvided,
            skillsNote,
            behaviorNote,
            rating,
            paidAmount: paidAmount ? Number(paidAmount) : undefined,
            paymentMethod: 'cash'
          })
        })
        if (res.ok) {
          alert('Verification filed successfully! Status is set to Pending until worker settles the commission.')
          resetVerificationForm()
          fetchEmployerData()
        }
      } catch {
        alert('Failed to file verification.')
      } finally {
        setSettlingLoading(false)
      }
    }
  }

  const resetVerificationForm = () => {
    setWorkerLookupId('')
    setLookedUpWorker(null)
    setWorkProvided('')
    setSkillsNote('')
    setBehaviorNote('')
    setRating(5)
    setPaidAmount('')
    setPaymentPhone('')
    setIsDrawerOpen(false)
    setMomoStep(0)
  }

  // Handle mock mobile money USSD prompt transitions
  useEffect(() => {
    if (momoStep === 0 || momoStep === 3) return
    let t1: any
    if (momoStep === 1) {
      t1 = setTimeout(() => setMomoStep(2), 2000)
    }
    return () => clearTimeout(t1)
  }, [momoStep])

  const handleConfirmMomoPIN = async () => {
    setSettlingLoading(true)
    setSettlingError('')
    try {
      const res = await fetch(`${API_URL}/verifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workerId: lookedUpWorker.user._id,
          verifierName: session?.user?.name || 'Employer',
          verifierEmail: session?.user?.email || 'employer@example.com',
          verifierType: 'company',
          workProvided,
          skillsNote,
          behaviorNote,
          rating,
          paidAmount: paidAmount ? Number(paidAmount) : undefined,
          paymentMethod: 'sorina_momo',
          paymentPhone
        })
      })
      if (res.ok) {
        setMomoStep(3)
        setTimeout(() => {
          resetVerificationForm()
          fetchEmployerData()
        }, 2000)
      } else {
        throw new Error()
      }
    } catch {
      setSettlingError('Payment failed. Please verify your Mobile Money balance and try again.')
    } finally {
      setSettlingLoading(false)
    }
  }

  const amountNum = Number(paidAmount) || 0
  const sorinaCommission = Math.round(amountNum * 0.05)

  return (
    <div className="min-h-screen flex flex-col bg-sorina-bg font-sans">
      <Navbar
        user={{
          name: session?.user?.name ?? '',
          role: 'Employer',
          verified: true,
          avatarSrc: session?.user?.image || undefined
        }}
        notificationCount={0}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">
            
            {loadingStats ? <LoadingSkeleton /> : (
              <>
                {/* ── Welcome Header ── */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <H1 className="text-3xl md:text-4xl">
                      {t('dash_welcome')},{' '}
                      <span className="text-transparent bg-clip-text font-black"
                        style={{ backgroundImage: 'linear-gradient(135deg, #7E6B9E, #574874)' }}>
                        {session?.user?.name?.split(' ')[0] ?? 'Employer'} 👋
                      </span>
                    </H1>
                    <p className="text-slate-500 font-semibold mt-1">{t('dash_snapshot')}</p>
                  </div>
                </div>

                {/* ── Stats Row ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    label={t('dash_active_job_posts')} 
                    value={postedJobs.filter(j => j.status === 'open').length} 
                    accentColor="accent"
                    icon={<Ico d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />} 
                  />
                  <StatCard 
                    label={t('dash_total_verified_workers')} 
                    value={submittedVerifications.length} 
                    accentColor="purple"
                    icon={<Ico d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />} 
                  />
                  <StatCard 
                    label={t('dash_completed_tasks')} 
                    value={postedJobs.filter(j => j.status === 'completed').length} 
                    accentColor="orange"
                    icon={<Ico d="M5 13l4 4L19 7" />} 
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Form to verify worker */}
                  <div className="lg:col-span-7 space-y-6">
                    <Card variant="bordered">
                      <CardHeader>
                        <h3 className="text-xl font-extrabold text-slate-900">Verify a Worker&apos;s Experience</h3>
                        <p className="text-xs text-slate-500 font-semibold mt-0.5">Submit rating and record work experience on a professional&apos;s SORINA CV.</p>
                      </CardHeader>
                      <CardBody className="pt-4">
                        <form onSubmit={handleVerificationSubmit} className="space-y-4">
                          
                          {/* Worker Lookup */}
                          <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Enter Worker&apos;s 6-digit SORINA ID *</label>
                            <div className="relative">
                              <input 
                                type="text"
                                required
                                maxLength={6}
                                value={workerLookupId}
                                onChange={handleWorkerIdLookup}
                                placeholder="e.g. 123456"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-slate-800 text-lg tracking-widest"
                              />
                              {lookupLoading && (
                                <div className="absolute right-4 top-3.5 w-5 h-5 border-2 border-sorina-accent border-t-transparent rounded-full animate-spin" />
                              )}
                            </div>
                            {lookupError && (
                              <p className="text-xs text-red-500 font-bold">{lookupError}</p>
                            )}
                          </div>

                          {/* Looked Up Worker Card Details */}
                          {lookedUpWorker && (
                            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between animate-in zoom-in-95 duration-200">
                              <div className="flex items-center gap-3">
                                <Avatar name={lookedUpWorker.user.name} src={lookedUpWorker.user.avatar} size="md" verified={lookedUpWorker.profile.verified} />
                                <div>
                                  <h4 className="text-sm font-extrabold text-slate-900">{lookedUpWorker.user.name}</h4>
                                  <p className="text-xs text-slate-500 font-semibold">{lookedUpWorker.profile.specialization}</p>
                                </div>
                              </div>
                              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase rounded-full">
                                ✓ Found Professional
                              </span>
                            </div>
                          )}

                          {/* Work Provided */}
                          <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Work Provided *</label>
                            <input 
                              type="text"
                              required
                              value={workProvided}
                              onChange={e => setWorkProvided(e.target.value)}
                              placeholder="e.g. Completed house structural plumbing"
                              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-800 text-sm"
                            />
                          </div>

                          {/* Skills & Behavior Notes */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="block text-sm font-bold text-slate-700">Skills execution note *</label>
                              <textarea 
                                required
                                value={skillsNote}
                                onChange={e => setSkillsNote(e.target.value)}
                                placeholder="Describe their skills (e.g. perfect layout installation, fast diagnostics)"
                                className="w-full h-24 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-800 text-xs resize-none"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="block text-sm font-bold text-slate-700">Behavior &amp; punctuality note *</label>
                              <textarea 
                                required
                                value={behaviorNote}
                                onChange={e => setBehaviorNote(e.target.value)}
                                placeholder="Describe behavior (e.g. showed up exactly on time, highly compliant)"
                                className="w-full h-24 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-800 text-xs resize-none"
                              />
                            </div>
                          </div>

                          {/* Rating & Wage Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="block text-sm font-bold text-slate-700">Overall Rating (1 - 5 stars) *</label>
                              <div className="flex items-center gap-2 pt-1.5">
                                {[1,2,3,4,5].map(s => (
                                  <button
                                    type="button"
                                    key={s}
                                    onClick={() => setRating(s)}
                                    className="focus:outline-none transition-transform hover:scale-125"
                                  >
                                    <svg className={`w-8 h-8 ${s <= rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="block text-sm font-bold text-slate-700">Amount Paid (RWF)</label>
                              <input 
                                type="number"
                                value={paidAmount}
                                onChange={e => setPaidAmount(e.target.value)}
                                placeholder="e.g. 50000"
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-slate-800 text-sm"
                              />
                            </div>
                          </div>

                          {/* Payment Gateway Selectors */}
                          {amountNum > 0 && (
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 animate-in fade-in duration-300">
                              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Payment Option &amp; Platform Commission</h4>
                              
                              <div className="flex gap-4">
                                <button
                                  type="button"
                                  onClick={() => setPaymentMethod('sorina_momo')}
                                  className={`flex-1 p-3 border-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${paymentMethod === 'sorina_momo' ? 'border-sorina-accent bg-sorina-accent/5 text-sorina-accent' : 'border-slate-200 bg-white text-slate-600'}`}
                                >
                                  <span>💳</span>
                                  Mobile Money Now
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPaymentMethod('cash')}
                                  className={`flex-1 p-3 border-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${paymentMethod === 'cash' ? 'border-sorina-accent bg-sorina-accent/5 text-sorina-accent' : 'border-slate-200 bg-white text-slate-600'}`}
                                >
                                  <span>💵</span>
                                  Paid in Cash
                                </button>
                              </div>

                              <div className="border-t border-slate-200 pt-2 flex justify-between text-xs font-bold text-slate-650">
                                <span>Platform Commission (5%):</span>
                                <span className="text-sorina-accent">{(sorinaCommission || 0).toLocaleString()} RWF</span>
                              </div>

                              {paymentMethod === 'sorina_momo' && (
                                <div className="space-y-1.5 pt-2 animate-in slide-in-from-top-2 duration-200">
                                  <label className="block text-[11px] font-bold text-slate-600">Mobile Money Billing Number *</label>
                                  <input 
                                    type="tel"
                                    value={paymentPhone}
                                    onChange={e => setPaymentPhone(e.target.value)}
                                    placeholder="e.g. 078XXXXXXX"
                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-sorina-accent outline-none text-xs font-bold text-slate-800"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          <Button
                            type="submit"
                            variant="primary"
                            className="w-full py-3.5 text-base font-extrabold mt-4"
                            disabled={!lookedUpWorker}
                          >
                            Submit Verification &amp; Log CV ✓
                          </Button>
                        </form>
                      </CardBody>
                    </Card>
                  </div>

                  {/* Right Column: Post task + Posted Tasks List */}
                  <div className="lg:col-span-5 space-y-6">
                    {/* Post Job Box */}
                    <Card variant="bordered">
                      <CardHeader>
                        <h3 className="text-lg font-bold text-slate-900">Post a Job / Task</h3>
                        <p className="text-xs text-slate-500 font-semibold mt-0.5">Advertise task and connect with verified experts.</p>
                      </CardHeader>
                      <CardBody className="pt-2">
                        {jobPostingSuccess && (
                          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl animate-in zoom-in-95">
                            ✓ Job posted successfully! Listed on Public Boards.
                          </div>
                        )}
                        <form onSubmit={handlePostJobSubmit} className="space-y-3.5">
                          <input 
                            type="text" 
                            required 
                            value={jobTitle} 
                            onChange={e => setJobTitle(e.target.value)}
                            placeholder="Job Title (e.g. Plumbing Repair)" 
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-slate-850"
                          />
                          
                          <div className="grid grid-cols-2 gap-2">
                            <select 
                              value={jobCategory}
                              onChange={e => setJobCategory(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-700"
                            >
                              <option>Electrical</option>
                              <option>Plumbing</option>
                              <option>Masonry</option>
                              <option>Carpentry</option>
                              <option>Cleaning</option>
                            </select>
                            <input 
                              type="text" 
                              required 
                              value={jobLocation} 
                              onChange={e => setJobLocation(e.target.value)}
                              placeholder="Location (e.g. Kigali)" 
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-800"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <input 
                              type="text" 
                              required 
                              value={jobBudget} 
                              onChange={e => setJobBudget(e.target.value)}
                              placeholder="Budget (e.g. 40,000 RWF)" 
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-slate-800"
                            />
                            <select 
                              value={jobUrgency}
                              onChange={e => setJobUrgency(e.target.value as any)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-700"
                            >
                              <option>Low</option>
                              <option>Medium</option>
                              <option>High</option>
                            </select>
                          </div>

                          <textarea 
                            required 
                            value={jobDescription}
                            onChange={e => setJobDescription(e.target.value)}
                            placeholder="Detailed Description..." 
                            className="w-full h-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sorina-accent outline-none font-semibold text-slate-800 resize-none"
                          />

                          <Button
                            type="submit"
                            variant="primary"
                            className="w-full py-2.5 text-xs font-black"
                            disabled={jobPostingLoading}
                          >
                            {jobPostingLoading ? 'Posting...' : 'Post Job/Task ✓'}
                          </Button>
                        </form>
                      </CardBody>
                    </Card>

                    {/* Posted Tasks List */}
                    <Card variant="bordered">
                      <CardHeader>
                        <h3 className="text-base font-bold text-slate-900">Your Posted Jobs ({postedJobs.length})</h3>
                      </CardHeader>
                      <CardBody className="pt-2">
                        {postedJobs.length === 0 ? (
                          <p className="text-xs text-slate-400 italic text-center py-6">No jobs posted yet.</p>
                        ) : (
                          <div className="space-y-2.5 max-h-[280px] overflow-y-auto divide-y divide-slate-100 pr-1">
                            {postedJobs.map(job => (
                              <div 
                                key={job._id} 
                                onClick={() => handleJobClick(job)}
                                className="pt-2.5 first:pt-0 flex items-center justify-between text-xs font-bold cursor-pointer group hover:bg-slate-50/85 p-1.5 rounded-lg transition-colors"
                              >
                                <div>
                                  <p className="text-slate-900 group-hover:text-sorina-accent transition-colors">{job.title}</p>
                                  <p className="text-[10px] text-slate-450 mt-0.5">{job.category} · {job.budget}</p>
                                </div>
                                <span className={`px-2 py-0.5 text-[9px] uppercase font-black rounded-full transition-transform group-hover:scale-105 ${job.status === 'open' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-550'}`}>
                                  {job.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </div>
                </div>
              </>
            )}

          </div>
        </main>
      </div>

      {/* ─── Secure Momo Simulation Payout Drawer ─── */}
      {isDrawerOpen && lookedUpWorker && (
        <div className="fixed inset-0 z-[150] flex justify-end drawer-container">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-md md:max-w-lg h-full bg-white shadow-2xl overflow-y-auto animate-unwrap flex flex-col p-8 z-10 border-l border-slate-100">
            {/* Close Button */}
            <button 
              onClick={() => setIsDrawerOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {momoStep === 0 ? (
              <div className="flex-1 flex flex-col justify-between py-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 mb-2">Commission Settlement</h3>
                    <p className="text-sm text-slate-500 font-semibold">Settle 5% platform commission to instantly verify work experience on SORINA.</p>
                  </div>

                  {/* Consent Box */}
                  <div className="bg-sorina-accent/[0.03] border-2 border-sorina-accent/10 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2.5 text-sorina-accent font-extrabold text-sm uppercase tracking-wider">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                      <span>Consent statement</span>
                    </div>
                    <p className="text-xs text-slate-650 font-semibold leading-relaxed">
                      By authorizing this transaction, you agree to settle the **5% commission** (amounting to <span className="font-bold text-sorina-accent">{(sorinaCommission || 0).toLocaleString()} RWF</span>) on the wage of <span className="font-bold">{(amountNum || 0).toLocaleString()} RWF</span> paid to <span className="font-bold">{lookedUpWorker.user.name}</span>. 
                      Once settled, this experience will be permanently published on their CV with a trust score increase.
                    </p>
                  </div>

                  {/* Invoice Summary */}
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Invoice Summary</h4>
                    <div className="space-y-2 text-sm font-semibold text-slate-700">
                      <div className="flex justify-between">
                        <span>Professional Hired:</span>
                        <span className="text-slate-900">{lookedUpWorker.user.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Work Provided:</span>
                        <span className="text-slate-900">{workProvided}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Wage Paid:</span>
                        <span className="text-slate-950 font-bold">{(amountNum || 0).toLocaleString()} RWF</span>
                      </div>
                      <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-extrabold text-slate-900">
                        <span>SORINA Commission (5%):</span>
                        <span className="text-sorina-accent font-black">{(sorinaCommission || 0).toLocaleString()} RWF</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-6">
                  <Button 
                    variant="primary" 
                    className="w-full py-4 text-base font-extrabold"
                    onClick={() => setMomoStep(1)}
                  >
                    Pay &amp; Settle Commission Now ✓
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full"
                    onClick={() => setIsDrawerOpen(false)}
                  >
                    Pay Later
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center py-6 modal-container">
                {momoStep === 1 && (
                  <div className="space-y-4 text-center animate-in fade-in duration-300">
                    <div className="w-16 h-16 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin mx-auto" />
                    <h3 className="text-xl font-extrabold text-slate-900">Initiating Settle Gateway</h3>
                    <p className="text-sm text-slate-500 font-semibold">Connecting to Mobile Money system to bill commission...</p>
                  </div>
                )}

                {momoStep === 2 && (
                  <div className="space-y-5 text-center animate-in zoom-in-95 duration-200">
                    <div className="w-20 h-36 bg-slate-800 border-[3px] border-slate-700 rounded-3xl mx-auto p-2 relative flex flex-col justify-between shadow-lg animate-bounce">
                      <div className="w-8 h-1.5 bg-slate-700 rounded-full mx-auto" />
                      <div className="bg-slate-100 rounded-lg p-2 text-left space-y-1.5 shadow-sm text-[8px] leading-tight font-mono border border-slate-200">
                        <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">Approve Payment?</p>
                        <p className="text-slate-600">Pay SORINA {(sorinaCommission || 0).toLocaleString()} RWF commission.</p>
                        <p className="text-slate-800 font-bold">1. Enter PIN to Pay</p>
                        <p className="text-slate-800 font-bold">2. Cancel</p>
                      </div>
                      <div className="w-4 h-4 bg-slate-700 rounded-full mx-auto" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-extrabold text-slate-900">Awaiting Authorization</h3>
                      <p className="text-sm text-slate-500 font-semibold px-2">
                        Simulated push transaction sent to **{paymentPhone}**. Enter your Mobile Money PIN on your phone to settle **{(sorinaCommission || 0).toLocaleString()} RWF** to SORINA.
                      </p>
                    </div>

                    {settlingError && (
                      <p className="text-xs text-red-500 font-bold">{settlingError}</p>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => setMomoStep(0)}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-colors"
                      >
                        Back
                      </button>
                      <button 
                        onClick={handleConfirmMomoPIN}
                        disabled={settlingLoading}
                        className="flex-1 py-2.5 rounded-xl bg-sorina-accent text-white font-extrabold text-sm hover:bg-sorina-accent/90 transition-colors shadow-md"
                      >
                        {settlingLoading ? 'Settling...' : 'Confirm PIN ✓'}
                      </button>
                    </div>
                  </div>
                )}

                {momoStep === 3 && (
                  <div className="space-y-4 text-center animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <h3 className="text-2xl font-black text-emerald-800">✓ Commission Settled</h3>
                    <p className="text-sm text-slate-500 font-medium">Verification filed, worker&apos;s CV updated, and trust score successfully boosted!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Applicants & Job Details Drawer ─── */}
      {isApplicantsDrawerOpen && selectedJobForApplicants && (
        <div className="fixed inset-0 z-[150] flex justify-end drawer-container">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
            onClick={() => setIsApplicantsDrawerOpen(false)}
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-lg h-full bg-white shadow-2xl overflow-y-auto animate-unwrap flex flex-col p-8 z-10 border-l border-slate-100">
            {/* Close Button */}
            <button 
              onClick={() => setIsApplicantsDrawerOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex-1 flex flex-col justify-between py-6">
              <div className="space-y-6">
                <div>
                  <span className="px-2.5 py-0.5 bg-sorina-accent/10 text-sorina-accent text-[10px] font-black uppercase rounded-md tracking-wider">
                    {selectedJobForApplicants.category}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2 mb-1">{selectedJobForApplicants.title}</h3>
                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    Budget: <span className="font-bold text-sorina-accent">{selectedJobForApplicants.budget}</span> · Location: <span className="font-bold text-slate-650">{selectedJobForApplicants.location}</span>
                  </p>
                </div>

                {/* Job Description Brief */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5">Job Description</h4>
                  <p className="text-xs text-slate-650 font-medium leading-relaxed max-h-24 overflow-y-auto pr-1">
                    {selectedJobForApplicants.description}
                  </p>
                </div>

                {/* Applicants List Section */}
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                    <span>Applicants ({applicants.length})</span>
                    {loadingApplicants && (
                      <div className="w-3.5 h-3.5 border-2 border-sorina-accent border-t-transparent rounded-full animate-spin" />
                    )}
                  </h4>

                  {applicantsError && (
                    <p className="text-xs text-red-500 font-bold p-3 bg-red-50 rounded-xl border border-red-200">{applicantsError}</p>
                  )}

                  {!loadingApplicants && applicants.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                      <p className="text-xs text-slate-400 italic font-semibold">No applications received yet for this task.</p>
                    </div>
                  ) : (
                    <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                      {applicants.map((app: any) => (
                        <div key={app._id} className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 transition-shadow hover:shadow-md">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200 shrink-0">
                                {app.workerId?.avatar ? (
                                  <img src={app.workerId.avatar} alt={app.workerId.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-xs font-black text-slate-500">{app.workerId?.name?.charAt(0) ?? 'W'}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">{app.workerId?.name || 'Worker'}</p>
                                <p className="text-[9px] text-slate-400 font-semibold">SORINA ID: #{app.workerId?.sorinaId || 'N/A'}</p>
                              </div>
                            </div>
                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full ${
                              app.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                              app.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {app.status}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs text-slate-650 font-semibold bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <div className="flex justify-between text-[10px] text-slate-400 font-black uppercase tracking-wider pb-1 border-b border-slate-100">
                              <span>Proposed Rate</span>
                              <span className="text-sorina-accent font-black">{app.proposedRate || 'N/A'}</span>
                            </div>
                            <p className="font-medium text-xs leading-relaxed pt-1.5 whitespace-pre-wrap">{app.message}</p>
                          </div>

                          {/* Action panel */}
                          {app.status === 'pending' && (
                            <div className="flex gap-2 pt-1.5">
                              <button 
                                onClick={() => handleAcceptApplication(app._id)}
                                className="flex-1 py-1.5 rounded-xl bg-sorina-accent text-white font-extrabold text-[10px] hover:bg-sorina-accent/90 transition-colors shadow-sm"
                              >
                                Accept & Hire ✓
                              </button>
                              <a 
                                href={`tel:${app.phone || app.workerId?.phone}`}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-655 font-bold text-[10px] hover:bg-slate-50 transition-colors flex items-center justify-center gap-1 shrink-0"
                              >
                                📞 Call
                              </a>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <Button 
                variant="ghost" 
                className="w-full mt-6"
                onClick={() => setIsApplicantsDrawerOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Worker Dashboard Component ────────────────────────────────
function WorkerDashboard() {
  const { data: session } = useSession()
  const router = useRouter()
  const { t, language } = useTranslation()
  const { profile, loading: profileLoading, updateProfile, refetch: refetchProfile } = useWorkerProfile()
  const { verifications, loading: verificationsLoading, refetch: refetchVerifications, settleCommission } = useVerifications()

  // Settle commission drawer states
  const [selectedVerification, setSelectedVerification] = useState<any>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [settlingPhone, setSettlingPhone] = useState('')
  const [momoStep, setMomoStep] = useState(0)
  const [settlingLoading, setSettlingLoading] = useState(false)
  const [settleError, setSettleError] = useState('')

  const handleOnboardingComplete = async (data: {
    nationalIdNumber: string
    nationalIdDocument: string
    specialization: string
    location: string
    skills: string[]
  }) => {
    await updateProfile({
      ...data,
      onboardingComplete: true
    })
    refetchProfile()
  }

  const user = profile?.user
  const workerProfile = profile?.profile
  const firstName = user?.name?.split(' ')[0] ?? 'Worker'

  const pendingVerifications = verifications.filter((v: any) => v.status === 'pending')
  const approvedVerifications = verifications.filter((v: any) => v.status === 'approved')

  const twentyFourHours = 24 * 60 * 60 * 1000
  const isUntrusted = pendingVerifications.some((v: any) => {
    const elapsed = new Date().getTime() - new Date(v.createdAt).getTime()
    return elapsed > twentyFourHours
  })

  const trustScore = isUntrusted ? 0 : (workerProfile?.trustScore ?? 0)
  const jobsCompleted = workerProfile?.jobsCompleted ?? 0
  const successRate = workerProfile?.successRate ?? 100

  // 1. Auto-open drawer on mount if there is a pending verification
  useEffect(() => {
    if (!loading && pendingVerifications.length > 0) {
      setSelectedVerification(pendingVerifications[0])
      setIsDrawerOpen(true)
    }
  }, [pendingVerifications.length, profileLoading, verificationsLoading])

  // 2. Click Anywhere on Dashboard to open the drawer if pending verifications exist
  const handleDashboardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (
      target.closest('button') || 
      target.closest('a') || 
      target.closest('.drawer-container') || 
      target.closest('.modal-container')
    ) {
      return
    }
    if (pendingVerifications.length > 0 && !isDrawerOpen) {
      if (!selectedVerification) {
        setSelectedVerification(pendingVerifications[0])
      }
      setIsDrawerOpen(true)
    }
  }

  // 3. Auto-open after 5 minutes automatically
  useEffect(() => {
    if (pendingVerifications.length === 0) return
    const interval = setInterval(() => {
      if (!isDrawerOpen) {
        if (!selectedVerification) {
          setSelectedVerification(pendingVerifications[0])
        }
        setIsDrawerOpen(true)
      }
    }, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [pendingVerifications, isDrawerOpen, selectedVerification])

  // 4. Listen for CustomEvent ('open-payment-drawer')
  useEffect(() => {
    const handleOpenPaymentDrawer = (e: Event) => {
      const v = (e as CustomEvent).detail
      if (v) {
        setSelectedVerification(v)
        setMomoStep(0)
        setIsDrawerOpen(true)
      }
    }
    window.addEventListener('open-payment-drawer', handleOpenPaymentDrawer)
    return () => window.removeEventListener('open-payment-drawer', handleOpenPaymentDrawer)
  }, [])

  // 5. Listen to clicks on "Dashboard" link
  useEffect(() => {
    const handleNavDashboardClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target && (target.innerText === 'Dashboard' || target.closest('[href="/dashboard"]'))) {
        if (pendingVerifications.length > 0 && !isDrawerOpen) {
          if (!selectedVerification) {
            setSelectedVerification(pendingVerifications[0])
          }
          setIsDrawerOpen(true)
        }
      }
    }
    window.addEventListener('click', handleNavDashboardClick)
    return () => window.removeEventListener('click', handleNavDashboardClick)
  }, [pendingVerifications, isDrawerOpen, selectedVerification])

  const handleInitiateSettle = (v: any) => {
    setSettleError('')
    setSelectedVerification(v)
    setSettlingPhone('')
    setMomoStep(0)
    setIsDrawerOpen(true)
  }

  useEffect(() => {
    if (momoStep === 0 || momoStep === 3) return
    let t1: any
    if (momoStep === 1) {
      t1 = setTimeout(() => setMomoStep(2), 2000)
    }
    return () => clearTimeout(t1)
  }, [momoStep])

  const handleConfirmPIN = async () => {
    setSettlingLoading(true)
    setSettleError('')
    try {
      await settleCommission(selectedVerification._id)
      setMomoStep(3)
      setTimeout(() => {
        setMomoStep(0)
        setIsDrawerOpen(false)
        setSelectedVerification(null)
        refetchVerifications()
        refetchProfile()
      }, 2000)
    } catch {
      setSettleError('Payment failed. Please verify your Mobile Money balance and try again.')
    } finally {
      setSettlingLoading(false)
    }
  }

  const loading = profileLoading || verificationsLoading

  return (
    <div 
      className="min-h-screen flex flex-col bg-sorina-bg font-sans"
      onClick={handleDashboardClick}
    >
      <Navbar
        user={{
          name: user?.name ?? '',
          role: workerProfile?.specialization ?? 'Worker',
          verified: workerProfile?.verified ?? false,
          avatarSrc: user?.avatar,
          sorinaId: user?.sorinaId,
        }}
        notificationCount={pendingVerifications.length}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">
            {loading ? <LoadingSkeleton /> : (
              <>
                {/* ── Untrusted Warning Alert ── */}
                {isUntrusted && (
                  <div className="p-5 bg-red-50 border-2 border-red-200 rounded-2xl flex items-start gap-4 shadow-sm animate-in zoom-in-95 duration-300">
                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-extrabold text-red-800 text-base">{t('dash_untrusted_alert')}</h3>
                      <p className="text-sm text-red-700 font-semibold mt-1 leading-relaxed">
                        {t('dash_untrusted_desc')}
                      </p>
                      <p className="text-xs text-red-600 font-bold mt-2">
                        {t('dash_untrusted_sub')}
                      </p>
                    </div>
                  </div>
                )}

                {/* ── Pending Commission Banner ── */}
                {!isUntrusted && pendingVerifications.length > 0 && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 animate-in slide-in-from-top duration-300">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-amber-600">
                      <Ico d="M12 8v4l3 3" />
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-950 text-sm">{t('dash_action_unsettled')}</h4>
                      <p className="text-xs text-amber-800 font-medium mt-0.5 leading-relaxed">
                        {t('dash_action_unsettled_desc')}
                      </p>
                    </div>
                  </div>
                )}

                {/* ── Welcome Header ── */}
                <div className="animate-in flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <H1 className="text-3xl md:text-4xl">
                      {t('dash_welcome')},{' '}
                      <span className="text-transparent bg-clip-text"
                        style={{ backgroundImage: 'linear-gradient(135deg, #7E6B9E, #574874)' }}>
                        {firstName} 👋
                      </span>
                    </H1>
                    <div className="flex items-center flex-wrap gap-2 mt-1.5">
                      <Body className="text-slate-500">{t('dash_snapshot')}</Body>
                      {user?.sorinaId && (
                        <span className="text-[10px] font-black tracking-widest text-sorina-accent bg-sorina-accent/10 px-2 py-0.5 rounded-full select-all">
                          {t('profile_sorina_id')}: #{user.sorinaId}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-3 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => router.push('/profile')}>
                      {t('profile_edit')}
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => router.push('/jobs')}>
                      {t('nav_browse_jobs')}
                    </Button>
                  </div>
                </div>

                {/* ── Stats Row ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in delay-100">
                  <StatCard label={t('dash_trust_score')} value={isUntrusted ? `0% (${t('dash_pending') === 'Bitegereje' ? 'Gahagaritswe' : 'Suspended'})` : `${trustScore}%`} accentColor={isUntrusted ? "orange" : "accent"}
                    icon={<Ico d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />} />
                  <StatCard label={t('dash_jobs_completed')} value={jobsCompleted} accentColor="light"
                    icon={<Ico d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />} />
                  <StatCard label={t('dash_recent_verifications')} value={approvedVerifications.length} accentColor="purple"
                    icon={<Ico d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />} />
                  <StatCard label={t('dash_success_rate')} value={`${successRate}%`} accentColor="orange"
                    icon={<Ico d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />} />
                </div>

                 {/* ── Trust Score + Verification Status ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in delay-200">
                  <Card variant="bordered" className="lg:col-span-1">
                    <CardBody className="flex flex-col items-center py-8 gap-4">
                      <Label>{t('dash_trust_score')}</Label>
                      <TrustScoreRing score={trustScore} size="lg" animated label={t('dash_trust_score')} />
                      <div className="text-center">
                        <p className="text-xs text-sorina-muted/60 mt-1">
                          {language === 'rw' 
                            ? `Yubakiye ku mirimo ${approvedVerifications.length} yemejwe` 
                            : `Based on ${approvedVerifications.length} verified jobs & client reviews`}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" className="w-full mt-2"
                        onClick={() => router.push('/profile')}>
                        {t('profile_preview_cv')} ↗
                      </Button>
                    </CardBody>
                  </Card>

                  <Card variant="bordered" className="lg:col-span-2">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <H1 as="h3" className="text-lg">{t('dash_verification_status')}</H1>
                          <Body className="text-xs mt-0.5">
                            {approvedVerifications.length} {language === 'rw' ? 'byemejwe' : 'approved'} · {pendingVerifications.length} {language === 'rw' ? 'bitegereje' : 'pending'}
                          </Body>
                        </div>
                        <Badge variant={workerProfile?.verified ? 'verified' : 'pending'} dot size="md">
                          {workerProfile?.verified ? `✓ ${language === 'rw' ? 'Byemejwe' : 'Verified'}` : language === 'rw' ? 'Bitegereje' : 'Pending'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardBody className="pt-4">
                      <div className="space-y-0">
                        <VerifyRow 
                          label="National ID Verification" 
                          passed={workerProfile?.nationalIdVerified ?? false} 
                          detailText={workerProfile?.nationalIdNumber}
                          documentUrl={workerProfile?.nationalIdDocument}
                        />
                        <VerifyRow label="Skills Assessment" passed={workerProfile?.skillsVerified ?? false} />
                        <VerifyRow label="Background Check" passed={workerProfile?.backgroundChecked ?? false} />
                        <VerifyRow label="Reference Check" passed={workerProfile?.referencesVerified ?? false} />
                      </div>

                      {approvedVerifications.length === 0 ? (
                        <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                            <Ico d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" className="text-amber-600 w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">No verifications yet</p>
                            <p className="text-xs text-sorina-muted mt-0.5">
                              Share your profile with employers so they can submit verifications that build your Trust Score.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-5 rounded-xl bg-sorina-accent/5 border border-sorina-accent/20 p-4 flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-sorina-accent/15 flex items-center justify-center shrink-0">
                            <Ico d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" className="text-sorina-accent w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {approvedVerifications.length} Verification{approvedVerifications.length > 1 ? 's' : ''} Approved!
                            </p>
                            <p className="text-xs text-sorina-muted mt-0.5">
                              Your profile is being built. Keep getting verified to increase your Trust Score.
                            </p>
                          </div>
                        </div>
                      )}
                    </CardBody>
                  </Card>
                </div>

                {/* ── Recent Verifications ── */}
                <div className="animate-in delay-300">
                  <SectionHeader
                    title="Recent Verifications"
                    subtitle="Employer feedback that builds your SORINA CV"
                    action={
                      <Button variant="ghost" size="sm" onClick={() => router.push('/reviews')}>
                        View All →
                      </Button>
                    }
                    className="mb-5"
                  />

                  {verifications.length === 0 ? (
                    <Card variant="bordered" className="p-12 text-center">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Ico d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" className="text-slate-400 w-8 h-8" />
                      </div>
                      <p className="font-bold text-slate-900 text-lg mb-2">No verifications yet</p>
                      <p className="text-slate-500 mb-6 max-w-sm mx-auto">
                        After you complete work, ask your employer to verify your job at{' '}
                        <span className="font-bold text-sorina-accent">sorina.rw/verify</span>
                      </p>
                      <Button variant="primary" onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/verify?workerId=${user?._id}`)
                      }}>
                        Copy Verify Link
                      </Button>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {verifications.slice(0, 4).map((v: any) => {
                        const isOverdue = v.status === 'pending' && (new Date().getTime() - new Date(v.createdAt).getTime() > twentyFourHours)
                        
                        return (
                          <Card key={v._id} variant="bordered" hoverable>
                            <CardBody className="flex flex-col justify-between h-full">
                              <div className="flex items-start gap-3">
                                <Avatar name={v.verifierName} size="md" className="mt-0.5" />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-semibold text-slate-900">{v.workProvided}</p>
                                    <Badge variant={v.status === 'approved' ? 'verified' : isOverdue ? 'untrusted' : 'pending'} dot size="sm">
                                      {v.status === 'approved' ? 'Verified' : isOverdue ? '⚠️ Overdue' : 'Pending'}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-sorina-muted mt-0.5">{v.verifierName}
                                    {v.companyName ? ` · ${v.companyName}` : ''}</p>
                                  
                                  <div className="flex items-center gap-1.5 mt-2">
                                    {[1,2,3,4,5].map(s => (
                                      <svg key={s} className={`w-3.5 h-3.5 ${s <= v.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                      </svg>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Interactive Settle Commission Box */}
                              {v.status === 'pending' && (
                                <div className={`mt-4 p-4 border rounded-xl space-y-2 animate-in slide-in-from-bottom duration-200 ${isOverdue ? 'bg-red-50/50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                                  <div className="flex justify-between items-center text-xs font-bold">
                                    <span className={isOverdue ? 'text-red-800' : 'text-slate-700'}>
                                      {isOverdue ? '⚠️ Settle Platform Commission immediately:' : 'Platform Commission (5%):'}
                                    </span>
                                    <span className="text-sorina-accent font-black text-sm">{(v.sorinaCommission || 0).toLocaleString()} RWF</span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                                    {isOverdue 
                                      ? 'Your profile is suspended due to this unsettled invoice. Settle now to instantly restore your 100% verified status.'
                                      : 'Settle within the 24-hour grace period to officially record this work experience on your CV.'}
                                  </p>
                                  <button 
                                    onClick={() => handleInitiateSettle(v)}
                                    className="w-full mt-1.5 py-2 rounded-lg bg-sorina-accent text-white font-extrabold text-xs hover:bg-sorina-accent/90 transition-all text-center shadow-glow-light"
                                  >
                                    Settle Commission Now ✓
                                  </button>
                                </div>
                              )}
                            </CardBody>
                          </Card>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="h-8" />
              </>
            )}
          </div>
        </main>
      </div>

      {/* ─── Sliding 3D Unwrapping Payout Drawer ─── */}
      {isDrawerOpen && selectedVerification && (
        <div className="fixed inset-0 z-[150] flex justify-end drawer-container">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-md md:max-w-lg h-full bg-white shadow-2xl overflow-y-auto animate-unwrap flex flex-col p-8 z-10 border-l border-slate-100">
            {/* Close Button */}
            <button 
              onClick={() => setIsDrawerOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {momoStep === 0 ? (
              <div className="flex-1 flex flex-col justify-between py-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 mb-2">SORINA Secure Payout</h3>
                    <p className="text-sm text-slate-500 font-semibold">Settle outstanding commission to verify and build your CV.</p>
                  </div>

                  {/* Consent Warning Box */}
                  <div className="bg-sorina-accent/[0.03] border-2 border-sorina-accent/10 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2.5 text-sorina-accent font-extrabold text-sm uppercase tracking-wider">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                      <span>Consent Statement</span>
                    </div>
                    <p className="text-xs text-slate-650 font-semibold leading-relaxed">
                      By completing this transaction, you agree to settle the mandatory <span className="font-extrabold text-slate-950">5% commission</span> (amounting to <span className="font-black text-sorina-accent">{(selectedVerification.sorinaCommission || 0).toLocaleString()} RWF</span>) on your wage of <span className="font-bold">{(selectedVerification.paidAmount || 0).toLocaleString()} RWF</span> received from <span className="font-bold">{selectedVerification.verifierName}</span>. 
                      Once paid, your work experience will be approved and permanently recorded on your official verified SORINA CV.
                    </p>
                  </div>

                  {/* Invoice Summary */}
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Invoice Summary</h4>
                    <div className="space-y-2 text-sm font-semibold text-slate-700">
                      <div className="flex justify-between">
                        <span>Work Experience:</span>
                        <span className="text-slate-900">{selectedVerification.workProvided}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Employer:</span>
                        <span className="text-slate-900">{selectedVerification.verifierName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Wage Paid:</span>
                        <span className="text-slate-950 font-bold">{(selectedVerification.paidAmount || 0).toLocaleString()} RWF</span>
                      </div>
                      <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-extrabold text-slate-900">
                        <span>SORINA Commission (5%):</span>
                        <span className="text-sorina-accent font-black">{(selectedVerification.sorinaCommission || 0).toLocaleString()} RWF</span>
                      </div>
                    </div>
                  </div>

                  {/* Phone input to pay */}
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-slate-700">MTN / Airtel Mobile Money Number *</label>
                    <input 
                      type="tel" 
                      required 
                      value={settlingPhone} 
                      onChange={e => setSettlingPhone(e.target.value)}
                      placeholder="e.g. 078XXXXXXX" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-6">
                  <Button 
                    variant="primary" 
                    className="w-full py-4 text-base font-extrabold"
                    disabled={!settlingPhone}
                    onClick={() => setMomoStep(1)}
                  >
                    Pay &amp; Settle Commission Now ✓
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full"
                    onClick={() => setIsDrawerOpen(false)}
                  >
                    Pay Later
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center py-6 modal-container">
                {momoStep === 1 && (
                  <div className="space-y-4 text-center animate-in fade-in duration-300">
                    <div className="w-16 h-16 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin mx-auto" />
                    <h3 className="text-xl font-extrabold text-slate-900">Initiating Settle Gateway</h3>
                    <p className="text-sm text-slate-500 font-semibold">Connecting to Mobile Money system to bill commission...</p>
                  </div>
                )}

                {momoStep === 2 && (
                  <div className="space-y-5 text-center animate-in zoom-in-95 duration-200">
                    <div className="w-20 h-36 bg-slate-800 border-[3px] border-slate-700 rounded-3xl mx-auto p-2 relative flex flex-col justify-between shadow-lg animate-bounce">
                      <div className="w-8 h-1.5 bg-slate-700 rounded-full mx-auto" />
                      <div className="bg-slate-100 rounded-lg p-2 text-left space-y-1.5 shadow-sm text-[8px] leading-tight font-mono border border-slate-200">
                        <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">Approve Payment?</p>
                        <p className="text-slate-600">Pay SORINA {(selectedVerification.sorinaCommission || 0).toLocaleString()} RWF commission.</p>
                        <p className="text-slate-800 font-bold">1. Enter PIN to Pay</p>
                        <p className="text-slate-800 font-bold">2. Cancel</p>
                      </div>
                      <div className="w-4 h-4 bg-slate-700 rounded-full mx-auto" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-extrabold text-slate-900">Awaiting Authorization</h3>
                      <p className="text-sm text-slate-500 font-semibold px-2">
                        Simulated push transaction sent. Enter your Mobile Money PIN on your phone to settle **{(selectedVerification.sorinaCommission || 0).toLocaleString()} RWF** to SORINA.
                      </p>
                    </div>

                    {settleError && (
                      <p className="text-xs text-red-500 font-bold">{settleError}</p>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => setMomoStep(0)}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-colors"
                      >
                        Back
                      </button>
                      <button 
                        onClick={handleConfirmPIN}
                        disabled={settlingLoading}
                        className="flex-1 py-2.5 rounded-xl bg-sorina-accent text-white font-extrabold text-sm hover:bg-sorina-accent/90 transition-colors shadow-md"
                      >
                        {settlingLoading ? 'Settling...' : 'Confirm PIN ✓'}
                      </button>
                    </div>
                  </div>
                )}

                {momoStep === 3 && (
                  <div className="space-y-4 text-center animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <h3 className="text-2xl font-black text-emerald-800">✓ Commission Settled</h3>
                    <p className="text-sm text-slate-500 font-medium">Reactivating your verified profile, restoring your full Trust Score, and publishing your SORINA CV!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Onboarding Wizard */}
      <OnboardingModal 
        isOpen={!loading && workerProfile && !workerProfile.onboardingComplete} 
        onComplete={handleOnboardingComplete} 
      />
    </div>
  )
}

// ─── Entry Export Component ──────────────────────────────────
export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-sorina-bg flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (status === 'unauthenticated') {
    router.push('/login')
    return null
  }

  // Route to the appropriate dashboard component based on role
  if (session?.user && (session.user as any).role === 'client') {
    return <EmployerDashboard />
  }

  return <WorkerDashboard />
}
