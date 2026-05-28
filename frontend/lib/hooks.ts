'use client'
// ─── Centralized React hooks for all SORINA API data ─────────────────────────
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

function getToken(session: any): string | null {
  return (session as any)?.backendToken ?? null
}

async function apiFetch(path: string, token?: string | null, options: RequestInit = {}) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Error ${res.status}`)
  }
  return res.json()
}

// ─── Worker Profile ──────────────────────────────────────────
export function useWorkerProfile() {
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id
  const token = getToken(session)

  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    try {
      const data = await apiFetch(`/workers/${userId}`, token)
      setProfile(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [userId, token])

  useEffect(() => { fetch() }, [fetch])

  const updateProfile = async (updates: any) => {
    const data = await apiFetch(`/workers/${userId}`, token, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
    setProfile(data)
    return data
  }

  const toggleCVVisibility = async () => {
    const data = await apiFetch(`/workers/${userId}/visibility`, token, { method: 'PATCH' })
    setProfile((prev: any) => ({
      ...prev,
      profile: { ...prev?.profile, isPublicCV: data.isPublicCV },
    }))
    return data
  }

  return { profile, loading, error, refetch: fetch, updateProfile, toggleCVVisibility }
}

// ─── Verifications ───────────────────────────────────────────
export function useVerifications() {
  const { data: session } = useSession()
  const token = getToken(session)

  const [verifications, setVerifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(() => {
    if (!token) return
    setLoading(true)
    apiFetch('/verifications', token)
      .then(setVerifications)
      .catch(() => setVerifications([]))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(() => { refetch() }, [refetch])

  const settleCommission = async (id: string) => {
    return apiFetch(`/verifications/${id}/settle`, token, {
      method: 'PATCH',
    })
  }

  return { verifications, loading, refetch, settleCommission }
}

// ─── Jobs ─────────────────────────────────────────────────────
export function useJobs(filters?: { category?: string; search?: string }) {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams(
        Object.fromEntries(
          Object.entries(filters || {}).filter(([, v]) => v && v !== 'All')
        )
      ).toString()
      const data = await apiFetch(`/jobs${qs ? `?${qs}` : ''}`)
      setJobs(data)
    } catch {
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [filters?.category, filters?.search])

  useEffect(() => { fetch() }, [fetch])

  return { jobs, loading, refetch: fetch }
}

// ─── Reviews ─────────────────────────────────────────────────
export function useReviews() {
  const { data: session } = useSession()
  const token = getToken(session)

  const [data, setData] = useState<{ reviews: any[]; avgRating: string; total: number } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    apiFetch('/reviews', token)
      .then(setData)
      .catch(() => setData({ reviews: [], avgRating: '0', total: 0 }))
      .finally(() => setLoading(false))
  }, [token])

  return { reviews: data?.reviews ?? [], avgRating: data?.avgRating ?? '0', total: data?.total ?? 0, loading }
}

// ─── Messages ─────────────────────────────────────────────────
export function useMessages() {
  const { data: session } = useSession()
  const token = getToken(session)

  const [threads, setThreads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(() => {
    if (!token) return
    apiFetch('/messages', token)
      .then(setThreads)
      .catch(() => setThreads([]))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(() => { refetch() }, [refetch])

  const sendMessage = async (receiverId: string, content: string) => {
    return apiFetch('/messages/send', token, {
      method: 'POST',
      body: JSON.stringify({ receiverId, content }),
    })
  }

  return { threads, loading, refetch, sendMessage }
}

// ─── Submit Verification (public) ────────────────────────────
export async function submitVerification(data: {
  workerId: string
  verifierName: string
  verifierEmail: string
  verifierType: 'individual' | 'company'
  companyName?: string
  position?: string
  workProvided: string
  behaviorNote: string
  skillsNote: string
  rating: number
  paidAmount?: number
  paymentMethod?: 'cash' | 'sorina_momo'
  paymentPhone?: string
}) {
  return apiFetch('/verifications', null, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// ─── Post a Job ───────────────────────────────────────────────
export async function postJob(data: any, token: string) {
  return apiFetch('/jobs', token, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
