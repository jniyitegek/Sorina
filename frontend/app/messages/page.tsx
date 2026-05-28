'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Navbar } from '@/app/components/layout/Navbar'
import { Sidebar } from '@/app/components/layout/Sidebar'
import { Button } from '@/app/components/ui/Button'
import { useWorkerProfile, useMessages } from '@/lib/hooks'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

function MessagesContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { profile } = useWorkerProfile()
  const { threads, loading: threadsLoading, refetch: refetchThreads, sendMessage } = useMessages()

  const targetUserId = searchParams.get('userId')
  const targetUserName = searchParams.get('userName')

  const [activeThreadId, setActiveThreadId] = useState<string | null>(null)
  const [threadMessages, setThreadMessages] = useState<any[]>([])
  const [threadLoading, setThreadLoading] = useState(false)
  const [messageInput, setMessageInput] = useState('')
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')
  const [virtualThread, setVirtualThread] = useState<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const token = (session as any)?.backendToken
  const myId = (session?.user as any)?.id
  const user = profile?.user
  const wp = profile?.profile

  const getOtherUser = useCallback((thread: any) => {
    if (!thread) return null
    let sId = ''
    if (typeof thread.senderId === 'object' && thread.senderId !== null) {
      sId = thread.senderId._id?.toString() || thread.senderId.toString()
    } else {
      sId = thread.senderId?.toString() || ''
    }
    return sId === myId?.toString() ? thread.receiver : thread.sender
  }, [myId])

  // Fetch messages for a specific thread
  const loadThread = useCallback(async (threadId: string, silent = false) => {
    if (!token) return
    if (!silent) setThreadLoading(true)
    try {
      const res = await fetch(`${API_URL}/messages/${threadId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setThreadMessages(Array.isArray(data) ? data : [])
    } catch {
      setThreadMessages([])
    } finally {
      if (!silent) setThreadLoading(false)
    }
  }, [token])

  // Setup active thread from search parameters or default to first thread
  useEffect(() => {
    if (!myId) return

    if (targetUserId && targetUserName) {
      const expectedThreadId = [myId, targetUserId].sort().join('_')
      const exists = threads.find((t: any) => t.threadId === expectedThreadId)

      if (exists) {
        if (activeThreadId !== expectedThreadId) {
          setActiveThreadId(expectedThreadId)
        }
        if (virtualThread !== null) {
          setVirtualThread(null)
        }
      } else {
        // Create virtual thread only if it doesn't exist
        if (!virtualThread || virtualThread.threadId !== expectedThreadId) {
          const vt = {
            threadId: expectedThreadId,
            senderId: { _id: myId },
            receiverId: { _id: targetUserId },
            sender: { _id: myId, name: session?.user?.name || 'Me' },
            receiver: { _id: targetUserId, name: targetUserName },
            content: 'Start a new conversation…',
            createdAt: new Date().toISOString(),
          }
          setVirtualThread(vt)
        }
        if (activeThreadId !== expectedThreadId) {
          setActiveThreadId(expectedThreadId)
        }
      }
    } else if (threads.length > 0 && !activeThreadId) {
      // Default to the most recent thread if none selected via query
      setActiveThreadId(threads[0].threadId)
    }
  }, [threads, myId, targetUserId, targetUserName, session, activeThreadId, virtualThread])

  useEffect(() => {
    if (activeThreadId) {
      loadThread(activeThreadId)
    }
  }, [activeThreadId, loadThread])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [threadMessages])

  // Poll for new messages silently every 4 seconds in the background
  useEffect(() => {
    if (!activeThreadId) return
    const interval = setInterval(() => loadThread(activeThreadId, true), 4000)
    return () => clearInterval(interval)
  }, [activeThreadId, loadThread])

  const handleSend = async () => {
    if (!messageInput.trim() || !activeThreadId || sending) return
    
    // Find active thread (either real or virtual)
    let activeThreadObj = threads.find((t: any) => t.threadId === activeThreadId)
    if (!activeThreadObj && virtualThread?.threadId === activeThreadId) {
      activeThreadObj = virtualThread
    }

    if (!activeThreadObj) return

    const otherUserObj = getOtherUser(activeThreadObj)
    if (!otherUserObj) return
    const receiverId = otherUserObj._id

    setSending(true)
    try {
      await sendMessage(receiverId, messageInput.trim())
      setMessageInput('')
      
      // If we just sent a message on a virtual thread, clear it and let refetch reload it
      if (virtualThread?.threadId === activeThreadId) {
        setVirtualThread(null)
      }
      
      await loadThread(activeThreadId)
      refetchThreads()
    } catch {
      alert('Failed to send message.')
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  // Prepend virtual thread if active
  let allThreads = [...threads]
  if (virtualThread && !threads.some((t: any) => t.threadId === virtualThread.threadId)) {
    allThreads = [virtualThread, ...threads]
  }

  const filteredThreads = allThreads.filter((t: any) => {
    const other = getOtherUser(t)
    return !search || other?.name?.toLowerCase().includes(search.toLowerCase())
  })

  const currentActiveThread = allThreads.find((t: any) => t.threadId === activeThreadId)
  const otherUser = currentActiveThread ? getOtherUser(currentActiveThread) : null

  function formatTime(dateStr: string) {
    const d = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' })
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  if (status === 'unauthenticated') { router.push('/login'); return null }

  return (
    <div className="h-screen bg-sorina-bg flex flex-col overflow-hidden">
      <Navbar user={{ name: user?.name ?? '', role: (session?.user as any)?.role === 'client' ? 'Employer' : (wp?.specialization ?? 'Worker'), verified: (session?.user as any)?.role === 'client' ? true : (wp?.verified ?? false), sorinaId: user?.sorinaId }} notificationCount={0} />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto overflow-hidden animate-in fade-in duration-300">
        <Sidebar className="w-64 shrink-0 hidden lg:block border-r border-slate-200" />

        <main className="flex-1 flex overflow-hidden bg-white m-4 md:m-6 lg:m-8 rounded-2xl border border-slate-200 shadow-sm">

          {/* ── Thread List ────────────────────────────── */}
          <div className="w-full md:w-80 lg:w-96 border-r border-slate-200 flex flex-col bg-slate-50/50 shrink-0">
            <div className="p-4 md:p-6 border-b border-slate-200 bg-white">
              <h2 className="text-xl font-black text-slate-900 mb-4">Messages</h2>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input type="text" placeholder="Search conversations..." value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-100 rounded-lg text-sm text-slate-900 placeholder-slate-500 focus:bg-white focus:ring-2 focus:ring-sorina-accent outline-none transition-all font-semibold" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {threadsLoading ? (
                <div className="space-y-1 p-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="p-4 flex gap-3 animate-pulse">
                      <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                      <div className="flex-1 space-y-2"><div className="h-3 bg-slate-200 rounded w-3/4" /><div className="h-3 bg-slate-200 rounded w-1/2" /></div>
                    </div>
                  ))}
                </div>
              ) : filteredThreads.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
                  <svg className="w-12 h-12 mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p className="font-semibold text-sm text-slate-500">No conversations yet</p>
                  <p className="text-xs mt-1 text-slate-400">Your sent or received messages will appear here.</p>
                </div>
              ) : (
                filteredThreads.map((thread: any) => {
                  const other = getOtherUser(thread)
                  const isActive = thread.threadId === activeThreadId
                  const initial = other?.name?.charAt(0)?.toUpperCase() ?? '?'
                  return (
                    <button key={thread.threadId} onClick={() => {
                      setActiveThreadId(thread.threadId)
                      if (virtualThread && virtualThread.threadId !== thread.threadId) {
                        setVirtualThread(null)
                      }
                    }}
                      className={`w-full p-4 flex items-start gap-3 text-left transition-colors border-l-4 ${isActive ? 'bg-white border-sorina-accent shadow-sm' : 'border-transparent hover:bg-slate-100/70'}`}>
                      <div className="relative shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isActive ? 'bg-sorina-accent text-white font-black' : 'bg-slate-200 text-slate-600 font-extrabold'}`}>
                          {other?.avatar ? <img src={other.avatar} className="w-full h-full rounded-full object-cover" /> : initial}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="text-sm font-extrabold text-slate-900 truncate pr-2">{other?.name ?? 'Unknown'}</h4>
                          <span className="text-[10px] text-slate-400 font-bold shrink-0">{formatTime(thread.createdAt)}</span>
                        </div>
                        <p className="text-xs text-slate-500 truncate font-medium">{thread.content}</p>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          {/* ── Chat Window ────────────────────────────── */}
          {activeThreadId && otherUser ? (
            <div className="flex-1 flex flex-col bg-white min-w-0">
              {/* Header */}
              <div className="h-20 px-6 border-b border-slate-200 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-sorina-accent/10 text-sorina-accent flex items-center justify-center font-bold overflow-hidden">
                    {otherUser?.avatar
                      ? <img src={otherUser.avatar} className="w-full h-full object-cover rounded-full" />
                      : otherUser?.name?.charAt(0)?.toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{otherUser?.name}</h3>
                    <p className="text-xs text-slate-400 font-semibold">{otherUser?.email}</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20">
                {threadLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="w-8 h-8 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : threadMessages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm">
                    <p className="font-bold">No messages yet.</p>
                    <p className="text-xs text-slate-400 mt-1">Say hello to start the conversation!</p>
                  </div>
                ) : (
                  threadMessages.map((msg: any) => {
                    const isMe = msg.senderId?._id === myId || msg.senderId === myId
                    return (
                      <div key={msg._id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        {!isMe && (
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 overflow-hidden">
                              {msg.senderId?.avatar ? <img src={msg.senderId.avatar} className="w-full h-full object-cover" /> : msg.senderId?.name?.charAt(0) ?? '?'}
                            </div>
                            <span className="text-[10px] text-slate-400 font-bold">{msg.senderId?.name}</span>
                          </div>
                        )}
                        <div className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-sm text-sm font-semibold leading-relaxed ${isMe ? 'bg-sorina-accent text-white rounded-br-none' : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-bl-none'}`}>
                          <p className="whitespace-pre-line">{msg.content}</p>
                        </div>
                        <span className="text-[9px] text-slate-450 font-bold mt-1 px-1">{formatTime(msg.createdAt)}</span>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 bg-white border-t border-slate-200">
                <div className="flex items-center gap-3 max-w-4xl mx-auto">
                  <input type="text" placeholder="Type a message…"
                    className="flex-1 bg-slate-150 rounded-full px-5 py-3 text-sm text-slate-900 placeholder-slate-500 focus:bg-white focus:ring-2 focus:ring-sorina-accent outline-none transition-all font-semibold"
                    value={messageInput}
                    onChange={e => setMessageInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={sending}
                  />
                  <Button variant="primary" className="shrink-0 rounded-full px-6 py-2.5 text-sm font-black" onClick={handleSend} disabled={!messageInput.trim() || sending}>
                    {sending ? (
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                    ) : 'Send'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/20 text-slate-450 p-6 text-center">
              <svg className="w-16 h-16 mb-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-lg font-bold text-slate-700">Select a conversation</p>
              <p className="text-sm mt-1 text-slate-400">Choose a worker or client from the list to start messaging.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default function MessagesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-sorina-bg flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-sorina-accent border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-600 font-medium">Loading messages dashboard…</p>
        </div>
      </div>
    }>
      <MessagesContent />
    </Suspense>
  )
}
