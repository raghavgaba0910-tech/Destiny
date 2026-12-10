'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Check, Heart, Leaf, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z
  .object({
    name: z.string().trim().min(2, 'Please enter at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Z]/, 'Add at least one uppercase letter')
      .regex(/[0-9]/, 'Add at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'The passwords don’t match',
    path: ['confirmPassword'],
  })

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  function setField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setServerError('')
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setServerError('')
    const parsed = schema.safeParse(form)
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      parsed.error.errors.forEach((item) => {
        if (item.path[0]) nextErrors[String(item.path[0])] = item.message
      })
      setErrors(nextErrors)
      return
    }
    setLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          password: parsed.data.password,
        }),
      })
      const body = await response.json()
      if (!response.ok) {
        setServerError(body.error || 'We couldn’t create your account. Please try again.')
        return
      }
      router.push('/login?registered=true')
    } catch {
      setServerError('Account creation is temporarily unavailable. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const fields: {
    id: keyof typeof form
    label: string
    type: string
    placeholder: string
    autoComplete: string
  }[] = [
    {
      id: 'name',
      label: 'Your name',
      type: 'text',
      placeholder: 'How should we address you?',
      autoComplete: 'name',
    },
    {
      id: 'email',
      label: 'Email address',
      type: 'email',
      placeholder: 'you@example.com',
      autoComplete: 'email',
    },
    {
      id: 'password',
      label: 'Create a password',
      type: 'password',
      placeholder: 'At least 8 characters',
      autoComplete: 'new-password',
    },
    {
      id: 'confirmPassword',
      label: 'Confirm password',
      type: 'password',
      placeholder: 'Type it once more',
      autoComplete: 'new-password',
    },
  ]

  return (
    <main className="grid min-h-screen bg-[#FAF8F4] text-[#1D2621] lg:grid-cols-[1.02fr_0.98fr]">
      <section className="relative hidden overflow-hidden bg-[#1E332B] px-10 py-10 text-[#FAF8F4] lg:flex lg:flex-col lg:justify-between xl:px-16">
        <Image
          src="/images/story-reflection.jpg"
          alt="Calm window seat reflection scene"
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
            <Heart className="h-3.5 w-3.5 text-[#F7EAE4]" /> A softer place to begin
          </span>
          <h1 className="mt-6 font-heading text-5xl font-normal leading-[1.08] tracking-tight xl:text-6xl">
            A little space to <em className="italic text-[#E4EDE8]">start again.</em>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#D8E6DF]">
            Make an account to save your assessments, revisit your care report, and explore next
            steps whenever it feels right.
          </p>
          <div className="mt-9 grid grid-cols-2 gap-3">
            {[
              ['01', 'Private assessment'],
              ['02', 'Understand your options'],
              ['03', 'Explore sample providers'],
              ['04', 'Go at your pace'],
            ].map(([number, text]) => (
              <div
                key={number}
                className="rounded-2xl border border-white/15 bg-white/[0.08] p-3.5"
              >
                <span className="text-[10px] font-semibold text-[#F7EAE4]">{number}</span>
                <p className="mt-1.5 text-xs font-medium text-[#FAF8F4]/90">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-[11px] leading-5 text-[#C6D8CE]/75">
          Not a clinical, pharmacy, or emergency service.
        </p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:justify-end">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5851] transition hover:text-[#2B4C3F] lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6E7B73]">
            <LockKeyhole className="h-3.5 w-3.5" /> Your account, your space
          </span>
        </div>
        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-10">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
            <Leaf className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
            Begin when you’re ready
          </p>
          <h2 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#1D2621]">
            Create your account
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#4C5851]">
            Just a few details to make this space yours.
          </p>
          <form onSubmit={(event) => void handleSubmit(event)} className="mt-7 space-y-4">
            {fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id} className="text-xs font-medium text-[#1D2621]">
                  {field.label}
                </Label>
                <Input
                  id={field.id}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  value={form[field.id]}
                  onChange={(event) => setField(field.id, event.target.value)}
                  aria-invalid={Boolean(errors[field.id])}
                  aria-describedby={errors[field.id] ? `${field.id}-error` : undefined}
                  className="h-12 rounded-xl border-[#E5DFD5] bg-white px-4 text-sm text-[#1D2621] placeholder:text-[#6E7B73] focus-visible:ring-[#2B4C3F]/20"
                  required
                />
                {errors[field.id] && (
                  <p id={`${field.id}-error`} className="text-xs text-[#7D3B26]">
                    {errors[field.id]}
                  </p>
                )}
              </div>
            ))}
            {serverError && (
              <p
                role="alert"
                className="rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] px-3.5 py-3 text-xs leading-5 text-[#7D3B26]"
              >
                {serverError}
              </p>
            )}
            <Button
              type="submit"
              className="h-12 w-full rounded-full bg-[#2B4C3F] text-sm font-medium text-[#FAF8F4] hover:bg-[#203A30]"
              disabled={loading}
            >
              {loading ? (
                'Creating your account…'
              ) : (
                <>
                  Create your account <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#E5DFD5] bg-[#F2EFE9] p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2B4C3F]" />
            <p className="text-[11px] leading-5 text-[#4C5851]">
              Use fictional information only. Do not enter sensitive health details.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[#4C5851]">
            <Check className="h-3.5 w-3.5 text-[#2B4C3F]" /> Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[#2B4C3F] hover:underline">
              Sign in
            </Link>
          </div>
        </div>
        <p className="pb-2 text-center text-[11px] text-[#6E7B73]">
          Need urgent support in India? Call{' '}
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
