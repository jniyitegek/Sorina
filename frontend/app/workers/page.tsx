'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { TrustScoreRing, WorkerDrawer } from '@/app/components/ui'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

export default function WorkersPage() {
  const [workers, setWorkers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/workers`)
      .then(res => res.json())
      .then(setWorkers)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* ─── Public Navbar ─── */}
      <header className="w-full h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 md:px-12 lg:px-20 shrink-0 sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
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
        </Link>
        
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/#the-sorina-cv" className="text-sm font-semibold text-slate-600 hover:text-sorina-accent transition-colors">The SORINA CV</Link>
          <Link href="/workers" className="text-sm font-semibold text-sorina-accent transition-colors">Verified Workers</Link>
          <Link href="/verify" className="text-sm font-semibold text-slate-600 hover:text-sorina-accent transition-colors">Verify Someone</Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/login" className="hidden sm:block text-sm font-bold text-sorina-accent hover:opacity-80 transition-opacity">
            Sign In
          </Link>
          <Link href="/login" className="px-5 py-2.5 rounded-xl bg-sorina-accent text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-glow-light">
            Build Your CV
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-12 lg:px-20 py-12 lg:py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Verified Professionals
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Browse through our network of highly-rated, verified vocational workers. Click to view their full SORINA CV and work history.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 h-[320px]" />
            ))}
          </div>
        ) : workers.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-xl font-bold mb-2">No verified workers found</p>
            <p>Workers who have verified their profiles will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workers.map(profile => {
              const user = profile.userId || {}
              return (
                <div key={user._id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:-translate-y-2 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center">
                  <div className="relative mb-6">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg relative z-10" />
                    ) : (
                      <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg relative z-10 bg-slate-100 flex items-center justify-center text-2xl font-bold text-slate-400">
                        {user.name?.charAt(0) ?? 'W'}
                      </div>
                    )}
                    <div className="absolute -inset-4 opacity-50 pointer-events-none">
                      <TrustScoreRing score={profile.trustScore} size="sm" showLabel={false} animated={false} />
                    </div>
                  </div>
                  
                  {user.sorinaId && (
                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded-full mb-1.5">
                      ID: #{user.sorinaId}
                    </span>
                  )}
                  <h4 className="text-xl font-bold text-slate-900 mb-1">{user.name}</h4>
                  <p className="text-sorina-accent font-medium mb-4">{profile.specialization || 'Professional Worker'}</p>
                  
                  <div className="w-full pt-4 border-t border-slate-100 flex justify-between items-center text-sm mb-6">
                    <div className="text-left">
                      <p className="text-slate-400 text-xs mb-0.5 uppercase tracking-widest font-bold">Trust Score</p>
                      <p className="font-bold text-emerald-500 text-lg">{profile.trustScore}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs mb-0.5 uppercase tracking-widest font-bold">Verified Jobs</p>
                      <p className="font-bold text-slate-900 text-lg">{profile.jobsCompleted}</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => setSelectedWorkerId(user._id)}
                    className="w-full py-2.5 rounded-xl border-2 border-slate-100 text-slate-600 font-bold hover:border-sorina-accent hover:text-sorina-accent hover:bg-sorina-accent/5 transition-colors"
                  >
                    View Worker
                  </button>
                </div>
              )
            })}
          </div>
        )}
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
              Empowering the informal sector through verified Trust Scores and professional CVs.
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

      {/* Worker Drawer */}
      <WorkerDrawer 
        isOpen={!!selectedWorkerId} 
        onClose={() => setSelectedWorkerId(null)} 
        workerId={selectedWorkerId} 
      />
    </div>
  )
}
