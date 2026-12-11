import crypto from 'node:crypto'

const RESET_TTL_MS = 30 * 60 * 1000 // 30 minutes

function getSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET is not configured for password reset tokens.')
  }
  return secret
}

function signPayload(userId: string, expiresAt: number, passwordHash: string): string {
  return crypto
    .createHmac('sha256', getSecret())
    .update(`${userId}:${expiresAt}:${passwordHash}`)
    .digest('base64url')
}

export function createPasswordResetToken(userId: string, passwordHash: string): string {
  const expiresAt = Date.now() + RESET_TTL_MS
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: expiresAt })).toString('base64url')
  const signature = signPayload(userId, expiresAt, passwordHash)
  return `${payload}.${signature}`
}

export function parsePasswordResetToken(
  token: string
): { userId: string; expiresAt: number; signature: string } | null {
  const parts = token.trim().split('.')
  if (parts.length !== 2) return null
  const [payloadB64, signature] = parts
  if (!payloadB64 || !signature) return null

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      uid?: unknown
      exp?: unknown
    }
    if (typeof parsed.uid !== 'string' || !parsed.uid) return null
    if (typeof parsed.exp !== 'number' || !Number.isFinite(parsed.exp)) return null
    if (parsed.exp <= Date.now()) return null
    return { userId: parsed.uid, expiresAt: parsed.exp, signature }
  } catch {
    return null
  }
}

export function verifyPasswordResetSignature(
  userId: string,
  expiresAt: number,
  signature: string,
  passwordHash: string
): boolean {
  if (expiresAt <= Date.now()) return false
  const expected = signPayload(userId, expiresAt, passwordHash)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

