'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Navbar } from '@/app/components/layout/Navbar'
import { Card } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { submitVerification } from '@/lib/hooks'
import { useSession } from 'next-auth/react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

function VerifyForm() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const workerIdFromUrl = searchParams.get('workerId') ?? ''
  
  // Verification details state
  const [verifierType, setVerifierType] = useState<'individual' | 'company'>('individual')
  const [rating, setRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [form, setForm] = useState({ 
    verifierName: '', 
    verifierEmail: '', 
    position: '', 
    companyName: '', 
    workProvided: '', 
    behaviorNote: '', 
    skillsNote: '' 
  })

  // Prefill verifier info from logged-in session if available
  useEffect(() => {
    if (session?.user) {
      setForm(prev => ({
        ...prev,
        verifierName: (session.user as any).name || '',
        verifierEmail: (session.user as any).email || '',
      }))
    }
  }, [session])

  // Worker lookup state
  const [workerId, setWorkerId] = useState(workerIdFromUrl)
  const [lookupId, setLookupId] = useState('')
  const [lookedUpWorker, setLookedUpWorker] = useState<any>(null)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')

  // Payment Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'sorina_momo'>('sorina_momo')
  const [paidAmount, setPaidAmount] = useState('')
  const [paymentPhone, setPaymentPhone] = useState('')
  const [drawerError, setDrawerError] = useState('')

  // Custom USSD Push payment animation states
  const [processingPayment, setProcessingPayment] = useState(false)
  const [paymentStep, setPaymentStep] = useState<number>(0) // 0: none, 1: connecting, 2: USSD prompt, 3: completed

  const amountNum = Number(paidAmount) || 0
  const sorinaCommission = Math.round(amountNum * 0.05)
  const workerPayout = amountNum - sorinaCommission

  // Auto-lookup if workerId exists in query parameters on mount
  useEffect(() => {
    if (workerIdFromUrl) {
      setLookupLoading(true)
      fetch(`${API_URL}/workers/${workerIdFromUrl}`)
        .then(res => res.json())
        .then(data => {
          if (data && !data.error) {
            setLookedUpWorker(data)
            setWorkerId(workerIdFromUrl)
          } else {
            setError('Pre-selected worker not found. Please type a SORINA ID manually.')
          }
        })
        .catch(() => setError('Error fetching pre-selected worker. Please type a SORINA ID manually.'))
        .finally(() => setLookupLoading(false))
    }
  }, [workerIdFromUrl])

  // Handle typing inside 6-digit lookup input
  const handleLookupChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '') // numbers only
    setLookupId(val)
    setLookupError('')

    if (val.length === 6) {
      setLookupLoading(true)
      try {
        const res = await fetch(`${API_URL}/workers/lookup/${val}`)
        const data = await res.json()
        if (res.ok && data && !data.error) {
          setLookedUpWorker(data)
          setWorkerId(data.user._id)
          setError('')
        } else {
          setLookupError(data.error || 'No worker found with this SORINA ID.')
          setLookedUpWorker(null)
          setWorkerId('')
        }
      } catch {
        setLookupError('Network error looking up worker ID.')
        setLookedUpWorker(null)
        setWorkerId('')
      } finally {
        setLookupLoading(false)
      }
    } else {
      setLookedUpWorker(null)
      setWorkerId('')
    }
  }

  // First step: Verify inputs on main form, then open Payment Drawer
  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!workerId || !lookedUpWorker) {
      setError('A verified worker must be looked up first using their 6-digit SORINA ID.')
      return
    }
    if (!form.verifierName || !form.verifierEmail || !form.workProvided || !form.behaviorNote || !form.skillsNote) {
      setError('Please fill in all required verification fields in Sections 1 & 2.')
      return
    }
    if (rating === 0) {
      setError('Please select a rating for the worker.')
      return
    }

    // Opens the sliding 3D unwrap payment drawer
    setIsDrawerOpen(true)
  }

  // Second step: Confirm from inside the drawer
  const handleConfirmPayment = () => {
    setDrawerError('')
    
    if (!paidAmount || Number(paidAmount) <= 0) {
      setDrawerError('Please enter a valid wage/payment amount. This field is mandatory.')
      return
    }
    if (paymentMethod === 'sorina_momo' && !paymentPhone) {
      setDrawerError('Please enter your Mobile Money phone number to authorize payment.')
      return
    }

    // Close drawer & initiate MoMo animation if selected, otherwise submit directly
    setIsDrawerOpen(false)

    if (paymentMethod === 'sorina_momo') {
      setProcessingPayment(true)
      setPaymentStep(1)
    } else {
      executeSubmit()
    }
  }

  // Final database submit
  const executeSubmit = async () => {
    setLoading(true); setError('')
    try {
      await submitVerification({ 
        workerId, 
        verifierName: form.verifierName, 
        verifierEmail: form.verifierEmail, 
        verifierType, 
        companyName: verifierType === 'company' ? form.companyName : undefined, 
        position: form.position || undefined, 
        workProvided: form.workProvided, 
        behaviorNote: form.behaviorNote, 
        skillsNote: form.skillsNote, 
        rating,
        paidAmount: Number(paidAmount),
        paymentMethod,
        paymentPhone: paymentPhone || undefined
      })
      setSubmitted(true)
    } catch (e: any) {
      setError(e.message || 'Failed to submit verification. Please try again.')
    } finally { 
      setLoading(false) 
    }
  }

  // Handle Mock Mobile Money animation transitions
  useEffect(() => {
    if (!processingPayment) return

    let t1: any, t2: any, t3: any

    if (paymentStep === 1) {
      t1 = setTimeout(() => {
        setPaymentStep(2) // Transition to simulated USSD prompt
      }, 2500)
    } else if (paymentStep === 2) {
      t2 = setTimeout(() => {
        setPaymentStep(3) // Transition to approved status
      }, 4000)
    } else if (paymentStep === 3) {
      t3 = setTimeout(() => {
        setProcessingPayment(false)
        setPaymentStep(0)
        executeSubmit() // Final DB execution
      }, 2000)
    }

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [processingPayment, paymentStep])

  if (submitted) return (
    <div className="min-h-screen bg-sorina-bg flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center border-slate-200 shadow-xl animate-in fade-in duration-300">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Verification Submitted!</h2>
        
        <div className="my-5 p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-left space-y-2">
          <p className="text-xs font-extrabold text-emerald-800 text-center uppercase tracking-wider mb-2">
            {paymentMethod === 'sorina_momo' ? '✓ MoMo Payment Successful' : '✓ Payment Terms Settled'}
          </p>
          <div className="flex justify-between text-xs text-emerald-700 font-semibold">
            <span>Total Wages:</span>
            <span>{amountNum.toLocaleString()} RWF</span>
          </div>
          <div className="flex justify-between text-xs text-emerald-700 font-semibold">
            <span>SORINA Platform Fee (5%):</span>
            <span>{sorinaCommission.toLocaleString()} RWF</span>
          </div>
          <div className="flex justify-between text-xs text-emerald-900 font-black border-t border-emerald-200/50 pt-1.5">
            <span>Sent to Worker (95%):</span>
            <span>{workerPayout.toLocaleString()} RWF</span>
          </div>
        </div>

        <p className="text-slate-600 mb-8">
          {paymentMethod === 'sorina_momo' 
            ? `Your payment was successfully received and the rating was appended to ${lookedUpWorker?.user?.name || 'their'} permanent verified record.`
            : `Your feedback and calculated future payment terms have been saved on ${lookedUpWorker?.user?.name || 'their'} official SORINA profile.`}
        </p>

        <Button 
          variant="primary" 
          className="w-full font-bold" 
          onClick={() => { 
            setSubmitted(false)
            setRating(0)
            setPaidAmount('')
            setPaymentPhone('')
            setPaymentMethod('sorina_momo')
            setLookedUpWorker(null)
            setLookupId('')
            setWorkerId('')
            setForm({ verifierName: '', verifierEmail: '', position: '', companyName: '', workProvided: '', behaviorNote: '', skillsNote: '' }) 
          }}
        >
          Submit Another
        </Button>
      </Card>
    </div>
  )

  const inputCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sorina-accent outline-none transition-all font-semibold text-slate-800"

  return (
    <div className="min-h-screen bg-sorina-bg flex flex-col font-sans">
      <Navbar user={{ name: 'Guest', role: 'Verifier', verified: false }} notificationCount={0} />

      {/* ─── Payment Drawer (unwrap sliding panel) ─── */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[150] flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Sliding Panel */}
          <div className="relative w-full max-w-md md:max-w-lg h-full bg-white shadow-2xl overflow-y-auto animate-unwrap flex flex-col p-8 z-10 border-l border-slate-100">
            {/* Drawer Close Icon */}
            <button 
              onClick={() => setIsDrawerOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex-1 flex flex-col justify-between py-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">SORINA Secure Payout</h3>
                  <p className="text-sm text-slate-500 font-semibold">Authorize work payout and service verification.</p>
                </div>

                {/* Consent Box */}
                <div className="bg-sorina-accent/[0.03] border-2 border-sorina-accent/10 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2.5 text-sorina-accent font-extrabold text-sm uppercase tracking-wider">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span>Consent Statement</span>
                  </div>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                    By submitting this transaction, you explicitly agree that for the work experience to be officially verified and permanently recorded on the <span className="font-extrabold text-sorina-accent">SORINA</span> ecosystem, a mandatory <span className="font-extrabold text-slate-950">5% platform commission</span> will be automatically deducted from the total wage or payment made to the worker.
                  </p>
                </div>

                {drawerError && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-bold animate-pulse">
                    ⚠️ {drawerError}
                  </div>
                )}

                {/* Wage Paid Input */}
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Wage Paid to Worker (RWF) *</label>
                  <div className="relative">
                    <input 
                      required 
                      type="number" 
                      min="1"
                      value={paidAmount} 
                      onChange={e => setPaidAmount(e.target.value)} 
                      placeholder="e.g. 25,000" 
                      className={`${inputCls} pr-12`} 
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-extrabold text-slate-400 text-xs">RWF</span>
                  </div>
                </div>

                {/* Payout Options */}
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-slate-700">How would you like to pay? *</label>
                  <div className="flex flex-col gap-3">
                    <label className={`flex items-start gap-3 p-3.5 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === 'sorina_momo' ? 'border-sorina-accent bg-sorina-accent/5' : 'border-slate-100 bg-slate-50'}`}>
                      <input type="radio" name="drawerPaymentMethod" value="sorina_momo" checked={paymentMethod === 'sorina_momo'} onChange={() => setPaymentMethod('sorina_momo')} className="mt-1" />
                      <div>
                        <p className={`font-extrabold text-sm ${paymentMethod === 'sorina_momo' ? 'text-sorina-accent' : 'text-slate-700'}`}>Pay Now with Mobile Money</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">MTN MoMo or Airtel-Tigo instant platform payout.</p>
                      </div>
                    </label>

                    <label className={`flex items-start gap-3 p-3.5 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === 'cash' ? 'border-sorina-accent bg-sorina-accent/5' : 'border-slate-100 bg-slate-50'}`}>
                      <input type="radio" name="drawerPaymentMethod" value="cash" checked={paymentMethod === 'cash'} onChange={() => { setPaymentMethod('cash'); setPaymentPhone('') }} className="mt-1" />
                      <div>
                        <p className={`font-extrabold text-sm ${paymentMethod === 'cash' ? 'text-sorina-accent' : 'text-slate-700'}`}>Pay Later / Direct Cash</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Settle offline directly or calculate payment terms later.</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* MoMo Number if Pay Now is selected */}
                {paymentMethod === 'sorina_momo' && (
                  <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl animate-in slide-in-from-top duration-200">
                    <label className="block text-xs font-bold text-slate-700">Mobile Money Phone Number *</label>
                    <input 
                      required 
                      type="tel" 
                      value={paymentPhone} 
                      onChange={e => setPaymentPhone(e.target.value)} 
                      placeholder="e.g. +250 788 123 456" 
                      className={inputCls} 
                    />
                  </div>
                )}

                {/* Commission math display */}
                {amountNum > 0 && (
                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-2 shadow-sm animate-in fade-in duration-300">
                    <div className="flex justify-between text-xs text-slate-600 font-semibold">
                      <span>Gross Payment:</span>
                      <span>{amountNum.toLocaleString()} RWF</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-600 font-semibold">
                      <span>SORINA Platform Fee (5%):</span>
                      <span>{sorinaCommission.toLocaleString()} RWF</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-slate-200/60 pt-2">
                      <span>Worker Payout (95%):</span>
                      <span className="text-sorina-accent font-black">{workerPayout.toLocaleString()} RWF</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-slate-100 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all text-center text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={handleConfirmPayment}
                  className="flex-1 py-3 px-4 rounded-xl bg-sorina-accent text-white font-extrabold hover:bg-sorina-accent/90 transition-all text-center text-sm shadow-md"
                >
                  Confirm & Submit ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Mock Momo USSD Popup Screen ─── */}
      {processingPayment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 border-slate-200 shadow-2xl text-center space-y-6 bg-white animate-in zoom-in-95 duration-200">
            
            {paymentStep === 1 && (
              <div className="space-y-4">
                <div className="w-16 h-16 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin mx-auto" />
                <h3 className="text-xl font-extrabold text-slate-900">Initiating Payment Gateway</h3>
                <p className="text-sm text-slate-500 font-semibold">Securing direct Mobile Money link with +{paymentPhone.replace('+', '')}...</p>
              </div>
            )}

            {paymentStep === 2 && (
              <div className="space-y-4">
                {/* Simulated USSD phone graphic */}
                <div className="w-20 h-36 bg-slate-800 border-[3px] border-slate-700 rounded-3xl mx-auto p-2 relative flex flex-col justify-between shadow-lg animate-bounce">
                  <div className="w-8 h-1.5 bg-slate-700 rounded-full mx-auto" />
                  
                  {/* Mock prompt dialogue */}
                  <div className="bg-slate-100 rounded-lg p-2 text-left space-y-1.5 shadow-sm text-[8px] leading-tight font-mono border border-slate-200">
                    <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">Approve Payment?</p>
                    <p className="text-slate-600">Pay SORINA {amountNum.toLocaleString()} RWF for worker services.</p>
                    <p className="text-slate-800 font-bold">1. Enter PIN to Pay</p>
                    <p className="text-slate-800 font-bold">2. Cancel</p>
                  </div>
                  
                  <div className="w-4 h-4 bg-slate-700 rounded-full mx-auto" />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900">Awaiting Authorization</h3>
                <p className="text-sm text-slate-500 font-semibold px-2">
                  Please enter your <span className="font-black text-slate-900">MoMo / Tigo PIN</span> on the push dialog sent to your mobile phone to authorize {amountNum.toLocaleString()} RWF.
                </p>
              </div>
            )}

            {paymentStep === 3 && (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-2xl font-black text-emerald-800">✓ Payout Authorized</h3>
                <p className="text-sm text-slate-500 font-medium">Recording details and updating their permanent SORINA CV...</p>
              </div>
            )}

          </Card>
        </div>
      )}

      {/* ─── Main Form Page ─── */}
      <main className="flex-1 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Verify a Worker</h1>
            <p className="text-slate-600 text-lg max-w-xl mx-auto">Your honest feedback builds their <span className="font-bold text-sorina-accent">SORINA CV</span> and Trust Score.</p>
          </div>
          
          {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-bold animate-pulse">⚠️ {error}</div>}

          <Card className="p-6 md:p-10 border border-slate-200 shadow-sm bg-white">
            
            {/* ─── Worker Registry Lookup Field ─── */}
            <div className="mb-8 p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Worker Registry Verification</h3>
              
              {!lookedUpWorker ? (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">Enter Worker's 6-Digit SORINA ID *</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      maxLength={6}
                      value={lookupId} 
                      onChange={handleLookupChange}
                      placeholder="e.g. 847291" 
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-bold text-center tracking-widest text-lg text-slate-800 placeholder-slate-300"
                    />
                    {lookupLoading && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2">
                        <div className="w-5 h-5 border-2 border-sorina-accent border-t-transparent rounded-full animate-spin" />
                      </span>
                    )}
                  </div>
                  {lookupError && <p className="text-xs font-bold text-red-500">{lookupError}</p>}
                  <p className="text-[10px] text-slate-400 font-semibold">Every registered SORINA worker has a unique 6-digit code on their profile or digital ID.</p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl animate-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-4">
                    {lookedUpWorker.user?.avatar ? (
                      <img src={lookedUpWorker.user.avatar} className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm" alt="Avatar" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm">
                        {lookedUpWorker.user?.name?.charAt(0) ?? 'W'}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-slate-900">{lookedUpWorker.user?.name}</h4>
                        <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                          ID: #{lookedUpWorker.user?.sorinaId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-semibold">
                        {lookedUpWorker.profile?.specialization || 'Professional Worker'} • {lookedUpWorker.profile?.location || 'Rwanda'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Reset lookup if not loaded directly from URL */}
                  {!workerIdFromUrl && (
                    <button 
                      type="button"
                      onClick={() => {
                        setLookedUpWorker(null)
                        setLookupId('')
                        setWorkerId('')
                      }}
                      className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
                    >
                      Change Worker
                    </button>
                  )}
                </div>
              )}
            </div>

            <form className="space-y-8" onSubmit={handleProceedToPayment}>
              
              {/* Section 1: Verifier Details */}
              {session ? (
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between animate-in fade-in duration-355 mb-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verifying as</p>
                    <p className="text-sm font-extrabold text-slate-900 mt-1">{(session.user as any).name}</p>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">{(session.user as any).email}</p>
                  </div>
                  <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase rounded-full">
                    ✓ Authenticated Verifier
                  </span>
                </div>
              ) : (
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">1. Your Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="col-span-full">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">I am verifying as a(n):</label>
                      <div className="flex gap-4">
                        {(['individual', 'company'] as const).map(type => (
                          <label key={type} className={`flex-1 flex items-center justify-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${verifierType === type ? 'border-sorina-accent bg-sorina-accent/5 ring-1 ring-sorina-accent' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}>
                            <input type="radio" name="type" value={type} checked={verifierType === type} onChange={() => setVerifierType(type)} className="w-4 h-4" />
                            <span className={`font-bold capitalize ${verifierType === type ? 'text-sorina-accent' : 'text-slate-700'}`}>{type}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Full Name <span className="text-red-500">*</span></label><input required value={form.verifierName} onChange={e => setForm({ ...form, verifierName: e.target.value })} placeholder="e.g. John Doe" className={inputCls} /></div>
                    <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Email <span className="text-red-500">*</span></label><input required type="email" value={form.verifierEmail} onChange={e => setForm({ ...form, verifierEmail: e.target.value })} placeholder="john@example.com" className={inputCls} /></div>
                    <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Position <span className="text-slate-400 font-normal">(Optional)</span></label><input value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} placeholder="e.g. Homeowner" className={inputCls} /></div>
                    {verifierType === 'company' && <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Company Name <span className="text-red-500">*</span></label><input required value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="e.g. Kigali Builders Ltd." className={inputCls} /></div>}
                  </div>
                </div>
              )}

              {/* Section 2: Work Review */}
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">2. Work & Performance</h3>
                <div className="space-y-5">
                  <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Work / Service Provided <span className="text-red-500">*</span></label><input required value={form.workProvided} onChange={e => setForm({ ...form, workProvided: e.target.value })} placeholder="e.g. 4 hours of cleaning, Generator repair..." className={inputCls} /></div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-3">Rating <span className="text-red-500">*</span></label>
                    <div className="flex items-center gap-2">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} type="button" onClick={() => setRating(s)} className="p-1 transition-transform hover:scale-110">
                          <svg className={`w-10 h-10 ${s <= rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        </button>
                      ))}
                      {rating > 0 && <span className="ml-2 font-bold text-slate-700">{rating}/5</span>}
                    </div>
                  </div>
                  <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Behavior & Professionalism <span className="text-red-500">*</span></label><textarea required rows={3} value={form.behaviorNote} onChange={e => setForm({ ...form, behaviorNote: e.target.value })} placeholder="e.g. Arrived on time, communicated clearly..." className={`${inputCls} resize-none`} /></div>
                  <div className="space-y-1.5"><label className="text-sm font-semibold text-slate-700">Skills & Quality of Work <span className="text-red-500">*</span></label><textarea required rows={3} value={form.skillsNote} onChange={e => setForm({ ...form, skillsNote: e.target.value })} placeholder="e.g. Excellent electrical wiring, diagnosed fault quickly..." className={`${inputCls} resize-none`} /></div>
                </div>
              </div>

              {/* Form submit footer */}
              <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-500 max-w-md">Your honest details and review are mandatory. Next, you will authorize payment payout terms.</p>
                <Button 
                  variant="primary" 
                  size="lg" 
                  type="submit" 
                  className="w-full sm:w-auto px-10 font-bold" 
                  disabled={loading}
                >
                  {loading ? 'Submitting…' : 'Submit Verification and Pay ✓'}
                </Button>
              </div>

            </form>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default function VerifyPage() {
  return <Suspense><VerifyForm /></Suspense>
}
