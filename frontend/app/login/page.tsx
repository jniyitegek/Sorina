'use client'

import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense, useState } from 'react'
import { Button } from '@/app/components/ui/Button'

function LoginForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const error = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl: '/dashboard' })
  }

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setLoginError('Invalid email or password')
      } else {
        router.push('/dashboard')
      }
    } catch (err: any) {
      setLoginError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left Side */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative flex-col justify-between p-16 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-sorina-accent/25 to-transparent pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-sorina-accent-light/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-sorina-accent/30 rounded-full blur-[120px] pointer-events-none" />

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
            <h2 className="text-3xl font-extrabold mb-4 leading-snug">Welcome back to your professional journey.</h2>
            <p className="text-slate-400 text-lg leading-relaxed">
              Log in to manage your SORINA CV, view verified job feedback, and discover new opportunities in Rwanda.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm">
          © {new Date().getFullYear()} SORINA. All rights reserved.
        </div>
      </div>

      {/* Right Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-16 bg-[#F8FAFC] lg:bg-white relative">
        <div className="absolute top-6 left-6 lg:hidden">
          <Link href="/">
            <div className="w-[120px] h-[40px] bg-sorina-accent" style={{ WebkitMaskImage: 'url(/logo/SORINA_logo.png)', WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'left center', maskImage: 'url(/logo/SORINA_logo.png)', maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'left center' }} />
          </Link>
        </div>

        <div className="w-full max-w-md my-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Sign In</h1>
            <p className="text-slate-500 font-medium">Access your SORINA account.</p>
          </div>

          {(error || loginError) && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-bold">
              ⚠️ {loginError || 'Authentication failed. Please check your credentials.'}
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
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
              {loading ? 'Signing in...' : 'Sign In ✓'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center text-sm"><span className="bg-white px-4 text-slate-400 font-medium">or continue with</span></div>
          </div>

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-4 px-6 py-3.5 rounded-xl border-2 border-slate-200 bg-white text-slate-700 font-bold hover:border-sorina-accent hover:text-sorina-accent transition-all shadow-sm group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-slate-500 font-medium mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-sorina-accent font-bold hover:underline">Create one now</Link>
          </p>

          <p className="text-center text-xs text-slate-400 mt-6">
            By signing in, you agree to our{' '}
            <Link href="#" className="underline">Terms of Service</Link> and{' '}
            <Link href="#" className="underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
