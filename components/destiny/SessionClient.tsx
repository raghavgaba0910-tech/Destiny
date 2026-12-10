'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Leaf } from 'lucide-react'

export function SessionClient({
  appointmentId,
  available,
}: {
  appointmentId: string
  available: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState('')
  const [joined, setJoined] = useState(false)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [muted, setMuted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [message, setMessage] = useState('')
  const [ending, setEnding] = useState(false)
  const router = useRouter()

  useEffect(() => {
    return () => streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  useEffect(() => {
    if (!joined) return
    const timer = window.setInterval(() => setElapsed((time) => time + 1), 1000)
    return () => window.clearInterval(timer)
  }, [joined])

  async function startPreview() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera preview is not supported in this browser. You can still open the session room.'
      )
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraError('')
    } catch {
      setCameraError(
        'Camera or microphone permission was not granted. You can still open the session room.'
      )
    }
  }

  function toggleCamera() {
    const next = !cameraEnabled
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = next
    })
    setCameraEnabled(next)
  }

  function toggleMute() {
    const next = !muted
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next
    })
    setMuted(next)
  }

  async function endSession() {
    setEnding(true)
    const response = await fetch(`/api/appointments/${appointmentId}/complete`, {
      method: 'PATCH',
    })
    const body = await response.json()
    if (!response.ok) {
      setMessage(body.error || 'Could not complete the session.')
      setEnding(false)
      return
    }
    streamRef.current?.getTracks().forEach((track) => track.stop())
    router.push('/appointments?completed=1')
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 text-[#1D2621]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
            Session room
          </p>
          <h1 className="mt-2 font-heading text-3xl font-normal text-[#1D2621]">Your session</h1>
        </div>
        <span className="rounded-full border border-[#C6D8CE] bg-[#E4EDE8] px-4 py-2 text-xs font-semibold text-[#2B4C3F]">
          No recordings or transcripts
        </span>
      </div>
      {!available && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-[#DFC0B4] bg-[#FBF2EE] p-4 text-sm text-[#7D3B26]"
        >
          This room opens from 10 minutes before the appointment until 15 minutes after its start
          time. It does not connect remote participants; arrange the actual session through a
          separate secure service.
        </div>
      )}
      <div className="mt-7 grid gap-5 md:grid-cols-[1fr_280px]">
        <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-3xl bg-[#1E332B] p-5">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#FAF8F4]/90">
            <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 text-[#E4EDE8]">
              <Leaf className="h-8 w-8" />
            </div>
            <p className="font-heading text-xl font-normal">Your professional will appear here</p>
            <p className="mt-1 text-sm text-[#D8E6DF]/80">
              Local camera preview · no remote connection
            </p>
          </div>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute bottom-4 right-4 z-10 h-32 w-48 rounded-2xl bg-black object-cover"
          />
          {joined && (
            <div className="absolute left-5 top-5 z-10 rounded-full bg-black/40 px-3 py-1.5 text-sm text-white">
              {String(Math.floor(elapsed / 60)).padStart(2, '0')}:
              {String(elapsed % 60).padStart(2, '0')}
            </div>
          )}
        </div>
        <aside className="rounded-3xl border border-[#E5DFD5] bg-white p-5 shadow-2xs">
          <h2 className="font-heading text-lg font-normal text-[#1D2621]">Before you begin</h2>
          <p className="mt-2 text-sm leading-6 text-[#4C5851]">
            This room does not connect you to your professional. Arrange the actual conversation
            through a separate secure service. Camera and microphone are used only for a local
            preview and are not recorded or transmitted.
          </p>
          {!joined ? (
            <button
              disabled={!available}
              onClick={() => {
                void startPreview()
                setJoined(true)
              }}
              className="mt-5 w-full rounded-full bg-[#2B4C3F] px-5 py-3 font-medium text-[#FAF8F4] transition hover:bg-[#203A30] disabled:opacity-50"
            >
              Open session room
            </button>
          ) : (
            <div className="mt-5 space-y-2">
              <button
                onClick={toggleCamera}
                className="w-full rounded-full border border-[#E5DFD5] px-4 py-2.5 text-sm font-medium text-[#1D2621] hover:bg-[#FAF8F4]"
              >
                {cameraEnabled ? 'Turn camera off' : 'Turn camera on'}
              </button>
              <button
                onClick={toggleMute}
                className="w-full rounded-full border border-[#E5DFD5] px-4 py-2.5 text-sm font-medium text-[#1D2621] hover:bg-[#FAF8F4]"
              >
                {muted ? 'Unmute microphone' : 'Mute microphone'}
              </button>
              <button
                disabled={ending}
                onClick={() => void endSession()}
                className="w-full rounded-full border border-[#DFC0B4] bg-[#FBF2EE] px-4 py-2.5 text-sm font-semibold text-[#7D3B26] hover:bg-[#F7EAE4]"
              >
                {ending ? 'Ending…' : 'End session'}
              </button>
            </div>
          )}
          {cameraError && <p className="mt-3 text-xs text-[#7D3B26]">{cameraError}</p>}
          {message && (
            <p role="alert" className="mt-3 text-sm text-[#7D3B26]">
              {message}
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
