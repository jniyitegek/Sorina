'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { TrustScoreRing } from '@/app/components/ui/TrustScoreRing'
import { useTranslation } from '@/app/context/LanguageContext'

// ─── Mock Data for Landing Page ───────────────────────────────────────
const topWorkers = [
  {
    id: 'w1',
    name: 'Amahoro N.',
    role: 'Master Electrician',
    score: 98,
    jobs: 147,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
  },
  {
    id: 'w2',
    name: 'Jean-Baptiste M.',
    role: 'Auto Mechanic',
    score: 95,
    jobs: 89,
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
  },
  {
    id: 'w3',
    name: 'Claudine U.',
    role: 'Professional Cleaner',
    score: 96,
    jobs: 210,
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop',
  },
  {
    id: 'w4',
    name: 'Eric K.',
    role: 'Plumbing Specialist',
    score: 99,
    jobs: 64,
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&auto=format&fit=crop',
  }
]

const topJobs = [
  {
    id: 'j1',
    title: 'Complete Home Wiring',
    location: 'Kigali, Kabeza',
    budget: 'RWF 850,000',
    category: 'Electrical',
    urgency: 'High',
  },
  {
    id: 'j2',
    title: 'Short-term Cleaning',
    location: 'Kigali, Kacyiru',
    budget: 'RWF 15,000',
    category: 'Cleaning',
    urgency: 'Medium',
  },
  {
    id: 'j3',
    title: 'Vehicle Diagnostics',
    location: 'Musanze, Northern Province',
    budget: 'RWF 25,000',
    category: 'Mechanic',
    urgency: 'Medium',
  }
]

export default function HomePage() {
  const { data: session } = useSession()
  const { t } = useTranslation()
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans overflow-x-hidden">
      {/* ─── Public Navbar ─── */}
      <header className="w-full h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 md:px-12 lg:px-20 shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          {/* Logo Mask */}
          <div 
            className="w-[120px] h-[40px] bg-sorina-accent"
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
        </div>
        
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#the-sorina-cv" className="text-sm font-semibold text-slate-600 hover:text-sorina-accent transition-colors">{t('hero_the_cv')}</Link>
          <Link href="/workers" className="text-sm font-semibold text-slate-600 hover:text-sorina-accent transition-colors">{t('landing_verified_workers')}</Link>
          <Link href="/verify" className="text-sm font-semibold text-slate-600 hover:text-sorina-accent transition-colors">{t('landing_verify_someone')}</Link>
        </nav>

        <div className="flex items-center gap-4">
          {session?.user ? (
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-sorina-accent text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-glow-light flex items-center gap-2">
              <span>{t('hero_go_dashboard')}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block text-sm font-bold text-sorina-accent hover:opacity-80 transition-opacity">
                {t('nav_login')}
              </Link>
              <Link href="/login" className="px-5 py-2.5 rounded-xl bg-sorina-accent text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-glow-light">
                {t('hero_start_cv')}
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* ─── Hero Section ─── */}
        <section className="px-6 md:px-12 lg:px-20 py-12 lg:py-20 flex justify-center">
          <div className="max-w-[1440px] mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center min-h-[calc(100vh-160px)]">
            
            {/* Text Content */}
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 leading-[1.1] tracking-tight">
                {t('hero_title')}
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-lg">
                {t('hero_subtitle')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  href={session?.user ? "/dashboard" : "/login"}
                  className="px-8 py-4 rounded-xl bg-gradient-to-r from-sorina-accent-light to-sorina-accent text-white font-bold text-lg hover:scale-105 transition-transform shadow-glow-light flex items-center justify-center text-center"
                >
                  {session?.user ? t('hero_go_dashboard') : t('hero_start_cv')}
                </Link>
                <Link
                  href="/verify"
                  className="px-8 py-4 rounded-xl bg-white border-2 border-slate-200 text-slate-700 font-bold text-lg hover:border-sorina-accent hover:text-sorina-accent transition-colors shadow-sm flex items-center justify-center text-center"
                >
                  {t('landing_verify_someone')}
                </Link>
              </div>
              
              {/* Social Proof */}
              <div className="pt-8 flex items-center gap-4 text-sm font-medium text-slate-500">
                <div className="flex -space-x-3">
                  <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" alt="User" />
                  <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=100&auto=format&fit=crop" alt="User" />
                  <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" alt="User" />
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">+5k</div>
                </div>
                <p>{t('landing_social_proof')}</p>
              </div>
            </div>

            {/* Image Grid */}
            <div className="relative w-full h-[500px] lg:h-[700px] animate-in fade-in slide-in-from-right-8 duration-1000 delay-150">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-sorina-accent/5 rounded-full blur-[100px] -z-10 pointer-events-none" />
              
              <div className="grid grid-cols-2 gap-4 md:gap-6 h-full relative p-4">
                <div className="space-y-4 md:space-y-6 pt-12 md:pt-20">
                  <img 
                    src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop" 
                    alt="Cleaning Service" 
                    className="w-full h-64 md:h-80 object-cover rounded-[2rem] shadow-2xl border-4 border-white hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-100 relative hover:-translate-y-2 transition-transform duration-500">
                    <div className="absolute -top-4 -right-4 bg-sorina-accent-light/20 text-sorina-accent p-3 rounded-full shadow-sm">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p className="font-extrabold text-slate-900 text-lg">{t('hero_the_cv')}</p>
                    <p className="text-sm text-slate-500 mt-2 leading-relaxed">{t('landing_empowering')}</p>
                  </div>
                </div>
                
                <div className="space-y-4 md:space-y-6 pb-12 md:pb-20">
                  <img 
                    src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2069&auto=format&fit=crop" 
                    alt="Electrician working" 
                    className="w-full h-80 md:h-[26rem] object-cover rounded-[2rem] shadow-2xl border-4 border-white hover:scale-[1.02] transition-transform duration-500"
                  />
                  <img 
                    src="https://images.unsplash.com/photo-1530124566582-a618bc2615dc?q=80&w=2070&auto=format&fit=crop" 
                    alt="Mechanic" 
                    className="w-full h-48 md:h-56 object-cover rounded-[2rem] shadow-2xl border-4 border-white hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
            
          </div>
        </section>

        {/* ─── The SORINA Mission ─── */}
        <section id="the-sorina-cv" className="py-24 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 text-center">
            <h2 className="text-sm font-bold text-sorina-accent uppercase tracking-widest mb-3">{t('hero_the_cv')}</h2>
            <h3 className="text-4xl font-extrabold text-slate-900 mb-16 tracking-tight">{t('hero_how_works')}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {/* Decorative line connecting steps on desktop */}
              <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-slate-100 -z-10" />

              {/* Step 1 */}
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-slate-50 border-4 border-white shadow-xl flex items-center justify-center text-sorina-accent mb-6">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{t('landing_do_work')}</h4>
                <p className="text-slate-600 leading-relaxed max-w-xs">
                  {t('landing_do_work_desc')}
                </p>
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-sorina-accent border-4 border-white shadow-glow-accent flex items-center justify-center text-white mb-6 transform scale-110">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{t('landing_get_verified')}</h4>
                <p className="text-slate-600 leading-relaxed max-w-xs">
                  {t('landing_get_verified_desc')}
                </p>
              </div>

              {/* Step 3 */}
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-emerald-500 border-4 border-white shadow-xl shadow-emerald-500/20 flex items-center justify-center text-white mb-6">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{t('landing_build_trust')}</h4>
                <p className="text-slate-600 leading-relaxed max-w-xs">
                  {t('landing_build_trust_desc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Top Verified Workers ─── */}
        <section id="top-workers" className="py-24 bg-slate-900 text-white relative overflow-hidden">
          {/* Decorative Background */}
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-sorina-accent/20 to-transparent opacity-50 pointer-events-none" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-sorina-accent-light/30 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-sm font-bold text-sorina-accent-light uppercase tracking-widest mb-3">{t('landing_proof_of_work')}</h2>
              <h3 className="text-4xl font-extrabold tracking-tight">{t('hero_peop_stories')}</h3>
              <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
                {t('landing_workers_desc')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {topWorkers.map(worker => (
                <div key={worker.id} className="bg-slate-800/50 backdrop-blur-md rounded-3xl p-6 border border-slate-700 hover:-translate-y-2 hover:bg-slate-800 transition-all duration-300 flex flex-col items-center text-center">
                  <div className="relative mb-6">
                    <img src={worker.image} alt={worker.name} className="w-24 h-24 rounded-full object-cover border-4 border-slate-800 shadow-xl relative z-10" />
                    <div className="absolute -inset-4 opacity-50">
                      <TrustScoreRing score={worker.score} size="sm" showLabel={false} animated={true} />
                    </div>
                  </div>
                  
                  <h4 className="text-xl font-bold text-white mb-1">{worker.name}</h4>
                  <p className="text-sorina-accent-light text-sm font-medium mb-4">{worker.role}</p>
                  
                  <div className="w-full pt-4 border-t border-slate-700/50 flex justify-between items-center text-sm">
                    <div className="text-left">
                      <p className="text-slate-400 text-xs mb-0.5">Trust Score</p>
                      <p className="font-bold text-emerald-400">{worker.score}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs mb-0.5">Verified Jobs</p>
                      <p className="font-bold text-white">{worker.jobs}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
          </div>
        </section>

        {/* ─── Subsidiary: Job Listings ─── */}
        <section className="py-24 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <h2 className="text-sm font-bold text-sorina-accent uppercase tracking-widest mb-3">{t('nav_browse_jobs')}</h2>
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{t('landing_need_build')}</h3>
                <p className="text-slate-600 mt-2">{t('landing_find_gigs')}</p>
              </div>
              <Link href="/jobs" className="text-sorina-accent font-bold hover:underline flex items-center gap-1">
                {t('landing_browse_jobs')} <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {topJobs.map(job => (
                <div key={job.id} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                  <div className="flex justify-between items-start mb-6">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-lg">
                      {job.category}
                    </span>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">{job.title}</h4>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-8">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    {job.location}
                  </div>
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Budget</p>
                      <p className="text-lg font-black text-sorina-accent">{job.budget}</p>
                    </div>
                    <Link href={`/jobs/${job.id}`} className="w-10 h-10 rounded-full bg-slate-50 text-slate-600 hover:bg-sorina-accent hover:text-white flex items-center justify-center transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* ─── Footer ─── */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div>
            <div 
              className="w-[100px] h-[30px] bg-slate-900 mb-4 mx-auto md:mx-0"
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
            <p className="text-sm text-slate-500 max-w-sm">
              {t('landing_empowering')}
            </p>
            <p className="text-xs text-slate-400 mt-4">
              © {new Date().getFullYear()} SORINA. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-slate-400 hover:text-sorina-accent transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-slate-400 hover:text-sorina-accent transition-colors">Terms of Service</Link>
            <Link href="#" className="text-slate-400 hover:text-sorina-accent transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
