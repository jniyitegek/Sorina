'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import { SectionHeader } from '@/app/components/ui/SectionHeader'
import { StatCard } from '@/app/components/ui/StatCard'
import { Card } from '@/app/components/ui/Card'
import { Badge } from '@/app/components/ui/Badge'
import { useReviews, useWorkerProfile } from '@/lib/hooks'

export default function ReviewsPage() {
  const { status } = useSession()
  const router = useRouter()
  const { profile } = useWorkerProfile()
  const { reviews, avgRating, total, loading } = useReviews()

  if (status === 'unauthenticated') { router.push('/login'); return null }
  const user = profile?.user
  const wp = profile?.profile

  const ratingCounts = [5,4,3,2,1].map(star => ({
    star,
    count: reviews.filter((r: any) => r.rating === star).length,
    pct: total > 0 ? (reviews.filter((r: any) => r.rating === star).length / total) * 100 : 0,
  }))

  return (
    <div className="min-h-screen bg-sorina-bg flex flex-col">
      <Navbar user={{ name: user?.name ?? '', role: wp?.specialization ?? 'Worker', verified: wp?.verified ?? false, sorinaId: user?.sorinaId }} notificationCount={0} />
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto overflow-hidden">
        <Sidebar className="w-64 shrink-0 hidden lg:block" />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          <SectionHeader title="Client Reviews" subtitle="Real feedback from verified employers." />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label="Average Rating" value={`${avgRating} / 5`} accentColor="accent"
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>}
            />
            <StatCard label="Total Reviews" value={total} accentColor="light"
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
            />
            <StatCard label="5-Star Reviews" value={ratingCounts[0].count} accentColor="orange"
              icon={<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>}
            />
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="p-6 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Rating Breakdown</h3>
              <div className="space-y-3">
                {ratingCounts.map(({ star, count, pct }) => (
                  <div key={star} className="flex items-center gap-3 text-sm">
                    <span className="text-slate-500 font-medium w-6 text-right">{star}★</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-slate-400 w-6">{count}</span>
                  </div>
                ))}
              </div>
            </Card>

            <div className="lg:col-span-2">
              {loading ? (
                <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
              ) : reviews.length === 0 ? (
                <Card className="p-12 text-center border border-slate-200">
                  <p className="text-2xl font-bold text-slate-900 mb-2">No reviews yet</p>
                  <p className="text-slate-500">Reviews from clients and employers will appear here after you complete verified jobs.</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r: any) => (
                    <Card key={r._id} className="p-6 border border-slate-200 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-bold text-slate-900">{r.clientId?.name ?? 'Anonymous'}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{new Date(r.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(s => (
                            <svg key={s} className={`w-4 h-4 ${s <= r.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-700 text-sm leading-relaxed italic">"{r.comment}"</p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
