import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { createPasswordResetToken } from '@/lib/password-reset'
import { MailDeliveryError, sendPasswordResetEmail } from '@/lib/mail'

const schema = z.object({
  identifier: z.string().trim().min(1, 'Enter your registered email or Destiny ID').max(254),
  portal: z.enum(['patient', 'professional']).default('patient'),
})

const GENERIC_MESSAGE =
  'If an eligible account matches those details, a password reset link has been sent to its registered email address.'

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const rateLimit = checkRateLimit(`forgot-pwd:${ip}`, {
    windowMs: 15 * 60_000,
    maxRequests: 5,
  })
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many password reset requests. Please try again later.' },
      {
        status: 429,
        headers: { 'Retry-After': String(Math.ceil(rateLimit.resetMs / 1000)) },
      }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const identifier = parsed.data.identifier.trim()
  const isProfessionalCode = /^DT\d{5}[TCP]$/i.test(identifier)

  let user: {
    id: string
    name: string
    email: string
    role: string
    passwordHash: string
    isApprovedPro: boolean
  } | null = null

  if (parsed.data.portal === 'professional') {
    if (isProfessionalCode) {
      const pro = await db.professional.findUnique({
        where: { professionalCode: identifier.toUpperCase(), isApproved: true },
        include: { user: true },
      })
      if (pro?.user) {
        user = {
          id: pro.user.id,
          name: pro.user.name,
          email: pro.user.email,
          role: pro.user.role,
          passwordHash: pro.user.passwordHash,
          isApprovedPro: pro.isApproved,
        }
      }
    } else {
      const found = await db.user.findUnique({
        where: { email: identifier.toLowerCase() },
        include: { professional: { select: { isApproved: true } } },
      })
      if (found) {
        user = {
          id: found.id,
          name: found.name,
          email: found.email,
          role: found.role,
          passwordHash: found.passwordHash,
          isApprovedPro: Boolean(found.professional?.isApproved),
        }
      }
    }
  } else {
    const found = await db.user.findUnique({
      where: { email: identifier.toLowerCase() },
    })
    if (found) {
      user = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role,
        passwordHash: found.passwordHash,
        isApprovedPro: false,
      }
    }
  }

  // Strictly block ADMIN recovery and non-matching portal roles without leaking account existence.
  if (!user || user.role === 'ADMIN') {
    return NextResponse.json({ success: true, message: GENERIC_MESSAGE })
  }

  if (parsed.data.portal === 'patient' && user.role !== 'PATIENT') {
    return NextResponse.json({ success: true, message: GENERIC_MESSAGE })
  }

  if (parsed.data.portal === 'professional') {
    const isProRole = ['COUNSELLOR', 'THERAPIST', 'PSYCHIATRIST'].includes(user.role)
    if (!isProRole || !user.isApprovedPro) {
      return NextResponse.json({ success: true, message: GENERIC_MESSAGE })
    }
  }

  const token = createPasswordResetToken(user.id, user.passwordHash)
  const origin = request.nextUrl.origin || process.env.AUTH_URL || 'http://localhost:3000'
  const resetUrl = new URL('/reset-password', origin)
  resetUrl.searchParams.set('token', token)
  resetUrl.searchParams.set('portal', parsed.data.portal)

  try {
    const mailResult = await sendPasswordResetEmail({
      id: user.id,
      to: user.email,
      name: user.name,
      resetUrl: resetUrl.toString(),
    })

    return NextResponse.json({
      success: true,
      delivery: mailResult.delivery,
      message:
        mailResult.delivery === 'preview'
          ? 'SMTP is not configured; a reset link preview was saved locally in .mail-previews.'
          : GENERIC_MESSAGE,
    })
  } catch (error) {
    if (error instanceof MailDeliveryError) {
      console.error('[auth/forgot-password] Mail delivery failed:', error.message)
      return NextResponse.json(
        { error: 'Unable to send the reset email right now. Please try again shortly.' },
        { status: 503 }
      )
    }
    throw error
  }
}
