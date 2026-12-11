'use client'

import Link from 'next/link'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Leaf, LockKeyhole } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const portal = searchParams.get('portal') === 'professional' ? 'professional' : 'patient'
  const loginHref = portal === 'professional' ? '/professional-login' : '/login'

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (!token) {
      setError('This reset link is incomplete or invalid. Request a new password reset link.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      })
      const body = await response.json()
      if (!response.ok) {
        setError(body.error || 'Could not update your password.')
        return
      }
      const targetPortal =
        body.role && body.role !== 'PATIENT' ? '/professional-login' : '/login'
      router.replace(`${targetPortal}?reset=true`)
      router.refresh()
    } catch {
      setError('Password reset is temporarily unavailable. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col justify-center bg-[#FAF8F4] px-5 py-10 text-[#1D2621]">
      <div className="mx-auto w-full max-w-md">
        <Link
          href={loginHref}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4C5851] transition hover:text-[#2B4C3F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>

        <section className="mt-6 rounded-[2rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D2621]">
              <Leaf className="h-4 w-4 text-[#2B4C3F]" />
              <span className="font-heading">
                Destiny<span className="text-[#C46D4E]">.</span>
              </span>
            </Link>
          </div>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
            Account recovery
          </p>
          <h1 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#1D2621]">
            Choose a new password
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#4C5851]">
            Use at least 8 characters, including one uppercase letter and one number.
          </p>

          {!token ? (
            <div className="mt-6 space-y-4">
              <p
                role="alert"
                className="rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] px-4 py-3 text-xs leading-5 text-[#7D3B26]"
              >
                This reset link is missing its security token. Please request a fresh link.
              </p>
              <Link
                href={`/forgot-password?portal=${portal}`}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#2B4C3F] text-sm font-medium text-[#FAF8F4] hover:bg-[#203A30]"
              >
                Request a new reset link
              </Link>
            </div>
          ) : (
            <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password" className="text-xs font-medium text-[#1D2621]">
                  New password
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="h-12 rounded-xl border-[#E5DFD5] bg-[#FAF8F4] px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-xs font-medium text-[#1D2621]">
                  Confirm new password
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Type it once more"
                  className="h-12 rounded-xl border-[#E5DFD5] bg-[#FAF8F4] px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
                  required
                />
              </div>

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
                  'Updating password…'
                ) : (
                  <>
                    Save new password <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          )}
        </section>
      </div>
    </main>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#FAF8F4]" />}>
      <ResetPasswordForm />
    </Suspense>
  )
}

