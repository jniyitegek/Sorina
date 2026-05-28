'use client'

import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/app/components/ui/Button'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

export default function SignupPage() {
  const [role, setRole] = useState<'worker' | 'client'>('worker')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl: `/auth/callback?role=${role}` })
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (!name || !email || !phone || !password) {
      setError('All fields are required')
      setLoading(false)
      return
    }

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, role }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      // Automatically sign in the user after successful registration
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false
      })

      if (result?.error) {
        setError('Account created, but automatic sign in failed. Please sign in manually.')
        router.push('/login')
      } else {
        router.push('/dashboard')
      }

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left Side - Large Logo & Info */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative flex-col justify-between p-16 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-sorina-accent/25 to-transparent pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-sorina-accent-light/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-sorina-accent/30 rounded-full blur-[120px] pointer-events-none" />

        {/* VERY BIG AND VISIBLE LOGO */}
        <div className="relative z-10 flex flex-col justify-center h-full max-w-xl">
          <Link href="/">
            <div 
              className="w-[520px] h-[180px] bg-white transition-transform hover:scale-[1.02] duration-300" 
              style={{ 
                WebkitMaskImage: 'url(/logo/SORINA_logo.png)', 
                WebkitMaskSize: 'contain', 
                WebkitMaskRepeat: 'no-repeat', 
                WebkitMaskPosition: 'left center', 
                maskImage: 'url(/logo/SORINA_logo.png)', 
                maskSize: 'contain', 
                maskRepeat: 'no-repeat', 
                maskPosition: 'left center' 
              }} 
            />
          </Link>
          <div className="mt-8 text-white">
            <h2 className="text-3xl font-extrabold mb-4 leading-snug">
              {role === 'worker' ? 'Start building your professional CV today.' : 'Hire with confidence and build trust.'}
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed">
              {role === 'worker' 
                ? 'Turn every casual job into a verified, permanent record. Build your Trust Score and unlock professional opportunities across Rwanda.' 
                : 'Connect with background-checked, skilled professionals. Your verifications help build their professional careers on SORINA.'}
            </p>
          </div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm">
          © {new Date().getFullYear()} SORINA. All rights reserved.
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-16 bg-slate-50 lg:bg-white relative overflow-y-auto">
        <div className="absolute top-6 left-6 lg:hidden">
          <Link href="/">
            <div className="w-[120px] h-[40px] bg-sorina-accent" style={{ WebkitMaskImage: 'url(/logo/SORINA_logo.png)', WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'left center', maskImage: 'url(/logo/SORINA_logo.png)', maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'left center' }} />
          </Link>
        </div>

        <div className="w-full max-w-md my-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Create an Account</h1>
            <p className="text-slate-500 font-medium">Join SORINA and start your journey.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-bold animate-pulse">
              ⚠️ {error}
            </div>
          )}

          {/* Role Toggle */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-slate-700 mb-2">I want to...</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setRole('worker')}
                className={`flex-1 flex items-center justify-center gap-3 p-3.5 border-2 rounded-xl transition-all ${role === 'worker' ? 'border-sorina-accent bg-sorina-accent/5 text-sorina-accent font-extrabold' : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100 font-bold'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                <span>Build a CV (Worker)</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`flex-1 flex items-center justify-center gap-3 p-3.5 border-2 rounded-xl transition-all ${role === 'client' ? 'border-sorina-accent bg-sorina-accent/5 text-sorina-accent font-extrabold' : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100 font-bold'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                <span>Hire / Verify (Employer)</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Keza Aline"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                placeholder="e.g. keza@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                placeholder="e.g. +250 788 123 456"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Password *</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-medium"
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3.5 text-lg font-bold mt-2"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Sign Up ✓'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center text-sm"><span className="bg-white px-4 text-slate-400 font-medium">or continue with</span></div>
          </div>

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-4 px-6 py-3.5 rounded-xl border-2 border-slate-200 bg-white text-slate-700 font-bold hover:border-sorina-accent hover:text-sorina-accent transition-all shadow-sm"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign up with Google
          </button>

          <p className="text-center text-sm text-slate-500 font-medium mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-sorina-accent font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
