import { beforeEach, describe, expect, it } from 'vitest'
import {
  createPasswordResetToken,
  parsePasswordResetToken,
  verifyPasswordResetSignature,
} from '@/lib/password-reset'

describe('password reset tokens', () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = 'test-auth-secret-at-least-32-characters-long'
  })

  it('verifies a freshly minted token against the current password hash', () => {
    const hash = '$2a$12$examplehashvalue1234567890'
    const token = createPasswordResetToken('user_123', hash)
    const parsed = parsePasswordResetToken(token)
    expect(parsed).not.toBeNull()
    expect(parsed?.userId).toBe('user_123')
    expect(
      verifyPasswordResetSignature(parsed!.userId, parsed!.expiresAt, parsed!.signature, hash)
    ).toBe(true)
  })

  it('invalidates the token once the user password hash changes', () => {
    const oldHash = '$2a$12$oldhashvalue1234567890'
    const newHash = '$2a$12$newhashvalue1234567890'
    const token = createPasswordResetToken('user_123', oldHash)
    const parsed = parsePasswordResetToken(token)!
    expect(
      verifyPasswordResetSignature(parsed.userId, parsed.expiresAt, parsed.signature, newHash)
    ).toBe(false)
  })

  it('rejects malformed or tampered tokens', () => {
    expect(parsePasswordResetToken('not-a-valid-token')).toBeNull()
    const hash = '$2a$12$examplehashvalue1234567890'
    const token = createPasswordResetToken('user_123', hash)
    const [payload, sig] = token.split('.')
    const tamperedSig = `${sig.slice(0, -1)}${sig.endsWith('a') ? 'b' : 'a'}`
    const parsed = parsePasswordResetToken(`${payload}.${tamperedSig}`)!
    expect(
      verifyPasswordResetSignature(parsed.userId, parsed.expiresAt, parsed.signature, hash)
    ).toBe(false)
  })
})

