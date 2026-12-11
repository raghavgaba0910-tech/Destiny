import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import nodemailer from 'nodemailer'

type MailMessage = {
  id: string
  to: string
  subject: string
  html: string
  text?: string
}

type MailResult = {
  delivery: 'sent' | 'preview'
  message: string
}

export class MailDeliveryError extends Error {
  readonly cause: unknown

  constructor(message: string, readonly previewSaved: boolean, cause: unknown) {
    super(message)
    this.name = 'MailDeliveryError'
    this.cause = cause
  }
}

async function saveMailPreview(mail: MailMessage): Promise<string> {
  const safeId = mail.id.replace(/[^a-zA-Z0-9_-]/g, '_')
  const preferredDir = process.env.MAIL_PREVIEW_DIR || '.mail-previews'
  try {
    const filename = path.join(preferredDir, `${safeId}.html`)
    await fs.mkdir(preferredDir, { recursive: true })
    await fs.writeFile(filename, mail.html, 'utf-8')
    return filename
  } catch {
    // Serverless runtimes (e.g. Netlify Functions) have a read-only bundle directory; fall back to /tmp.
    const fallbackDir = path.join(os.tmpdir(), 'destiny-mail-previews')
    const filename = path.join(fallbackDir, `${safeId}.html`)
    await fs.mkdir(fallbackDir, { recursive: true })
    await fs.writeFile(filename, mail.html, 'utf-8')
    return filename
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)
}

function getMailTransport() {
  const host = process.env.SMTP_HOST?.trim()
  const from = process.env.MAIL_FROM?.trim()
  const portText = process.env.SMTP_PORT?.trim()
  const username = process.env.SMTP_USER?.trim()
  const password = process.env.SMTP_PASSWORD?.trim()
  const hasAnySmtpConfig = Boolean(host || from || portText || username || password)

  if (!host && !hasAnySmtpConfig) return null
  if (!host || !from) throw new Error('SMTP_HOST and MAIL_FROM are required to send email.')
  if (Boolean(username) !== Boolean(password)) throw new Error('SMTP_USER and SMTP_PASSWORD must be configured together.')

  const port = portText ? Number(portText) : 587
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('SMTP_PORT must be a valid TCP port.')

  const isGmail = host.toLowerCase().includes('gmail')
  const formattedFrom = from.includes('<') ? from : `Destiny Support <${from}>`

  return {
    from: formattedFrom,
    transporter: nodemailer.createTransport({
      ...(isGmail ? { service: 'gmail' } : { host, port }),
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      ...(username && password ? { auth: { user: username, pass: password } } : {}),
      tls: {
        rejectUnauthorized: false,
      },
      connectionTimeout: 5_000,
      greetingTimeout: 5_000,
      socketTimeout: 10_000,
    }),
  }
}

export async function sendMailOrCreatePreview(mail: MailMessage): Promise<MailResult> {
  let config: ReturnType<typeof getMailTransport>
  try {
    config = getMailTransport()
  } catch (error) {
    let previewSaved = false
    try {
      await saveMailPreview(mail)
      previewSaved = true
    } catch (previewError) {
      console.error('Could not save email preview after SMTP configuration failed:', previewError)
    }
    throw new MailDeliveryError('Email configuration is invalid.', previewSaved, error)
  }
  if (!config) {
    try {
      const filename = await saveMailPreview(mail)
      console.info(`Email delivery is not configured. Preview written to ${filename}`)
      return {
        delivery: 'preview',
        message: 'Email preview saved locally. Configure SMTP settings in .env to deliver emails to inboxes.',
      }
    } catch (error) {
      throw new MailDeliveryError('Email delivery is not configured and the preview could not be saved.', false, error)
    }
  }

  try {
    await config.transporter.sendMail({
      from: config.from,
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text || mail.html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
    })
  } catch (error) {
    console.error('[Destiny Mailer] SMTP sendMail failed:', error)
    let previewSaved = false
    try {
      await saveMailPreview(mail)
      previewSaved = true
    } catch (previewError) {
      console.error('Could not save email preview after SMTP delivery failed:', previewError)
    }
    throw new MailDeliveryError('Email provider rejected or could not deliver the message.', previewSaved, error)
  }
  return { delivery: 'sent', message: 'A confirmation email was sent to your registered email address.' }
}

export async function sendSmtpTestEmail(): Promise<MailResult> {
  let config: ReturnType<typeof getMailTransport>
  try {
    config = getMailTransport()
  } catch (error) {
    throw new MailDeliveryError('Email configuration is invalid.', false, error)
  }
  if (!config) {
    return {
      delivery: 'preview',
      message: 'SMTP is not configured in this deployment. No test email was sent.',
    }
  }

  const recipient = process.env.SMTP_USER
  if (!recipient) {
    throw new MailDeliveryError('SMTP_USER must be set to receive the test email.', false, null)
  }

  try {
    await config.transporter.sendMail({
      from: config.from,
      to: recipient,
      subject: 'Destiny SMTP delivery test',
      text: 'This test confirms that Destiny can submit email through the configured SMTP server. It does not confirm inbox placement.',
    })
  } catch (error) {
    throw new MailDeliveryError('The SMTP server did not accept the test email.', false, error)
  }

  return {
    delivery: 'sent',
    message: 'The SMTP server accepted a test email for the configured SMTP_USER address. Check its inbox and spam folder.',
  }
}

export async function generateMailPreview(appointment: {
  id: string
  patientEmail: string
  patientName: string
  professionalName: string
  startTime: Date
  pricePerSession: number
}) {
  const slotTime = new Date(appointment.startTime)
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(slotTime)
  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
  }).format(slotTime)
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Appointment confirmation — Destiny</title></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #fbfaf8; color: #17182a;">
  <h1>Destiny</h1>
  <h2>Hello ${escapeHtml(appointment.patientName)}, your appointment is confirmed.</h2>
  <p><strong>Professional:</strong> ${escapeHtml(appointment.professionalName)}</p>
  <p><strong>Date:</strong> ${dateLabel}</p>
  <p><strong>Time:</strong> ${timeLabel} IST</p>
  <p><strong>Session fee:</strong> ₹${appointment.pricePerSession}</p>
  <p>View your appointments in your Destiny account.</p>
  <p style="color: #6B7280; font-size: 13px;">No payment is collected through this email. Destiny does not replace emergency care. In crisis, call Tele-MANAS at 14416 or emergency services at 112.</p>
</body>
</html>`

  return sendMailOrCreatePreview({
    id: appointment.id,
    to: appointment.patientEmail,
    subject: 'Your Destiny appointment is confirmed',
    html,
  })
}

export async function sendAssessmentConfirmation(assessment: {
  id: string
  to: string
  patientName: string
  title: string
}) {
  const resultUrl = new URL(`/assessment/result/${encodeURIComponent(assessment.id)}`, process.env.AUTH_URL || 'http://localhost:3000').toString()
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Assessment completed — Destiny</title></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #fbfaf8; color: #17182a;">
  <h1>Destiny</h1>
  <h2>Hello ${escapeHtml(assessment.patientName)}, your assessment is complete.</h2>
  <p>Your ${escapeHtml(assessment.title)} report is ready in your private Destiny account.</p>
  <p><a href="${escapeHtml(resultUrl)}">View your care report</a></p>
  <p style="color: #6B7280; font-size: 13px;">Screening is not a diagnosis and does not replace professional or emergency care. In crisis, call Tele-MANAS at 14416 or emergency services at 112.</p>
</body>
</html>`

  return sendMailOrCreatePreview({
    id: `assessment-${assessment.id}`,
    to: assessment.to,
    subject: 'Your Destiny assessment report is ready',
    html,
  })
}

export async function sendProfessionalWelcome(professional: {
  id: string
  to: string
  name: string
  professionalCode: string
  temporaryPassword: string
}) {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Your Destiny professional account</title></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:40px 20px;background:#fbfaf8;color:#17182a">
  <h1>Destiny</h1><h2>Welcome, ${escapeHtml(professional.name)}.</h2>
  <p>Your professional application is approved.</p>
  <p><strong>Destiny professional ID:</strong> ${escapeHtml(professional.professionalCode)}</p>
  <p><strong>Sign-in email:</strong> ${escapeHtml(professional.to)}</p>
  <p><strong>Temporary password:</strong> ${escapeHtml(professional.temporaryPassword)}</p>
  <p>Sign in as your professional role and change this temporary password immediately at first login.</p>
</body></html>`
  return sendMailOrCreatePreview({
    id: `professional-welcome-${professional.id}`,
    to: professional.to,
    subject: 'Your Destiny professional account is approved',
    html,
  })
}

export async function sendPasswordResetEmail(params: {
  id: string
  to: string
  name: string
  resetUrl: string
}) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Reset your password — Destiny</title></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #FAF8F4; color: #1D2621;">
  <h1 style="margin:0 0 12px;">Destiny<span style="color:#C46D4E;">.</span></h1>
  <h2 style="margin:0 0 16px;font-weight:500;">Reset your password</h2>
  <p>Hello ${escapeHtml(params.name)},</p>
  <p>We received a request to reset the password for your Destiny account. Use the button below to choose a new password. This link expires in 30 minutes.</p>
  <p style="margin: 28px 0;">
    <a href="${escapeHtml(params.resetUrl)}" style="display:inline-block;background:#2B4C3F;color:#FAF8F4;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600;">Choose a new password</a>
  </p>
  <p style="font-size:13px;color:#4C5851;">If the button doesn’t work, copy and paste this link into your browser:<br>${escapeHtml(params.resetUrl)}</p>
  <p style="color:#6E7B73;font-size:12px;margin-top:24px;">If you did not request this, you can safely ignore this email — your password will remain unchanged.</p>
</body>
</html>`

  return sendMailOrCreatePreview({
    id: `password-reset-${params.id}-${Date.now()}`,
    to: params.to,
    subject: 'Reset your Destiny password',
    html,
  })
}
