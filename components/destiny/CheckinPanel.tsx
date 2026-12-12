'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'

type Habit = 'medication' | 'exercise' | 'meditation' | 'supplements'
type Checkin = Record<Habit, boolean> & { date: string }
const habits: { key: Habit; title: string; description: string }[] = [
  { key: 'medication', title: 'Medication', description: 'I followed my care plan today' },
  {
    key: 'exercise',
    title: 'Movement',
    description: 'I moved my body in a way that felt okay',
  },
  { key: 'meditation', title: 'Mindful moment', description: 'I paused for a mindful moment' },
  {
    key: 'supplements',
    title: 'Rest & nourishment',
    description: 'I made space for rest or nourishment',
  },
]

export function CheckinPanel({
  initialData,
}: {
  initialData?: { unlocked: boolean; checkins: Checkin[] }
}) {
  const initialToday = initialData?.checkins.find(
    (item) => new Date(item.date).toDateString() === new Date().toDateString()
  )
  const [unlocked, setUnlocked] = useState(initialData?.unlocked ?? false)
  const [checkins, setCheckins] = useState<Checkin[]>(initialData?.checkins ?? [])
  const [today, setToday] = useState<Record<Habit, boolean>>({
    medication: initialToday?.medication ?? false,
    exercise: initialToday?.exercise ?? false,
    meditation: initialToday?.meditation ?? false,
    supplements: initialToday?.supplements ?? false,
  })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(!initialData)

  useEffect(() => {
    if (initialData) return
    fetch('/api/checkin')
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load your check-ins.')
        const data = await response.json()
        setUnlocked(data.unlocked)
        setCheckins(data.checkins)
        const current = data.checkins.find(
          (item: Checkin) => new Date(item.date).toDateString() === new Date().toDateString()
        )
        if (current)
          setToday({
            medication: current.medication,
            exercise: current.exercise,
            meditation: current.meditation,
            supplements: current.supplements,
          })
      })
      .catch((error: Error) => setMessage(error.message))
      .finally(() => setLoading(false))
  }, [initialData])

  async function save() {
    setMessage('')
    const response = await fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(today),
    })
    const data = await response.json()
    if (!response.ok) {
      setMessage(data.error || 'Could not save this check-in.')
      return
    }
    setCheckins((current) =>
      [
        data,
        ...current.filter(
          (item) => new Date(item.date).toDateString() !== new Date(data.date).toDateString()
        ),
      ].slice(0, 7)
    )
    setMessage('Your check-in is saved for today.')
  }

  const chart = [...checkins].reverse()
  if (loading)
    return <div className="mx-auto max-w-4xl px-5 py-12 text-[#6E7B73]">Loading your check-ins…</div>
  if (!unlocked)
    return (
      <div className="mx-auto max-w-4xl px-5 py-10 text-[#1D2621]">
        <header className="border-b border-[#E5DFD5] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
            Daily care
          </p>
          <h1 className="mt-2 font-heading text-3xl font-normal text-[#1D2621]">
            A little care, each day
          </h1>
        </header>
        <div className="mt-7 grid items-center overflow-hidden rounded-3xl border border-[#E5DFD5] bg-white md:grid-cols-2">
          <div className="h-64 w-full md:h-full">
            <Image
              src="/images/daily-wellbeing.jpg"
              alt="Morning herbal tea and eucalyptus"
              width={700}
              height={550}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-7 sm:p-9">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F2EFE9] text-[#2B4C3F]">
              <Lock className="h-4 w-4" />
            </span>
            <h2 className="mt-4 font-heading text-2xl font-normal text-[#1D2621]">
              Check-ins unlock after your first session
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">
              When you complete a session, you can use this space to gently notice routines that
              support you—with zero streaks to break.
            </p>
            <Link
              href="/therapists"
              className="mt-6 inline-flex h-10 items-center rounded-full bg-[#2B4C3F] px-5 text-xs font-medium text-[#FAF8F4] hover:bg-[#203A30]"
            >
              Browse support providers →
            </Link>
          </div>
        </div>
      </div>
    )

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 text-[#1D2621]">
      <header className="border-b border-[#E5DFD5] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
          Daily care
        </p>
        <h1 className="mt-2 font-heading text-3xl font-normal text-[#1D2621]">
          How are you caring for yourself?
        </h1>
        <p className="mt-1.5 text-sm text-[#4C5851]">
          No streaks to break. Just a small moment to notice.
        </p>
      </header>

      <section className="mt-7 rounded-3xl border border-[#E5DFD5] bg-white p-6">
        <p className="text-sm font-semibold text-[#1D2621]">
          {new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
        <div className="mt-4 divide-y divide-[#E5DFD5] rounded-2xl border border-[#E5DFD5]">
          {habits.map(({ key, title, description }) => (
            <label
              key={key}
              className={`flex cursor-pointer items-center gap-3.5 px-4 py-3.5 transition ${
                today[key] ? 'bg-[#E4EDE8]/45' : 'bg-white hover:bg-[#FAF8F4]'
              }`}
            >
              <input
                type="checkbox"
                checked={today[key]}
                onChange={(event) =>
                  setToday((current) => ({ ...current, [key]: event.target.checked }))
                }
                className="h-5 w-5 accent-[#2B4C3F]"
              />
              <span>
                <span className="block text-sm font-semibold text-[#1D2621]">{title}</span>
                <span className="mt-0.5 block text-xs text-[#4C5851]">{description}</span>
              </span>
            </label>
          ))}
        </div>
        <button
          onClick={() => void save()}
          className="mt-5 rounded-full bg-[#2B4C3F] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
        >
          Save today’s check-in
        </button>
        {message && (
          <p role="status" className="mt-3 text-sm font-medium text-[#2B4C3F]">
            {message}
          </p>
        )}
      </section>

      <section className="mt-7 rounded-3xl border border-[#E5DFD5] bg-white p-6">
        <h2 className="font-heading text-lg font-normal text-[#1D2621]">Your last 7 days</h2>
        <div className="mt-5 flex h-40 items-end gap-3">
          {chart.map((entry) => {
            const done = habits.filter(({ key }) => entry[key]).length
            return (
              <div
                key={entry.date}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div
                  title={`${done} of 4 check-ins`}
                  className="w-full max-w-12 rounded-t-xl bg-[#2B4C3F]"
                  style={{ height: `${Math.max(8, done * 25)}%` }}
                />
                <span className="text-[10px] text-[#6E7B73]">
                  {new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short' })}
                </span>
              </div>
            )
          })}
          {chart.length === 0 && (
            <p className="text-sm text-[#6E7B73]">Your check-in history will appear here.</p>
          )}
        </div>
      </section>
    </main>
  )
}
