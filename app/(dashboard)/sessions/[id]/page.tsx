'use client'

import '@livekit/components-styles'
import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { LiveKitRoom, VideoConference } from '@livekit/components-react'
import {
  ArrowLeft,
  CameraOff,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldAlert,
} from 'lucide-react'
import Link from 'next/link'

type SessionStatus = 'loading' | 'connected' | 'error' | 'ended'

interface PageProps {
  params?: Promise<{ id: string }>
}

export default function SessionPage({ params }: PageProps) {
  const router = useRouter()
  const routeParams = useParams()

  // Safely extract appointmentId from useParams or params Promise
  const [appointmentId, setAppointmentId] = useState<string>(() => {
    if (typeof routeParams?.id === 'string' && routeParams.id) {
      return routeParams.id
    }
    if (Array.isArray(routeParams?.id) && routeParams.id[0]) {
      return routeParams.id[0]
    }
    return ''
  })

  useEffect(() => {
    if (!appointmentId) {
      if (typeof routeParams?.id === 'string' && routeParams.id) {
        setAppointmentId(routeParams.id)
      } else if (Array.isArray(routeParams?.id) && routeParams.id[0]) {
        setAppointmentId(routeParams.id[0])
      } else if (params) {
        params
          .then((p) => {
            if (p?.id) setAppointmentId(p.id)
          })
          .catch(() => {})
      }
    }
  }, [routeParams, params, appointmentId])

  const [mounted, setMounted] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [wsUrl, setWsUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [permissionWarning, setPermissionWarning] = useState<string | null>(null)

  // 1. Fetch Session Token
  useEffect(() => {
    setMounted(true)

    if (!appointmentId) {
      return
    }

    let isCancelled = false

    async function fetchToken() {
      setStatus('loading')
      setErrorMessage(null)

      try {
        const response = await fetch('/api/session/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appointmentId }),
        })

        const data = (await response.json()) as {
          token?: string
          wsUrl?: string
          error?: string
          details?: string
        }

        if (isCancelled) return

        if (!response.ok) {
          const fallbackError =
            response.status === 401
              ? 'Unauthorized: Please sign in to join this private consultation.'
              : response.status === 403
              ? 'Forbidden: You are not a participant in this consultation.'
              : response.status === 404
              ? 'Appointment not found. This session may have expired or been removed.'
              : data.error || 'Failed to initialize session room.'

          setStatus('error')
          setErrorMessage(data.error || fallbackError)
          return
        }

        if (data.token && data.wsUrl) {
          setToken(data.token)
          setWsUrl(data.wsUrl)
          setStatus('connected')
        } else {
          setStatus('error')
          setErrorMessage(
            'The consultation server did not return valid connection credentials.'
          )
        }
      } catch (err: unknown) {
        if (isCancelled) return
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach the consultation server.'
        console.error('[Destiny Video Session] Connection error:', msg)
        setStatus('error')
        setErrorMessage(
          'Network connection error. Please verify your internet connection and try again.'
        )
      }
    }

    void fetchToken()

    return () => {
      isCancelled = true
    }
  }, [appointmentId])

  // 2. Session Teardown & Navigation
  const handleDisconnect = useCallback(() => {
    setStatus('ended')
  }, [])

  // Prevent SSR hydration mismatch
  if (!mounted) {
    return (
      <div className="flex min-h-[100dvh] w-full items-center justify-center bg-[#1E332B] text-[#FAF8F4]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C6D8CE]" />
      </div>
    )
  }

  // 3. Loading State
  if (status === 'loading') {
    return (
      <main className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#1E332B] px-5 text-[#FAF8F4]">
        <div className="flex max-w-md flex-col items-center text-center">
          <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 backdrop-blur-md">
            <Loader2 className="h-9 w-9 animate-spin text-[#C6D8CE]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6D8CE]">
            Destiny Telehealth
          </p>
          <h1 className="mt-2 font-heading text-2xl font-normal text-white">
            Connecting to your consultation
          </h1>
          <p className="mt-2 text-sm text-[#D8E6DF]">
            Establishing a private, encrypted 1-on-1 video room...
          </p>
          <div className="mt-6 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs text-[#D8E6DF]">
            <Lock className="h-3.5 w-3.5 text-[#F7EAE4]" />
            <span>End-to-end encrypted · Zero recordings</span>
          </div>
        </div>
      </main>
    )
  }

  // 4. Ended / Left State
  if (status === 'ended') {
    return (
      <main className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#1E332B] px-5 text-[#FAF8F4]">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white/10 p-8 text-center backdrop-blur-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E4EDE8]/20 text-[#E4EDE8]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="font-heading text-2xl font-normal text-white">Left Consultation</h1>
          <p className="mt-2 text-sm text-[#D8E6DF]">
            You have left the video room. While the session window is active, you or the other
            participant can rejoin at any time.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={() => {
                setStatus('loading')
                window.location.reload()
              }}
              className="w-full rounded-full bg-[#C46D4E] py-3 text-center text-sm font-medium text-[#FAF8F4] transition hover:bg-[#ad5c40]"
            >
              Rejoin Consultation
            </button>
            <Link
              href="/appointments"
              className="w-full rounded-full bg-[#FAF8F4] py-3 text-center text-sm font-medium text-[#1D2621] transition hover:bg-[#F2EFE9]"
            >
              Back to Appointments
            </Link>
            <Link
              href="/dashboard"
              className="w-full rounded-full border border-white/20 bg-transparent py-3 text-center text-sm font-medium text-white/90 transition hover:bg-white/10"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // 5. Error & Access Denied State (401, 403, 404, or network error)
  if (status === 'error' || !token || !wsUrl) {
    return (
      <main className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#1E332B] px-5 text-[#FAF8F4]">
        <div className="w-full max-w-lg rounded-3xl border border-[#DFC0B4]/30 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#DFC0B4]/40 bg-[#FBF2EE]/15 text-[#F7EAE4]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F7EAE4]">
            Access Restricted
          </p>
          <h1 className="mt-2 font-heading text-2xl font-normal text-white">
            Cannot Join Consultation
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#D8E6DF]">
            {errorMessage || 'You do not have authorization to access this consultation room.'}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FAF8F4] px-6 py-3 text-sm font-medium text-[#1D2621] transition hover:bg-[#F2EFE9]"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Dashboard
            </Link>
            <Link
              href="/appointments"
              className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/15"
            >
              View Appointments
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // 6. Connected State: LiveKit Video Room
  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-[#14221C]"
      data-lk-theme="default"
      style={{ height: '100dvh', minHeight: '100dvh' }}
    >
      {permissionWarning && (
        <div className="absolute left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-950/90 px-4 py-2.5 text-xs font-medium text-amber-200 shadow-xl backdrop-blur-md">
          <CameraOff className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{permissionWarning}</span>
          <button
            onClick={() => setPermissionWarning(null)}
            className="ml-2 underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      <LiveKitRoom
        video={true}
        audio={true}
        token={token}
        serverUrl={wsUrl || 'wss://destiny-video-sessions-som6m6u1.livekit.cloud'}
        connect={true}
        onDisconnected={handleDisconnect}
        onError={(err: Error) => {
          console.error('[LiveKit Error]:', err)
          if (
            err.name === 'NotAllowedError' ||
            err.message?.toLowerCase().includes('permission')
          ) {
            setPermissionWarning(
              'Camera or microphone access was blocked. Please grant permissions in your browser URL bar to share video/audio.'
            )
          }
        }}
        className="h-full w-full"
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  )
}
