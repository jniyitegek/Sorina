'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import { SectionHeader } from '@/app/components/ui/SectionHeader'
import { StatCard } from '@/app/components/ui/StatCard'
import { Card } from '@/app/components/ui/Card'
import { Badge } from '@/app/components/ui/Badge'
import { Button } from '@/app/components/ui/Button'
import { useWorkerProfile, useVerifications } from '@/lib/hooks'

export default function EarningsPage() {
  const { status } = useSession()
  const router = useRouter()
  const { profile } = useWorkerProfile()
  const { verifications } = useVerifications()

  if (status === 'unauthenticated') { router.push('/login'); return null }

  const user = profile?.user
  const wp = profile?.profile

  // Derive basic earnings info from verifications (until real payment backend is built)
  const approved = verifications.filter((v: any) => v.status === 'approved')
  const pending = verifications.filter((v: any) => v.status === 'pending')

  return (
    <div className="min-h-screen bg-sorina-bg flex flex-col">
      <Navbar user={{ name: user?.name ?? '', role: wp?.specialization ?? 'Worker', verified: wp?.verified ?? false, sorinaId: user?.sorinaId }} notificationCount={0} />
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto overflow-hidden">
        <Sidebar className="w-64 shrink-0 hidden lg:block" />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          <SectionHeader
            title="Earnings & Payments"
            subtitle="Track your revenue and manage your withdrawals."
            action={<Button variant="primary">Withdraw Funds</Button>}
          />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label="Jobs Verified" value={approved.length} accentColor="accent"
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            <StatCard label="Pending Verifications" value={pending.length} accentColor="orange"
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            <StatCard label="Trust Score" value={`${wp?.trustScore ?? 0}%`} accentColor="light"
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>} />
          </div>

          <div className="mt-12">
            <SectionHeader title="Verification History" subtitle="All submitted verifications from employers." />
            <Card className="mt-6 border border-slate-200 overflow-hidden">
              {verifications.length === 0 ? (
                <div className="p-16 text-center">
                  <p className="text-2xl font-bold text-slate-900 mb-2">No verifications yet</p>
                  <p className="text-slate-500 mb-6">Once employers verify your work, it will appear here.</p>
                  <Button variant="outline" onClick={() => router.push('/profile')}>Go to Profile to Share Verify Link</Button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {verifications.map((v: any) => (
                    <div key={v._id} className="p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-sorina-accent/10 text-sorina-accent flex items-center justify-center shrink-0">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{v.workProvided}</p>
                          <p className="text-sm text-slate-500 mt-0.5">By {v.verifierName}{v.companyName ? ` · ${v.companyName}` : ''}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{new Date(v.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(s => (
                            <svg key={s} className={`w-4 h-4 ${s <= v.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                          ))}
                        </div>
                        <Badge variant={v.status === 'approved' ? 'verified' : 'pending'} size="sm">
                          {v.status.charAt(0).toUpperCase() + v.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
