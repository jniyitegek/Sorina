'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import { SectionHeader } from '@/app/components/ui/SectionHeader'
import { useWorkerProfile } from '@/lib/hooks'

export default function SettingsPage() {
  const { status } = useSession()
  const router = useRouter()
  const { profile } = useWorkerProfile()

  if (status === 'unauthenticated') { router.push('/login'); return null }

  const user = profile?.user
  const wp = profile?.profile

  return (
    <div className="min-h-screen bg-sorina-bg flex flex-col">
      <Navbar 
        user={{ 
          name: user?.name ?? 'Loading...', 
          role: wp?.specialization ?? 'Worker', 
          verified: wp?.verified ?? false, 
          sorinaId: user?.sorinaId 
        }} 
        notificationCount={0} 
      />
      
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto overflow-hidden">
        <Sidebar className="w-64 shrink-0 hidden lg:block" />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          <SectionHeader 
            title="Settings" 
            subtitle="Manage your settings and preferences."
          />
          
          <div className="mt-8 flex items-center justify-center h-64 border-2 border-dashed border-slate-200 rounded-2xl">
            <p className="text-sorina-muted font-medium">Settings page content coming soon.</p>
          </div>
        </main>
      </div>
    </div>
  )
}
