'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import { SectionHeader } from '@/app/components/ui/SectionHeader'
import { Card } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { useJobs, useWorkerProfile } from '@/lib/hooks'
import { useTranslation } from '@/app/context/LanguageContext'

const CATEGORIES = ['All', 'Electrical', 'Solar Energy', 'Plumbing', 'IT Support', 'Cleaning', 'Mechanic', 'Appliance Repair', 'Construction']

export default function JobsPage() {
  const { data: session, status } = useSession()
  const { t, language } = useTranslation()
  const currentUserId = (session?.user as any)?.id
  const router = useRouter()
  const { profile } = useWorkerProfile()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [showPostForm, setShowPostForm] = useState(false)
  const [posting, setPosting] = useState(false)
  const [postForm, setPostForm] = useState({ title: '', location: '', budget: '', category: 'Electrical', urgency: 'Medium', description: '' })

  const { jobs, loading, refetch } = useJobs({ category: category === 'All' ? undefined : category, search: search || undefined })

  // Application Drawer States
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [isApplyDrawerOpen, setIsApplyDrawerOpen] = useState(false)
  const [applyMessage, setApplyMessage] = useState('')
  const [proposedRate, setProposedRate] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [sorinaIdInput, setSorinaIdInput] = useState('')
  const [applyingError, setApplyingError] = useState('')
  const [applyingSuccess, setApplyingSuccess] = useState(false)
  const [submittingApplication, setSubmittingApplication] = useState(false)

  // View Applicants Drawer States (for Job Poster)
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState<any>(null)
  const [isApplicantsDrawerOpen, setIsApplicantsDrawerOpen] = useState(false)
  const [applicants, setApplicants] = useState<any[]>([])
  const [loadingApplicants, setLoadingApplicants] = useState(false)
  const [applicantsError, setApplicantsError] = useState('')

  if (status === 'unauthenticated') { router.push('/login'); return null }

  const user = profile?.user

  const handleOpenApplyDrawer = (job: any) => {
    setSelectedJob(job)
    setApplyMessage('')
    setProposedRate(job.budget || '')
    setContactPhone(user?.phone || '')
    setSorinaIdInput(user?.sorinaId || '')
    setApplyingError('')
    setApplyingSuccess(false)
    setIsApplyDrawerOpen(true)
  }

  const handleOpenApplicantsDrawer = async (job: any) => {
    setSelectedJobForApplicants(job)
    setIsApplicantsDrawerOpen(true)
    setLoadingApplicants(true)
    setApplicantsError('')
    try {
      const token = (session as any)?.backendToken
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/job/${job._id}`, {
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
      const token = (session as any)?.backendToken
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${appId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status: 'accepted' })
      })
      if (!res.ok) throw new Error('Failed to accept application')
      
      if (selectedJobForApplicants) {
        handleOpenApplicantsDrawer(selectedJobForApplicants)
      }
      refetch()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingApplication(true)
    setApplyingError('')
    try {
      const token = (session as any)?.backendToken
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          jobId: selectedJob._id,
          message: applyMessage,
          proposedRate,
          phone: contactPhone,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit application')

      setApplyingSuccess(true)
      setTimeout(() => {
        setIsApplyDrawerOpen(false)
        setSelectedJob(null)
      }, 2000)
    } catch (err: any) {
      setApplyingError(err.message)
    } finally {
      setSubmittingApplication(false)
    }
  }

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault()
    setPosting(true)
    try {
      const token = (session as any)?.backendToken
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(postForm),
      })
      if (!res.ok) throw new Error('Failed to post job')
      setShowPostForm(false)
      setPostForm({ title: '', location: '', budget: '', category: 'Electrical', urgency: 'Medium', description: '' })
      refetch()
    } catch {
      alert('Failed to post job. Please try again.')
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="min-h-screen bg-sorina-bg flex flex-col">
      <Navbar user={{ name: user?.name ?? '', role: profile?.profile?.specialization ?? 'Worker', verified: false, sorinaId: user?.sorinaId }} notificationCount={0} />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto overflow-hidden">
        <Sidebar className="w-64 shrink-0 hidden lg:block" />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          <SectionHeader
            title={t('nav_browse_jobs')}
            subtitle={t('jobs_browse_subtitle')}
            action={
              <Button variant="primary" onClick={() => setShowPostForm(!showPostForm)}>
                {showPostForm ? (language === 'rw' ? 'Guhagarika' : 'Cancel') : '+ ' + t('jobs_post_job')}
              </Button>
            }
          />

          {/* Post Job Form */}
          {showPostForm && (
            <Card className="mt-6 p-8 border border-slate-200 animate-in">
              <h3 className="text-xl font-bold text-slate-900 mb-6">{t('jobs_create_title')}</h3>
              <form onSubmit={handlePostJob} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-full space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">{(language === 'rw' ? "Izina ry'Akazi" : "Job Title") + " *"}</label>
                  <input required value={postForm.title} onChange={e => setPostForm({ ...postForm, title: e.target.value })}
                    placeholder="e.g. Residential Electrical Wiring"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">{t('profile_location') + " *"}</label>
                  <input required value={postForm.location} onChange={e => setPostForm({ ...postForm, location: e.target.value })}
                    placeholder="e.g. Kigali, Kimironko"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">{t('jobs_budget') + " *"}</label>
                  <input required value={postForm.budget} onChange={e => setPostForm({ ...postForm, budget: e.target.value })}
                    placeholder="e.g. RWF 50,000 – 100,000"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">{(language === 'rw' ? 'Icyiciro' : 'Category') + ' *'}</label>
                  <select value={postForm.category} onChange={e => setPostForm({ ...postForm, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none">
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">{t('jobs_urgency')}</label>
                  <select value={postForm.urgency} onChange={e => setPostForm({ ...postForm, urgency: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none">
                    <option>Low</option><option>Medium</option><option>High</option>
                  </select>
                </div>
                <div className="col-span-full space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">{(language === 'rw' ? 'Ibisobanuro' : 'Description') + ' *'}</label>
                  <textarea required value={postForm.description} onChange={e => setPostForm({ ...postForm, description: e.target.value })}
                    placeholder={language === 'rw' ? 'Sobanura neza ibyo iri kazi risaba...' : 'Describe the job requirements in detail...'}
                    rows={4} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none resize-none" />
                </div>
                <div className="col-span-full">
                  <Button type="submit" variant="primary" disabled={posting} className="w-full py-4 text-lg">
                    {posting ? (language === 'rw' ? 'Birimo Gutangazwa...' : 'Posting...') : t('jobs_post_job')}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Search + Filters */}
          <div className="mt-8 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={language === 'rw' ? 'Shakisha akazi...' : 'Search jobs...'}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map(c => {
                const getCategoryLabel = (cat: string) => {
                  if (language !== 'rw') return cat
                  switch (cat) {
                    case 'All': return 'Byose'
                    case 'Electrical': return 'Amashanyarazi'
                    case 'Solar Energy': return 'Imirasire y\'Izuba'
                    case 'Plumbing': return 'Imiyoboro'
                    case 'IT Support': return 'Tekinoroji'
                    case 'Cleaning': return 'Isuku'
                    case 'Mechanic': return 'Ubukanishi'
                    case 'Appliance Repair': return 'Ibikoresho'
                    case 'Construction': return 'Ubwubatsi'
                    default: return cat
                  }
                }
                return (
                  <button key={c} onClick={() => setCategory(c)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${category === c ? 'bg-sorina-accent text-white shadow-glow-accent' : 'bg-white border border-slate-200 text-slate-600 hover:border-sorina-accent hover:text-sorina-accent'}`}>
                    {getCategoryLabel(c)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Job Listings */}
          <div className="mt-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1,2,3,4].map(i => <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />)}
              </div>
            ) : jobs.length === 0 ? (
              <Card className="p-16 text-center border border-slate-200">
                <p className="text-2xl font-bold text-slate-900 mb-2">{language === 'rw' ? 'Nta mirimo yabonetse' : 'No jobs found'}</p>
                <p className="text-slate-500 mb-6">{language === 'rw' ? 'Gerageza ikindi cyiciro cyangwa andika ikindi kintu, cyangwa ube uwa mbere mu gutanga akazi!' : 'Try a different category or search term, or be the first to post one!'}</p>
                <Button variant="primary" onClick={() => setShowPostForm(true)}>{language === 'rw' ? 'Tanga Akazi ka Mbere' : 'Post the First Job'}</Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job: any) => (
                  <Card key={job._id} className="p-6 border border-slate-200 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-lg">
                        {language === 'rw' ? (
                          job.category === 'Electrical' ? 'Amashanyarazi' :
                          job.category === 'Solar Energy' ? 'Imirasire' :
                          job.category === 'Plumbing' ? 'Imiyoboro' :
                          job.category === 'IT Support' ? 'Tekinoroji' :
                          job.category === 'Cleaning' ? 'Isuku' :
                          job.category === 'Mechanic' ? 'Ubukanishi' :
                          job.category === 'Appliance Repair' ? 'Ibikoresho' :
                          job.category === 'Construction' ? 'Ubwubatsi' : job.category
                        ) : job.category}
                      </span>
                      {job.urgency === 'High' && (
                        <span className="px-3 py-1 bg-red-50 text-red-600 text-xs font-bold uppercase rounded-lg flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" /> {language === 'rw' ? 'Kihutirwa' : 'Urgent'}
                        </span>
                      )}
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 mb-1">{job.title}</h4>
                    
                    {/* Posted By (Client details) */}
                    <div className="flex items-center gap-2 mb-3 mt-1.5">
                      <div className="w-7 h-7 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200 shrink-0">
                        {job.clientId?.avatar ? (
                          <img src={job.clientId.avatar} alt={job.clientId.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] font-black text-slate-500">{job.clientId?.name?.charAt(0) ?? 'C'}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{job.clientId?.name || (language === 'rw' ? 'Umukoresha Utazwi' : 'Anonymous Client')}</p>
                        <p className="text-[9px] text-slate-400 font-semibold">
                          {job.createdAt ? new Date(job.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-500 mb-1 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                      {job.location}
                    </p>
                    {job.description && <p className="text-sm text-slate-650 mt-2 line-clamp-2 leading-relaxed">{job.description}</p>}
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">{t('jobs_budget')}</p>
                        <p className="text-lg font-black text-sorina-accent">{job.budget}</p>
                      </div>
                      {((job.clientId?._id || job.clientId) === currentUserId) ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleOpenApplicantsDrawer(job)}
                          className="border-sorina-accent/40 text-sorina-accent hover:bg-sorina-accent/5 font-extrabold"
                        >
                          {t('jobs_view_applicants')}
                        </Button>
                      ) : (
                        <Button variant="primary" size="sm" onClick={() => handleOpenApplyDrawer(job)}>{t('jobs_apply_now')}</Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ─── Apply for Job Drawer ─── */}
      {isApplyDrawerOpen && selectedJob && (
        <div className="fixed inset-0 z-[150] flex justify-end drawer-container">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
            onClick={() => setIsApplyDrawerOpen(false)}
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-md h-full bg-white shadow-2xl overflow-y-auto animate-unwrap flex flex-col p-8 z-10 border-l border-slate-100">
            {/* Close Button */}
            <button 
              onClick={() => setIsApplyDrawerOpen(false)}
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
                    {language === 'rw' ? (
                      selectedJob.category === 'Electrical' ? 'Amashanyarazi' :
                      selectedJob.category === 'Solar Energy' ? 'Imirasire' :
                      selectedJob.category === 'Plumbing' ? 'Imiyoboro' :
                      selectedJob.category === 'IT Support' ? 'Tekinoroji' :
                      selectedJob.category === 'Cleaning' ? 'Isuku' :
                      selectedJob.category === 'Mechanic' ? 'Ubukanishi' :
                      selectedJob.category === 'Appliance Repair' ? 'Ibikoresho' :
                      selectedJob.category === 'Construction' ? 'Ubwubatsi' : selectedJob.category
                    ) : selectedJob.category}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2 mb-1">{selectedJob.title}</h3>
                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    {language === 'rw' ? 'Byatanzwe na' : 'Posted by'} <span className="font-bold text-slate-700">{selectedJob.clientId?.name || 'Client'}</span>
                  </p>
                </div>

                {/* Job Brief */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400">{language === 'rw' ? 'Ibisobanuro by\'Akazi' : 'Job Description'}</h4>
                  <p className="text-xs text-slate-650 font-medium leading-relaxed max-h-24 overflow-y-auto">
                    {selectedJob.description}
                  </p>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-xs font-bold">
                    <span className="text-slate-500">{language === 'rw' ? 'Ingengo y\'Imari:' : 'Proposed Budget:'}</span>
                    <span className="text-sorina-accent font-black">{selectedJob.budget}</span>
                  </div>
                </div>

                {applyingSuccess ? (
                  <div className="py-12 text-center space-y-4 animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h4 className="text-xl font-bold text-slate-800">{language === 'rw' ? 'Ubusabe Bwoherejwe' : 'Application Submitted'}</h4>
                    <p className="text-xs text-slate-500">{language === 'rw' ? 'Gushimishwa kwawe n\'aka kazi kometse kuri CV yawe. Umukoresha aramenyeshwa.' : 'Your professional interest has been recorded. The client will be notified.'}</p>
                  </div>
                ) : (
                  <form onSubmit={handleApplySubmit} className="space-y-4">
                    {applyingError && (
                      <p className="text-xs text-red-500 font-bold p-3 bg-red-50 rounded-xl border border-red-200">{applyingError}</p>
                    )}
                    
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">{t('jobs_sorina_id_sync')} *</label>
                      <input 
                        type="text" 
                        required
                        maxLength={6}
                        value={sorinaIdInput}
                        onChange={e => setSorinaIdInput(e.target.value)}
                        placeholder="e.g. 123456"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-sm tracking-widest text-center"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">{t('jobs_proposed_rate')} *</label>
                      <input 
                        type="text" 
                        required
                        value={proposedRate}
                        onChange={e => setProposedRate(e.target.value)}
                        placeholder="e.g. RWF 45,000"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">{t('profile_phone')} *</label>
                      <input 
                        type="tel" 
                        required
                        value={contactPhone}
                        onChange={e => setContactPhone(e.target.value)}
                        placeholder="e.g. 078XXXXXXX"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">{language === 'rw' ? 'Ibwirwarize / Ubutumwa *' : 'Introduce Yourself / Message *'}</label>
                      <textarea 
                        required
                        value={applyMessage}
                        onChange={e => setApplyMessage(e.target.value)}
                        placeholder={language === 'rw' ? 'Sobanura impamvu ufite ubushobozi bw\'iri kazi...' : 'Explain why you are qualified for this task...'}
                        rows={4}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sorina-accent outline-none text-xs leading-relaxed resize-none"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      variant="primary" 
                      className="w-full py-4 text-base font-extrabold mt-4"
                      disabled={submittingApplication}
                    >
                      {submittingApplication ? (language === 'rw' ? 'Birimo koherezwa...' : 'Submitting...') : (language === 'rw' ? 'Saba Akazi ✓' : 'Submit Application ✓')}
                    </Button>
                  </form>
                )}
              </div>

              {!applyingSuccess && (
                <Button 
                  variant="ghost" 
                  className="w-full mt-4"
                  onClick={() => setIsApplyDrawerOpen(false)}
                >
                  {language === 'rw' ? 'Guhagarika' : 'Cancel'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
             {/* ─── Applicants & Job Details Drawer (for Job Creator) ─── */}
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
                    {language === 'rw' ? (
                      selectedJobForApplicants.category === 'Electrical' ? 'Amashanyarazi' :
                      selectedJobForApplicants.category === 'Solar Energy' ? 'Imirasire' :
                      selectedJobForApplicants.category === 'Plumbing' ? 'Imiyoboro' :
                      selectedJobForApplicants.category === 'IT Support' ? 'Tekinoroji' :
                      selectedJobForApplicants.category === 'Cleaning' ? 'Isuku' :
                      selectedJobForApplicants.category === 'Mechanic' ? 'Ubukanishi' :
                      selectedJobForApplicants.category === 'Appliance Repair' ? 'Ibikoresho' :
                      selectedJobForApplicants.category === 'Construction' ? 'Ubwubatsi' : selectedJobForApplicants.category
                    ) : selectedJobForApplicants.category}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2 mb-1">{selectedJobForApplicants.title}</h3>
                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    {language === 'rw' ? 'Ingengo y\'Imari:' : 'Budget:'} <span className="font-bold text-sorina-accent">{selectedJobForApplicants.budget}</span> · {language === 'rw' ? 'Ahantu:' : 'Location:'} <span className="font-bold text-slate-655">{selectedJobForApplicants.location}</span>
                  </p>
                </div>

                {/* Job Description Brief */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5">{language === 'rw' ? 'Ibisobanuro by\'Akazi' : 'Job Description'}</h4>
                  <p className="text-xs text-slate-655 font-medium leading-relaxed max-h-24 overflow-y-auto pr-1">
                    {selectedJobForApplicants.description}
                  </p>
                </div>

                {/* Applicants List Section */}
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                    <span>{language === 'rw' ? 'Abasabye Akazi' : 'Applicants'} ({applicants.length})</span>
                    {loadingApplicants && (
                      <div className="w-3.5 h-3.5 border-2 border-sorina-accent border-t-transparent rounded-full animate-spin" />
                    )}
                  </h4>

                  {applicantsError && (
                    <p className="text-xs text-red-500 font-bold p-3 bg-red-50 rounded-xl border border-red-200">{applicantsError}</p>
                  )}

                  {!loadingApplicants && applicants.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                      <p className="text-xs text-slate-400 italic font-semibold">{language === 'rw' ? 'Nta muntu urasaba iri kazi.' : 'No applications received yet for this task.'}</p>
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
                                <p className="text-xs font-bold text-slate-900 truncate">{app.workerId?.name || (language === 'rw' ? 'Umukozi' : 'Worker')}</p>
                                  <p className="text-[9px] text-slate-400 font-semibold">{t('profile_sorina_id')}: #{app.workerId?.sorinaId || 'N/A'}</p>
                              </div>
                            </div>
                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full ${
                              app.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                              app.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {language === 'rw' ? (
                                app.status === 'accepted' ? 'Byemejwe' :
                                app.status === 'rejected' ? 'Byanzwe' : 'Bitegereje'
                              ) : app.status}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs text-slate-655 font-semibold bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <div className="flex justify-between text-[10px] text-slate-450 font-black uppercase tracking-wider pb-1 border-b border-slate-100">
                              <span>{language === 'rw' ? 'Igiciro Asaba' : 'Proposed Rate'}</span>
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
                                {language === 'rw' ? 'Emeza & Hira ✓' : 'Accept & Hire ✓'}
                              </button>
                              <a 
                                href={`tel:${app.phone || app.workerId?.phone}`}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-655 font-bold text-[10px] hover:bg-slate-50 transition-colors flex items-center justify-center gap-1 shrink-0"
                              >
                                📞 {language === 'rw' ? 'Hamagara' : 'Call'}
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
                {t('action_close')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
