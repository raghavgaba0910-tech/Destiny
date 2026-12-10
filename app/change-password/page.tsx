'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function ChangePasswordPage() {
  const router = useRouter()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const response = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const body = await response.json()
      if (!response.ok) {
        setError(body.error || 'Could not change the password.')
        return
      }
      await signOut({ redirect: false })
      router.replace('/login?passwordChanged=true')
      router.refresh()
    } catch {
      setError('Could not change your password. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F4] px-5 py-10 text-[#1D2621]">
      <form
        onSubmit={(event) => void submit(event)}
        className="w-full max-w-md rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
          Account security
        </p>
        <h1 className="mt-2 font-heading text-2xl font-normal text-[#1D2621]">
          Change your temporary password
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#4C5851]">
          Choose a new password before entering your professional workspace.
        </p>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-[#1D2621]">
            Temporary password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/15"
            />
          </label>
          <label className="block text-sm font-medium text-[#1D2621]">
            New password
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/15"
            />
            <span className="mt-1 block text-xs text-[#6E7B73]">
              At least 8 characters, an uppercase letter, and a number.
            </span>
          </label>
          <label className="block text-sm font-medium text-[#1D2621]">
            Confirm new password
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/15"
            />
          </label>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] p-3 text-sm text-[#7D3B26]"
          >
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="mt-6 w-full rounded-full bg-[#2B4C3F] px-5 py-3 font-medium text-[#FAF8F4] transition hover:bg-[#203A30] disabled:opacity-50"
        >
          {busy ? 'Updating…' : 'Change password'}
        </button>
      </form>
    </main>
  )
}
