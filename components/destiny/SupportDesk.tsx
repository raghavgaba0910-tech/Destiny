'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Activity = { id: string; label: string; type: 'APPOINTMENT' | 'ORDER' | 'ASSESSMENT' }
type Ticket = {
  id: string
  category: string
  subject: string
  message: string
  status: string
  adminResponse: string | null
  createdAt: string
}
type CategoryOption = {
  value: string
  label: string
  description: string
  activityTypes: Activity['type'][]
}

const categories: Record<'patient' | 'professional', CategoryOption[]> = {
  patient: [
    {
      value: 'APPOINTMENT_SCHEDULING',
      label: 'Appointment scheduling',
      description: 'Booking, changing, or finding an appointment.',
      activityTypes: ['APPOINTMENT'],
    },
    {
      value: 'LIVE_SESSION',
      label: 'Live session / troubleshoot',
      description: 'Report trouble joining or using your session.',
      activityTypes: ['APPOINTMENT'],
    },
    {
      value: 'BILLING_REFUND_RECEIPT',
      label: 'Billing / refund / receipt',
      description: 'Ask about a session, pharmacy order, or receipt.',
      activityTypes: ['APPOINTMENT', 'ORDER'],
    },
    {
      value: 'PRIVACY_DATA_ACCOUNT',
      label: 'Privacy / data / account',
      description: 'Ask about account access, your data, or an assessment report.',
      activityTypes: ['ASSESSMENT'],
    },
    {
      value: 'CONTACT_US',
      label: 'Contact us',
      description: 'Ask the Destiny team a general question.',
      activityTypes: [],
    },
    {
      value: 'OTHER',
      label: 'Other',
      description: 'Something not listed above.',
      activityTypes: ['APPOINTMENT', 'ORDER', 'ASSESSMENT'],
    },
  ],
  professional: [
    {
      value: 'CLIENT_EHR_PLATFORM',
      label: 'Client EHR / platform',
      description: 'Report a problem with client records or Destiny tools.',
      activityTypes: ['APPOINTMENT'],
    },
    {
      value: 'PAYOUTS_CLAIMS_DUES',
      label: 'Payouts / claims / dues',
      description: 'Ask about session fees or payment status.',
      activityTypes: ['APPOINTMENT'],
    },
    {
      value: 'SESSION_INCONVENIENCE',
      label: 'Session inconvenience',
      description: 'Report a scheduling or session issue.',
      activityTypes: ['APPOINTMENT'],
    },
    {
      value: 'CLIENT_MANAGEMENT',
      label: 'Client management',
      description: 'Ask about a client or one of your sessions.',
      activityTypes: ['APPOINTMENT'],
    },
    {
      value: 'CONTACT_US',
      label: 'Contact us',
      description: 'Ask the Destiny team a general question.',
      activityTypes: [],
    },
    {
      value: 'OTHER',
      label: 'Other',
      description: 'Something not listed above.',
      activityTypes: ['APPOINTMENT'],
    },
  ],
}

const allCategories = [...categories.patient, ...categories.professional]
const labels: Record<string, string> = Object.fromEntries(
  allCategories.map(({ value, label }) => [value, label])
)

export function SupportDesk({
  professional,
  activities,
  tickets,
  supportEmail,
  supportPhone,
  completedSessionCount = 0,
}: {
  professional: boolean
  activities: Activity[]
  tickets: Ticket[]
  supportEmail: string | null
  supportPhone: string | null
  completedSessionCount?: number
}) {
  const router = useRouter()
  const options = categories[professional ? 'professional' : 'patient']
  const [category, setCategory] = useState(options[0].value)
  const [activity, setActivity] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const selectedCategory = options.find((option) => option.value === category) ?? options[0]
  const relevantActivities = activities.filter((item) =>
    selectedCategory.activityTypes.includes(item.type)
  )
  const selectedActivity = relevantActivities.find(({ id, type }) => `${type}:${id}` === activity)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          subject,
          message,
          ...(selectedActivity
            ? { activityType: selectedActivity.type, activityId: selectedActivity.id }
            : {}),
        }),
      })
      const body = await response.json()
      if (!response.ok) {
        setError(body.error || 'Could not submit your request.')
        return
      }
      setNotice('Your issue will be resolved as soon as possible. You can follow its status below.')
      setSubject('')
      setMessage('')
      setActivity('')
      router.refresh()
    } catch {
      setError('Your request could not be submitted. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6 text-[#1D2621]">
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-[#2B4C3F] bg-[#1E332B] p-6 text-[#FAF8F4]">
          <h2 className="font-heading text-xl font-normal text-white">
            {professional ? 'Professional help desk' : 'Client help desk'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#D8E6DF]">
            Select the issue that best matches your question. You can attach a session or pharmacy
            activity so the admin team knows what you’re asking about.
          </p>
          <p className="mt-3 text-sm font-medium text-[#F7EAE4]">
            Your issue will be resolved as soon as possible.
          </p>
        </section>
        {professional && (
          <section className="rounded-2xl border border-[#E5DFD5] bg-white p-6 shadow-2xs">
            <h2 className="font-heading text-lg font-normal text-[#1D2621]">
              Session fees and payouts
            </h2>
            <p className="mt-2 text-sm text-[#4C5851]">
              {completedSessionCount} completed session(s) are recorded for your account.
            </p>
            <p className="mt-2 text-sm leading-6 text-[#6E7B73]">
              Session payments, payouts, claims, and dues are not processed or recorded. Select a
              session below to ask about its listed fee.
            </p>
          </section>
        )}
        <section className="rounded-2xl border border-[#E5DFD5] bg-white p-6 shadow-2xs">
          <h2 className="font-heading text-lg font-normal text-[#1D2621]">
            {professional ? 'Contact Destiny' : 'Refund and contact information'}
          </h2>
          {!professional && (
            <p className="mt-2 text-sm leading-6 text-[#4C5851]">
              Session fees are not refundable. Session and pharmacy payments are not collected.
            </p>
          )}
          <div className="mt-3 space-y-1 text-sm text-[#4C5851]">
            {supportEmail ? (
              <p>
                Email:{' '}
                <a className="font-semibold text-[#2B4C3F] underline" href={`mailto:${supportEmail}`}>
                  {supportEmail}
                </a>
              </p>
            ) : (
              <p>Email contact is not configured; send a request using this form.</p>
            )}
            {supportPhone && (
              <p>
                Phone:{' '}
                <a className="font-semibold text-[#2B4C3F] underline" href={`tel:${supportPhone}`}>
                  {supportPhone}
                </a>
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-[#E5DFD5] bg-white p-5 shadow-2xs sm:p-6">
          <h2 className="font-heading text-xl font-normal text-[#1D2621]">
            File a support request
          </h2>
          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            <fieldset>
              <legend className="text-sm font-medium text-[#1D2621]">
                What do you need help with?
              </legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {options.map((option) => (
                  <label
                    key={option.value}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      category === option.value
                        ? 'border-[#2B4C3F] bg-[#E4EDE8]/65 text-[#1D2621] ring-1 ring-[#2B4C3F]'
                        : 'border-[#E5DFD5] bg-[#FAF8F4] text-[#1D2621] hover:border-[#2B4C3F]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="support-category"
                      value={option.value}
                      checked={category === option.value}
                      onChange={() => {
                        setCategory(option.value)
                        setActivity('')
                      }}
                      className="sr-only"
                    />
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="mt-1 block text-xs leading-5 text-[#4C5851]">
                      {option.description}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {selectedCategory.value === 'BILLING_REFUND_RECEIPT' && (
              <p className="rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] p-3 text-xs leading-5 text-[#7D3B26]">
                Session fees are non-refundable. No payments are collected and pharmacy orders are
                not fulfilled.
              </p>
            )}
            {relevantActivities.length > 0 && (
              <label className="block text-sm font-medium text-[#1D2621]">
                Which{' '}
                {professional
                  ? 'session'
                  : selectedCategory.value === 'BILLING_REFUND_RECEIPT'
                  ? 'session or pharmacy order'
                  : 'activity or report'}{' '}
                is this about?
                <select
                  value={activity}
                  onChange={(event) => setActivity(event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/15"
                >
                  <option value="">Not about a specific activity</option>
                  {relevantActivities.map((item) => (
                    <option key={`${item.type}:${item.id}`} value={`${item.type}:${item.id}`}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm font-medium text-[#1D2621]">
              Subject
              <input
                required
                minLength={3}
                maxLength={120}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/15"
              />
            </label>
            <label className="block text-sm font-medium text-[#1D2621]">
              Message
              <textarea
                required
                minLength={10}
                maxLength={3000}
                rows={5}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Tell us what happened and what you need help with."
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] p-3 text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C3F]/15"
              />
            </label>
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-[#C6D8CE] bg-[#E4EDE8] p-3 text-sm text-[#2B4C3F]"
              >
                {notice}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] p-3 text-sm text-[#7D3B26]"
              >
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="w-full rounded-full bg-[#2B4C3F] px-5 py-3 font-medium text-[#FAF8F4] transition hover:bg-[#203A30] disabled:opacity-50"
            >
              {busy ? 'Sending…' : 'Send to admin panel'}
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-[#E5DFD5] bg-white p-5 shadow-2xs sm:p-6">
          <h2 className="font-heading text-xl font-normal text-[#1D2621]">Your requests</h2>
          <p className="mt-1 text-sm text-[#4C5851]">
            Check ticket status and read admin replies here.
          </p>
          <div className="mt-4 space-y-3">
            {tickets.map((ticket) => (
              <article
                key={ticket.id}
                className="rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-[#2B4C3F]">
                    {labels[ticket.category] ?? ticket.category.replaceAll('_', ' ')}
                  </span>
                  <span className="rounded-full border border-[#E5DFD5] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#4C5851]">
                    {ticket.status.replaceAll('_', ' ')}
                  </span>
                </div>
                <h3 className="mt-2 font-semibold text-[#1D2621]">{ticket.subject}</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-[#4C5851]">
                  {ticket.message}
                </p>
                <p className="mt-2 text-xs text-[#6E7B73]">
                  {new Date(ticket.createdAt).toLocaleString('en-IN')}
                </p>
                {ticket.adminResponse && (
                  <div className="mt-3 rounded-xl border border-[#C6D8CE] bg-[#E4EDE8]/70 p-3">
                    <p className="text-xs font-semibold text-[#2B4C3F]">
                      Destiny support response
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[#1D2621]">
                      {ticket.adminResponse}
                    </p>
                  </div>
                )}
              </article>
            ))}
            {!tickets.length && (
              <p className="rounded-xl border border-dashed border-[#E5DFD5] p-5 text-center text-sm text-[#6E7B73]">
                No requests filed yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
