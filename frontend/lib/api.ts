// ─── Centralized API Client for SORINA ────────────────────────────────────────
// All calls go through here so auth headers are always attached.

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new ApiError(res.status, body.error || `HTTP ${res.status}`)
  }

  return res.json()
}

export const api = {
  // Auth
  googleSignin: (data: { googleId: string; email: string; name: string; avatar?: string }) =>
    request('/auth/google-signin', { method: 'POST', body: JSON.stringify(data) }),

  getMe: (token: string) =>
    request('/auth/me', {}, token),

  // Workers
  getWorker: (id: string) =>
    request(`/workers/${id}`),

  updateWorker: (id: string, data: any, token: string) =>
    request(`/workers/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  toggleCVVisibility: (id: string, token: string) =>
    request(`/workers/${id}/visibility`, { method: 'PATCH' }, token),

  getWorkerCV: (id: string) =>
    request(`/workers/${id}/cv`),

  // Verifications
  submitVerification: (data: any) =>
    request('/verifications', { method: 'POST', body: JSON.stringify(data) }),

  getMyVerifications: (token: string) =>
    request('/verifications', {}, token),

  approveVerification: (id: string, token: string) =>
    request(`/verifications/${id}/approve`, { method: 'PATCH' }, token),

  // Jobs
  getJobs: (params?: { category?: string; urgency?: string; search?: string }) => {
    const qs = new URLSearchParams(params as any).toString()
    return request(`/jobs${qs ? `?${qs}` : ''}`)
  },

  getJob: (id: string) =>
    request(`/jobs/${id}`),

  postJob: (data: any, token: string) =>
    request('/jobs', { method: 'POST', body: JSON.stringify(data) }, token),

  // Reviews
  getMyReviews: (token: string) =>
    request('/reviews', {}, token),

  postReview: (data: any, token: string) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(data) }, token),

  // Messages
  getThreads: (token: string) =>
    request('/messages', {}, token),

  getThread: (threadId: string, token: string) =>
    request(`/messages/${threadId}`, {}, token),

  sendMessage: (data: { receiverId: string; content: string }, token: string) =>
    request('/messages/send', { method: 'POST', body: JSON.stringify(data) }, token),
}
