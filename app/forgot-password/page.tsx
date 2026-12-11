'use client'

import Link from 'next/link'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, KeyRound, Leaf, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function ForgotPasswordForm() {
  const searchParams = useSearchParams()
  const portal = searchParams.get('portal') === 'professional' ? 'professional' : 'patient'
  const backHref = portal === 'professional' ? '/professional-login' : '/login'

  const [identifier, setIdentifier] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!identifier.trim()) {
      setError(
        portal === 'professional'
          ? 'Enter your Destiny ID or registered email address.'
          : 'Enter your registered email address.'
      )
      return
    }
    setLoading(true)
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), portal }),
      })
      const body = await response.json()
      if (!response.ok) {
        setError(body.error || 'We could not process your request right now.')
        return
      }
      setMessage(
        body.message ||
          'If an eligible account matches those details, a password reset link has been sent.'
      )
      setIdentifier('')
    } catch {
      setError('Password recovery is temporarily unavailable. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col justify-center bg-[#FAF8F4] px-5 py-10 text-[#1D2621]">
      <div className="mx-auto w-full max-w-md">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4C5851] transition hover:text-[#2B4C3F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>

        <section className="mt-6 rounded-[2rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
              <KeyRound className="h-5 w-5" />
            </span>
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D2621]">
              <Leaf className="h-4 w-4 text-[#2B4C3F]" />
              <span className="font-heading">
                Destiny<span className="text-[#C46D4E]">.</span>
              </span>
            </Link>
          </div>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
            {portal === 'professional' ? 'Professional password recovery' : 'Client password recovery'}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#1D2621]">
            Forgot your password?
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#4C5851]">
            {portal === 'professional'
              ? 'Enter your Destiny professional ID (for example, DT00001P) or registered email address and we’ll send a 30-minute reset link.'
              : 'Enter the email address linked to your Destiny client account and we’ll send a 30-minute reset link.'}
          </p>

          <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-xs font-medium text-[#1D2621]">
                {portal === 'professional' ? 'Destiny ID or registered email' : 'Email address'}
              </Label>
              <Input
                id="identifier"
                type={portal === 'professional' ? 'text' : 'email'}
                autoComplete="username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder={
                  portal === 'professional' ? 'DT00001P or you@example.com' : 'you@example.com'
                }
                className="h-12 rounded-xl border-[#E5DFD5] bg-[#FAF8F4] px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
                required
              />
            </div>

            {message && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-2xl border border-[#C6D8CE] bg-[#E4EDE8] p-4 text-xs leading-5 text-[#2B4C3F]"
              >
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] px-3.5 py-3 text-xs leading-5 text-[#7D3B26]"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-full bg-[#2B4C3F] text-sm font-medium text-[#FAF8F4] hover:bg-[#203A30]"
            >
              {loading ? (
                'Sending reset link…'
              ) : (
                <>
                  Send reset link <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 border-t border-[#E5DFD5] pt-4 text-center text-xs text-[#4C5851]">
            Remembered your password?{' '}
            <Link href={backHref} className="font-semibold text-[#2B4C3F] hover:underline">
              Return to sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#FAF8F4]" />}>
      <ForgotPasswordForm />
    </Suspense>
  )
}

