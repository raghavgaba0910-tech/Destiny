import Image from 'next/image'
import Link from 'next/link'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { getCachedFeaturedProfessionals } from '@/lib/cached-queries'
import { redirect } from 'next/navigation'
import { format } from 'date-fns'
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  Heart,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  ShoppingBag,
  Star,
  Video,
} from 'lucide-react'

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const timeFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
})

const monthShortFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  month: 'short',
})

const dayNumFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
})

const assessmentTitle: Record<string, string> = {
  DEPRESSION: 'Low Mood & Energy',
  ANXIETY: 'Anxiety & Worry',
  SUBSTANCE: 'Substance & Habits',
  STRESS: 'Stress & Burnout',
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  if (session.user.role !== 'PATIENT') {
    redirect(session.user.role === 'ADMIN' ? '/admin' : '/pro')
  }

  const [
    appointmentsResult,
    latestAssessmentResult,
    checkinsResult,
    completedCountResult,
    professionalsResult,
  ] = await Promise.allSettled([
    db.appointment.findMany({
      where: {
        patientId: session.user.id,
        status: 'UPCOMING',
        slot: { startTime: { gte: new Date() } },
      },
      select: {
        id: true,
        slot: { select: { startTime: true } },
        professional: { select: { user: { select: { name: true } } } },
      },
      orderBy: { slot: { startTime: 'asc' } },
      take: 2,
    }),
    db.assessment.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      select: { id: true, type: true, severity: true, score: true, createdAt: true },
    }),
    db.checkIn.findMany({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' },
      take: 7,
    }),
    db.appointment.count({
      where: { patientId: session.user.id, status: 'COMPLETED' },
    }),
    getCachedFeaturedProfessionals(),
  ])

  const userQueryResults = [
    appointmentsResult,
    latestAssessmentResult,
    checkinsResult,
    completedCountResult,
  ]
  if (userQueryResults.every((result) => result.status === 'rejected')) {
    console.error(
      '[Dashboard] All user queries failed:',
      appointmentsResult.status === 'rejected' ? appointmentsResult.reason : 'Unknown error'
    )
    throw new Error('Unable to connect to the database for your dashboard.')
  }

  for (const [label, result] of [
    ['appointments', appointmentsResult],
    ['latestAssessment', latestAssessmentResult],
    ['checkins', checkinsResult],
    ['completedCount', completedCountResult],
    ['professionals', professionalsResult],
  ] as const) {
    if (result.status === 'rejected') {
      console.error(`[Dashboard] Partial query failed (${label}):`, result.reason)
    }
  }

  const appointments = appointmentsResult.status === 'fulfilled' ? appointmentsResult.value : []
  const latestAssessment =
    latestAssessmentResult.status === 'fulfilled' ? latestAssessmentResult.value : null
  const checkins = checkinsResult.status === 'fulfilled' ? checkinsResult.value : []
  const completedCount =
    completedCountResult.status === 'fulfilled' ? completedCountResult.value : 0
  const professionals =
    professionalsResult.status === 'fulfilled' ? professionalsResult.value : []

  const displayName = session.user.name?.trim().split(/\s+/)[0] || 'there'
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(new Date())
  )
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const checkinByDate = new Map(
    checkins.map((checkin) => [format(checkin.date, 'yyyy-MM-dd'), checkin])
  )
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const key = format(date, 'yyyy-MM-dd')
    const item = checkinByDate.get(key)
    const completeHabits = item
      ? [item.medication, item.exercise, item.meditation, item.supplements].filter(Boolean).length
      : 0
    return {
      label: format(date, 'EEEEE'),
      shortDay: format(date, 'EEE'),
      dateNum: format(date, 'd'),
      value: completeHabits,
      today: index === 6,
    }
  })

  const wellnessDays = checkins.filter(
    (item) => item.medication || item.exercise || item.meditation || item.supplements
  ).length

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        {/* Welcome Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#6E7B73]">
              <CalendarDays className="h-3.5 w-3.5 text-[#2B4C3F]" />
              <span>{dateFormat.format(new Date())}</span>
            </div>
            <h1 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#1D2621] sm:text-4xl">
              {greeting}, {displayName}
              <span className="text-[#C46D4E]">.</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#4C5851]">
              You are here, and that is a meaningful step forward today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/assessment"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2B4C3F] px-6 text-xs font-medium text-[#FAF8F4] shadow-2xs transition hover:bg-[#203A30]"
            >
              <Leaf className="h-4 w-4 text-[#E4EDE8]" />
              Take an Assessment
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Sanctuary Encouragement Banner */}
        <section className="relative mt-8 overflow-hidden rounded-[2rem] border border-[#E5DFD5] bg-[#1E332B] px-7 py-8 text-[#FAF8F4] shadow-lg sm:px-10 sm:py-10">
          <Image
            src="/images/daily-wellbeing.jpg"
            alt="Calm morning tabletop with eucalyptus leaves and warm tea"
            fill
            className="object-cover opacity-20"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#E4EDE8]">
                <Heart className="h-3.5 w-3.5 text-[#F7EAE4]" /> A gentle pace is still progress
              </span>
              <h2 className="mt-4 font-heading text-2xl font-normal leading-snug text-[#FAF8F4] sm:text-3xl">
                Notice how you feel, with no pressure to have it all figured out.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D8E6DF] sm:text-base">
                Whether you want to reflect in private, speak to a supportive therapist, or just
                take a deep breath today, Destiny is here for you.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/assessment"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#FAF8F4] px-5 text-xs font-semibold text-[#1D2621] shadow-xs transition hover:bg-[#F2EFE9]"
                >
                  Start a Reflection <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/therapists"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-medium text-[#FAF8F4] transition hover:bg-white/20"
                >
                  Browse Therapists
                </Link>
              </div>
            </div>

            {/* Weekly Habits Micro Bar */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs font-medium text-[#E4EDE8]">
                <span>Recent Daily Care</span>
                <span className="font-semibold text-[#FAF8F4]">
                  {wellnessDays} of 7 days logged
                </span>
              </div>

              <div className="mt-5 grid grid-cols-7 gap-2">
                {week.map((day) => (
                  <div key={day.shortDay} className="flex flex-col items-center gap-2">
                    <div
                      className={`flex h-10 w-full items-center justify-center rounded-xl text-xs font-semibold transition ${
                        day.value > 0
                          ? 'border border-[#C6D8CE] bg-[#2B4C3F] text-[#FAF8F4] shadow-2xs'
                          : day.today
                          ? 'border border-dashed border-[#F7EAE4] text-[#FAF8F4]'
                          : 'bg-white/10 text-white/55'
                      }`}
                    >
                      {day.value > 0 ? (
                        <Check className="h-4 w-4 stroke-[2.5] text-[#FAF8F4]" />
                      ) : (
                        <span>{day.dateNum}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-[#D8E6DF]/80">{day.label}</span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#D8E6DF]/90">
                {completedCount > 0
                  ? 'Daily check-ins are active. Log your mindful moments anytime.'
                  : 'Daily care routines unlock after your first completed session. No streak to lose.'}
              </p>
            </div>
          </div>
        </section>

        {/* 4 Quick Action Shortcuts */}
        <section
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          aria-label="Quick shortcuts"
        >
          {[
            {
              title: 'Assessments',
              subtitle: 'Mood, anxiety & stress assessments',
              href: '/assessment',
              icon: Brain,
              tint: 'bg-[#E4EDE8] text-[#2B4C3F]',
            },
            {
              title: 'Find Support',
              subtitle: 'Therapists & psychiatrists',
              href: '/therapists',
              icon: HeartHandshake,
              tint: 'bg-[#F7EAE4] text-[#C46D4E]',
            },
            {
              title: 'My Sessions',
              subtitle: 'Review & join appointments',
              href: '/appointments',
              icon: Video,
              tint: 'bg-[#E4EDE8] text-[#2B4C3F]',
            },
            {
              title: 'E-Pharmacy',
              subtitle: 'Prescriptions & wellness catalogue',
              href: '/pharmacy',
              icon: ShoppingBag,
              tint: 'bg-[#F2EFE9] text-[#4C5851]',
            },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group flex items-center justify-between rounded-2xl border border-[#E5DFD5] bg-white p-5 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-[#2B4C3F]/50 hover:shadow-md"
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${item.tint}`}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#1D2621]">{item.title}</h3>
                  <p className="text-xs text-[#4C5851]">{item.subtitle}</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#6E7B73] transition group-hover:text-[#2B4C3F]" />
            </Link>
          ))}
        </section>

        {/* Main Content Grid: Upcoming Sessions & Reflection Status */}
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Left Column: Upcoming Sessions */}
          <section className="rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-7">
            <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                  Your Appointments
                </span>
                <h2 className="mt-1 font-heading text-xl font-normal text-[#1D2621]">
                  Upcoming Sessions
                </h2>
              </div>
              <Link
                href="/appointments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B4C3F] hover:underline"
              >
                All Sessions <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {appointments.length > 0 ? (
              <div className="mt-5 space-y-4">
                {appointments.map((app) => (
                  <article
                    key={app.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#E5DFD5] bg-white text-center">
                        <span className="text-[10px] font-semibold uppercase text-[#2B4C3F]">
                          {monthShortFormat.format(app.slot.startTime)}
                        </span>
                        <span className="text-base font-semibold text-[#1D2621]">
                          {dayNumFormat.format(app.slot.startTime)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1D2621]">
                          {app.professional.user.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#4C5851]">
                          <Clock3 className="h-3.5 w-3.5" />
                          {dateFormat.format(app.slot.startTime)} ·{' '}
                          {timeFormat.format(app.slot.startTime)} IST
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/appointments"
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 text-xs font-medium text-[#1D2621] transition hover:border-[#2B4C3F] hover:text-[#2B4C3F]"
                    >
                      View Details <ArrowRight className="h-3 w-3" />
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-dashed border-[#E5DFD5] bg-[#FAF8F4] p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#6E7B73] ring-1 ring-[#E5DFD5]">
                    <CalendarDays className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1D2621]">No upcoming sessions</h3>
                    <p className="mt-0.5 text-xs text-[#4C5851]">
                      When you’re ready, explore licensed providers whose approach fits your needs.
                    </p>
                  </div>
                </div>
                <Link
                  href="/therapists"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2B4C3F] px-5 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
                >
                  Find a Provider <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </section>

          {/* Right Column: Latest Self-Reflection & Care Habit */}
          <div className="space-y-6">
            {/* Latest Assessment */}
            <section className="rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-7">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                    Clinical Assessment
                  </span>
                  <h2 className="mt-1 font-heading text-lg font-normal text-[#1D2621]">
                    Latest Assessment
                  </h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
                  <Brain className="h-4 w-4" />
                </span>
              </div>

              {latestAssessment ? (
                <div className="mt-4 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1D2621]">
                      {assessmentTitle[latestAssessment.type] ?? latestAssessment.type}
                    </p>
                    <span className="rounded-full border border-[#C6D8CE] bg-[#E4EDE8] px-2.5 py-1 text-xs font-medium text-[#2B4C3F]">
                      {latestAssessment.severity}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#4C5851]">
                    Completed {format(latestAssessment.createdAt, 'd MMM yyyy')} · Score{' '}
                    {latestAssessment.score}
                  </p>
                  <Link
                    href={`/assessment/result/${latestAssessment.id}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B4C3F] hover:underline"
                  >
                    View Care Report <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-4">
                  <p className="text-xs font-semibold text-[#1D2621]">
                    A few questions can bring sudden clarity.
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4C5851]">
                    Take a 3-minute assessment anytime to understand your emotional patterns.
                  </p>
                  <Link
                    href="/assessment"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B4C3F] hover:underline"
                  >
                    Start an Assessment <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </section>

            {/* Daily Wellbeing Action */}
            <section className="rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-7">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                    Gentle Care
                  </span>
                  <h2 className="mt-1 font-heading text-lg font-normal text-[#1D2621]">
                    Daily Wellbeing
                  </h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7EAE4] text-[#C46D4E]">
                  <Heart className="h-4 w-4" />
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#4C5851]">
                Small mindful moments add up. Log simple daily routines like movement, rest, and
                medication without streak pressure.
              </p>

              {completedCount > 0 ? (
                <Link
                  href="/checkin"
                  className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#2B4C3F] text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
                >
                  Open Daily Check-in <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <p className="mt-4 rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] p-3 text-[11px] leading-relaxed text-[#4C5851]">
                  Daily habits unlock following your first completed session.
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Featured Providers Section */}
        <section className="mt-8 rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                Verified Support
              </span>
              <h2 className="mt-1 font-heading text-xl font-normal text-[#1D2621]">
                People Who Can Support You
              </h2>
              <p className="mt-1 text-xs text-[#4C5851]">
                Browse sample profiles to find someone whose background and approach feel right.
              </p>
            </div>
            <Link
              href="/therapists"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B4C3F] hover:underline"
            >
              Explore Full Directory <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {professionals.map((person) => {
              const initials = person.user.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')
              return (
                <Link
                  key={person.id}
                  href={`/professionals/${person.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-5 transition hover:-translate-y-0.5 hover:border-[#2B4C3F] hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2B4C3F] text-sm font-semibold text-[#FAF8F4]">
                        {initials}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-[#1D2621] group-hover:text-[#2B4C3F]">
                          {person.user.name}
                        </h3>
                        <p className="mt-0.5 text-xs capitalize text-[#4C5851]">
                          {person.type.toLowerCase()}
                        </p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-2.5 py-1 text-xs font-medium text-[#1D2621]">
                      <Star className="h-3 w-3 fill-[#C46D4E] text-[#C46D4E]" />
                      {person.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E5DFD5] pt-3 text-xs">
                    <span className="font-semibold text-[#1D2621]">
                      ₹{new Intl.NumberFormat('en-IN').format(person.pricePerSession)} / session
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#2B4C3F]">
                      Book Slot <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          {!professionals.length && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-5 text-xs text-[#4C5851]">
              <Compass className="h-5 w-5 text-[#2B4C3F]" />
              The professional directory is updating. Check back shortly.
            </div>
          )}
        </section>

        {/* Emergency Reassurance Footer */}
        <footer className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#DFC0B4] bg-[#FBF2EE] p-5 text-[#7D3B26] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#7D3B26]">Immediate Help in India</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#7D3B26]/90">
              If you or someone you know is in immediate crisis, call{' '}
              <a href="tel:112" className="font-bold text-[#7D3B26] underline">
                112
              </a>{' '}
              or Tele-MANAS at{' '}
              <a href="tel:14416" className="font-bold text-[#7D3B26] underline">
                14416
              </a>
              . Destiny does not replace clinical emergency care.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DFC0B4] bg-white/60 px-3.5 py-1.5 text-xs font-medium text-[#7D3B26]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7D3B26]" /> 24/7 National Helplines
          </span>
        </footer>
      </div>
    </div>
  )
}
