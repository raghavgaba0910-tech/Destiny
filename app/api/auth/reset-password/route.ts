import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import {
  parsePasswordResetToken,
  verifyPasswordResetSignature,
} from '@/lib/password-reset'

const schema = z.object({
  token: z.string().trim().min(10, 'Reset token is missing or invalid'),
  newPassword: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(72, 'Password cannot exceed 72 characters')
    .regex(/[A-Z]/, 'Add at least one uppercase letter')
    .regex(/[0-9]/, 'Add at least one number'),
})

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const rateLimit = checkRateLimit(`reset-pwd:${ip}`, {
    windowMs: 10 * 60_000,
    maxRequests: 5,
  })
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many reset attempts. Please try again later.' },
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

  const tokenData = parsePasswordResetToken(parsed.data.token)
  if (!tokenData) {
    return NextResponse.json(
      { error: 'This reset link is invalid or has expired. Please request a new one.' },
      { status: 400 }
    )
  }

  const user = await db.user.findUnique({ where: { id: tokenData.userId } })
  if (!user || user.role === 'ADMIN') {
    return NextResponse.json(
      { error: 'This reset link is invalid or has expired. Please request a new one.' },
      { status: 400 }
    )
  }

  const valid = verifyPasswordResetSignature(
    user.id,
    tokenData.expiresAt,
    tokenData.signature,
    user.passwordHash
  )
  if (!valid) {
    return NextResponse.json(
      { error: 'This reset link has already been used or expired. Please request a new one.' },
      { status: 400 }
    )
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(parsed.data.newPassword, 12),
      mustChangePassword: false,
    },
  })

  return NextResponse.json({
    success: true,
    role: user.role,
  })
}

