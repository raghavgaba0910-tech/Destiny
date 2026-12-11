'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Heart,
  Leaf,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email or professional ID'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginFormProps = {
  professional: boolean
  registered: boolean
  reset?: boolean
}

const professionalRoles = [
  { value: 'PSYCHIATRIST', label: 'Psychiatrist' },
  { value: 'COUNSELLOR', label: 'Counsellor' },
  { value: 'THERAPIST', label: 'Therapist' },
  { value: 'ADMIN', label: 'Admin' },
]

export default function LoginForm({ professional, registered, reset = false }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(professional ? 'PSYCHIATRIST' : 'PATIENT')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    const parsed = schema.safeParse({ email, password })
    if (!parsed.success) {
      setError(parsed.error.errors[0].message)
      return
    }
    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email: parsed.data.email,
        password: parsed.data.password,
        expectedRole: role,
        redirect: false,
      })
      if (result?.error) {
        setError(
          'We couldn’t sign you in with those details. Check your email and password, then try again.'
        )
        return
      }
      router.replace(role === 'PATIENT' ? '/dashboard' : role === 'ADMIN' ? '/admin' : '/pro')
      router.refresh()
    } catch {
      setError('Sign-in is temporarily unavailable. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (professional) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-5 py-8 text-[#1D2621] sm:px-8 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/professional-register"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4C5851] transition hover:text-[#2B4C3F]"
          >
            <ArrowLeft className="h-4 w-4" /> Professional application
          </Link>
          <div className="mt-8 grid min-h-[650px] overflow-hidden rounded-[2rem] border border-[#E5DFD5] bg-white shadow-[0_28px_80px_-46px_rgba(29,38,33,0.2)] lg:grid-cols-[0.9fr_1.1fr]">
            <section className="relative flex flex-col justify-between overflow-hidden bg-[#1E332B] p-7 text-[#FAF8F4] sm:p-10 lg:p-12">
              <Image
                src="/images/therapy-space.jpg"
                alt="Sunlit therapy consultation room"
                fill
                className="object-cover opacity-20"
              />
              <div className="relative">
                <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-sm font-medium">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10">
                    <Leaf className="h-4 w-4 text-[#E4EDE8]" />
                  </span>
                  <span className="font-heading text-lg">
                    Destiny<span className="text-[#C46D4E]">.</span>
                  </span>
                </Link>
              </div>
              <div className="relative py-12">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#E4EDE8]">
                  <BriefcaseBusiness className="h-5 w-5" />
                </span>
                <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6D8CE]">
                  Professional workspace
                </p>
                <h1 className="mt-3 max-w-md font-heading text-4xl font-normal leading-tight tracking-tight sm:text-5xl">
                  Welcome to your practice space.
                </h1>
                <p className="mt-5 max-w-md text-sm leading-7 text-[#D8E6DF]">
                  Manage your Destiny workspace, appointments, and professional care workflows from
                  one calm, secure place.
                </p>
              </div>
              <p className="relative text-xs leading-5 text-[#C6D8CE]/80">
                Professional access is provided after your application is reviewed and approved.
              </p>
            </section>

            <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
              <div className="w-full max-w-md">
                <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#6E7B73]">
                  Professional &amp; admin access
                </p>
                <h2 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#1D2621]">
                  Sign in to Destiny
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#4C5851]">
                  Use the credentials for your approved account.
                </p>
                <div className="mt-6 rounded-2xl border border-[#C6D8CE] bg-[#E4EDE8]/65 p-4 text-[#1D2621]">
                  <p className="text-xs font-semibold text-[#2B4C3F]">For approved professionals</p>
                  <p className="mt-1.5 text-xs leading-5 text-[#4C5851]">
                    Enter the Destiny ID (for example, DT00001P) or email address, plus the
                    temporary password sent to your registered email after admin approval. You’ll be
                    asked to change the temporary password at first sign-in.
                  </p>
                </div>
                {reset && (
                  <p
                    role="status"
                    className="mt-5 rounded-2xl border border-[#C6D8CE] bg-[#E4EDE8] px-4 py-3 text-xs leading-5 text-[#2B4C3F]"
                  >
                    Your password has been updated. Sign in with your new password.
                  </p>
                )}
                <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-medium text-[#1D2621]">
                      {role === 'ADMIN' ? 'Admin email address' : 'Destiny ID or registered email'}
                    </Label>
                    <Input
                      id="email"
                      type="text"
                      autoComplete="username"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={
                        role === 'ADMIN' ? 'admin@example.com' : 'DT00001P or you@example.com'
                      }
                      className="h-12 rounded-xl border-[#E5DFD5] bg-[#FAF8F4] px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-role" className="text-xs font-medium text-[#1D2621]">
                      Sign in as
                    </Label>
                    <select
                      id="login-role"
                      value={role}
                      onChange={(event) => setRole(event.target.value)}
                      className="h-12 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-4 text-sm text-[#1D2621] focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/20"
                    >
                      {professionalRoles.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-xs font-medium text-[#1D2621]">
                        {role === 'ADMIN' ? 'Password' : 'Password or temporary password'}
                      </Label>
                      {role !== 'ADMIN' && (
                        <Link
                          href="/forgot-password?portal=professional"
                          className="text-xs font-medium text-[#2B4C3F] hover:underline"
                        >
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <Input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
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
                    className="h-12 w-full rounded-full bg-[#2B4C3F] text-sm font-medium text-[#FAF8F4] hover:bg-[#203A30]"
                    disabled={loading}
                  >
                    {loading ? (
                      'Signing you in…'
                    ) : (
                      <>
                        Continue to workspace <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
                <p className="mt-6 text-center text-xs text-[#4C5851]">
                  Not registered yet?{' '}
                  <Link
                    href="/professional-register"
                    className="font-semibold text-[#2B4C3F] hover:underline"
                  >
                    Submit an application for admin review
                  </Link>
                  .
                </p>
                <p className="mt-6 border-t border-[#E5DFD5] pt-5 text-center text-[11px] leading-5 text-[#6E7B73]">
                  If you need urgent support in India, call{' '}
                  <a href="tel:112" className="font-semibold text-[#7D3B26] underline">
                    112
                  </a>{' '}
                  or Tele-MANAS at{' '}
                  <a href="tel:14416" className="font-semibold text-[#7D3B26] underline">
                    14416
                  </a>
                  .
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="grid min-h-screen bg-[#FAF8F4] text-[#1D2621] lg:grid-cols-[1.02fr_0.98fr]">
      <section className="relative hidden overflow-hidden bg-[#1E332B] px-10 py-10 text-[#FAF8F4] lg:flex lg:flex-col lg:justify-between xl:px-16">
        <Image
          src="/images/hero-sanctuary.jpg"
          alt="Sunlit therapy corner with linen armchair and warm tea"
          fill
          className="object-cover opacity-25"
        />
        <Link href="/" className="relative flex w-fit items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10">
            <Leaf className="h-4 w-4 text-[#E4EDE8]" />
          </span>
          <span className="font-heading text-xl">
            Destiny<span className="text-[#C46D4E]">.</span>
          </span>
        </Link>
        <div className="relative max-w-xl py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#E4EDE8]">
            <Heart className="h-3.5 w-3.5 text-[#F7EAE4]" /> Your space is here
          </span>
          <h1 className="mt-6 font-heading text-5xl font-normal leading-[1.08] tracking-tight xl:text-6xl">
            Welcome back to <em className="italic text-[#E4EDE8]">your pace.</em>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#D8E6DF]">
            Pick up where you left off. No rush to have everything figured out — just one small,
            steady step at a time.
          </p>
          <div className="mt-10 space-y-4">
            {[
              'Your assessments and care reports',
              'Appointments and people you’ve explored',
              'A private place to notice your progress',
            ].map((text) => (
              <p key={text} className="flex items-center gap-3 text-xs text-[#FAF8F4]/90">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-[#E4EDE8]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {text}
              </p>
            ))}
          </div>
        </div>
        <p className="relative text-[11px] leading-5 text-[#C6D8CE]/75">
          Destiny is not a clinical or emergency service.
        </p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:justify-end">
          <Link
            href="/for-patients"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5851] transition hover:text-[#2B4C3F] lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6E7B73]">
            <LockKeyhole className="h-3.5 w-3.5" /> A private space
          </span>
        </div>

        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-12">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
            <Leaf className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
            For Clients · Client Portal
          </p>
          <h2 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#1D2621]">
            Client sign in
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#4C5851]">
            Sign in to continue your journey with Destiny.
          </p>
          {registered && (
            <p
              role="status"
              className="mt-5 rounded-2xl border border-[#C6D8CE] bg-[#E4EDE8] px-4 py-3 text-xs leading-5 text-[#2B4C3F]"
            >
              Your client account is ready. Sign in to continue.
            </p>
          )}
          {reset && (
            <p
              role="status"
              className="mt-5 rounded-2xl border border-[#C6D8CE] bg-[#E4EDE8] px-4 py-3 text-xs leading-5 text-[#2B4C3F]"
            >
              Your password has been updated. Sign in with your new password.
            </p>
          )}
          <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium text-[#1D2621]">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-12 rounded-xl border-[#E5DFD5] bg-white px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-medium text-[#1D2621]">
                  Password
                </Label>
                <Link
                  href="/forgot-password?portal=patient"
                  className="text-xs font-medium text-[#2B4C3F] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="h-12 rounded-xl border-[#E5DFD5] bg-white px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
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
              className="h-12 w-full rounded-full bg-[#2B4C3F] text-sm font-medium text-[#FAF8F4] hover:bg-[#203A30]"
              disabled={loading}
            >
              {loading ? (
                'Signing you in…'
              ) : (
                <>
                  Sign in <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#E5DFD5] bg-[#F2EFE9] p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2B4C3F]" />
            <p className="text-[11px] leading-5 text-[#4C5851]">
              Please don’t enter real or sensitive health information.
            </p>
          </div>
          <p className="mt-7 text-center text-xs text-[#4C5851]">
            New to Destiny?{' '}
            <Link href="/register" className="font-semibold text-[#2B4C3F] hover:underline">
              Create your client account
            </Link>
          </p>
        </div>
        <p className="pb-2 text-center text-[11px] text-[#6E7B73]">
          If you need urgent support in India, call{' '}
          <a href="tel:112" className="font-semibold text-[#7D3B26] underline">
            112
          </a>{' '}
          · Tele-MANAS{' '}
          <a href="tel:14416" className="font-semibold text-[#7D3B26] underline">
            14416
          </a>
        </p>
      </section>
    </main>
  )
}
