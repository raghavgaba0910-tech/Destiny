import Image from 'next/image'
import Link from 'next/link'
import { auth } from '@/auth'
import {
  ArrowRight,
  CalendarHeart,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  Heart,
  HeartHandshake,
  Leaf,
  LockKeyhole,
  MessageCircleHeart,
  Pill,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { HomeInteractiveCare } from '@/components/destiny/HomeInteractiveCare'

const faqs = [
  {
    q: 'Is Destiny online therapy or emergency care?',
    a: 'Destiny is an exploration and support platform designed to make mental wellbeing approachable. It helps you reflect on your feelings, understand your options, and schedule sessions with professionals. Destiny is not a replacement for emergency clinical care. In an emergency in India, call 112 or Tele-MANAS at 14416.',
  },
  {
    q: 'Are the self-assessments free to take?',
    a: 'Yes. All self-reflection assessments (for mood, anxiety, stress, and lifestyle) and their accompanying care reports are completely free and can be taken at your own pace.',
  },
  {
    q: 'How does Destiny protect my privacy?',
    a: 'Your self-reflections are stored securely on your account. Sessions do not record video or audio transcripts. You have full control over whether your assessment report is shared with a professional prior to a session.',
  },
  {
    q: 'What is the difference between a counsellor, therapist, and psychiatrist?',
    a: 'A counsellor provides empathetic guidance for life transitions, relationships, and everyday stress. A therapist provides structured, evidence-based coping tools to change behavioral or thought patterns. A psychiatrist is a medical doctor who can provide clinical evaluations and medication management.',
  },
  {
    q: 'How does appointment booking work?',
    a: 'You can explore verified sample clinician profiles, review their specialties, languages, and session fees, and select an available weekday slot that fits your schedule.',
  },
]

export default async function HomePage() {
  const session = await auth()
  const homeHref =
    session?.user?.role === 'ADMIN'
      ? '/admin'
      : session?.user?.role === 'PATIENT'
      ? '/dashboard'
      : '/pro'
  const isLoggedIn = !!session?.user
  const startHref = isLoggedIn ? homeHref : '/for-patients'

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1D2621]">
      {/* Header */}
      <PublicHeader isLoggedIn={isLoggedIn} homeHref={homeHref} />

      {/* Editorial Hero Section with Sunlit Therapy Corner */}
      <section className="relative overflow-hidden pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            {/* Left Column: Emotional Human Message */}
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#C6D8CE] bg-[#E4EDE8] px-3.5 py-1.5 text-xs font-medium text-[#2B4C3F]">
                <Leaf className="h-3.5 w-3.5" />A softer, unhurried space to feel better
              </p>

              <h1 className="mt-6 font-heading text-4xl font-normal leading-[1.12] tracking-tight text-[#1D2621] sm:text-5xl lg:text-[3.5rem]">
                You don’t have to carry it{' '}
                <em className="italic text-[#2B4C3F]">all figured out</em> alone.
              </h1>

              <p className="mt-6 text-base leading-relaxed text-[#4C5851] sm:text-lg sm:leading-8">
                Built for young adults navigating quiet overwhelm, anxious nights, or heavy days.
                Begin with how you feel right now — receive a plain-language care report, connect
                with someone who truly listens, and build gentle routines at your own pace.
              </p>

              {/* Primary Actions */}
              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href={startHref}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2B4C3F] px-7 text-sm font-medium text-[#FAF8F4] shadow-sm transition hover:bg-[#203A30] active:scale-[0.98] sm:w-auto"
                >
                  Take a Free Assessment
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href={isLoggedIn ? '/therapists' : '/for-patients'}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#E5DFD5] bg-white px-7 text-sm font-medium text-[#1D2621] transition hover:border-[#2B4C3F]/40 hover:bg-[#F2EFE9] active:scale-[0.98] sm:w-auto"
                >
                  Explore Support Providers
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E5DFD5] pt-6 text-xs text-[#6E7B73]">
                <span className="inline-flex items-center gap-2">
                  <LockKeyhole className="h-4 w-4 text-[#2B4C3F]" /> 100% Private reflection
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-[#2B4C3F]" /> Takes under 5 minutes
                </span>
                <span className="inline-flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#C46D4E]" /> No pressure or judgment
                </span>
              </div>
            </div>

            {/* Right Column: Serene Therapy Environment Photograph */}
            <div className="relative">
              <div className="relative overflow-hidden rounded-[2rem] border border-[#E5DFD5] bg-[#F2EFE9] shadow-[0_28px_70px_-34px_rgba(29,38,33,0.22)]">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src="/images/hero-sanctuary.jpg"
                    alt="A calm sunlit therapy corner with a linen armchair, warm tea, and an indoor olive tree"
                    width={1200}
                    height={900}
                    priority
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-2 border-t border-[#E5DFD5] bg-white/95 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-heading text-sm font-medium text-[#1D2621]">
                      Calm, familiar care from wherever you feel safest
                    </p>
                    <p className="text-xs text-[#6E7B73]">
                      Private reflections · Live 1-on-1 rooms · Gentle follow-ups
                    </p>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E4EDE8] px-3 py-1 text-[11px] font-medium text-[#2B4C3F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2B4C3F]" />
                    Safe space
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Storyline Section: From First Breath to Steady Ground */}
      <section
        id="storyline"
        className="border-t border-[#E5DFD5] bg-[#F2EFE9]/70 py-20 md:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
                The Destiny Storyline
              </span>
              <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-[#1D2621] sm:text-4xl lg:text-[2.65rem]">
                Every step designed around how healing actually feels.
              </h2>
            </div>
            <p className="text-base leading-relaxed text-[#4C5851]">
              When you’re struggling, even figuring out where to begin can feel exhausting. Destiny
              walks beside you through four calm chapters — from quietly naming what you feel to
              ongoing care that respects your rhythm.
            </p>
          </div>

          {/* Chapter 01 + 02 */}
          <div className="mt-14 grid items-center gap-8 rounded-[2rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
            <div className="overflow-hidden rounded-2xl border border-[#E5DFD5]">
              <Image
                src="/images/story-reflection.jpg"
                alt="A young adult sitting calmly by a sunlit window with tea and an open journal"
                width={1000}
                height={750}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#E4EDE8] px-3 py-1 text-xs font-semibold text-[#2B4C3F]">
                    Chapter 01
                  </span>
                  <span className="text-xs font-medium text-[#6E7B73]">
                    Pause &amp; Notice · Clinical Self-Assessments
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-2xl font-normal text-[#1D2621]">
                  Start with an honest, unhurried reflection.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">
                  Choose from four guided screenings — Low Mood (PHQ-9), Anxiety (GAD-7), Stress
                  &amp; Burnout, or Habits &amp; Substance Use. Answer at your own pace with keyboard
                  or tap; your answers save safely on your device until you finish.
                </p>
              </div>

              <div className="border-t border-[#E5DFD5] pt-7">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#F7EAE4] px-3 py-1 text-xs font-semibold text-[#7D3B26]">
                    Chapter 02
                  </span>
                  <span className="text-xs font-medium text-[#6E7B73]">
                    Understand in Plain Words · Care Report &amp; Safe Status
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-2xl font-normal text-[#1D2621]">
                  A clear care report — never confusing jargon.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">
                  Immediately see your score, Safe Status, and gentle guidance written like a human
                  conversation. If your symptoms are mild, we reassure you that you don’t need
                  clinical therapy and offer warm counselling instead. Download your official PDF
                  report anytime.
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-[#2B4C3F]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F4] px-3 py-1.5 ring-1 ring-[#E5DFD5]">
                    <FileText className="h-3.5 w-3.5" /> Downloadable PDF Care Report
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F4] px-3 py-1.5 ring-1 ring-[#E5DFD5]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Safe Status Clarity
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 03 + 04 */}
          <div className="mt-8 grid items-center gap-8 rounded-[2rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div className="order-2 space-y-8 lg:order-1">
              <div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#E4EDE8] px-3 py-1 text-xs font-semibold text-[#2B4C3F]">
                    Chapter 03
                  </span>
                  <span className="text-xs font-medium text-[#6E7B73]">
                    Be Heard · Counsellors, Therapists &amp; Psychiatrists
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-2xl font-normal text-[#1D2621]">
                  Choose who walks with you, on your terms.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">
                  Browse profiles with transparent session fees, languages spoken, and areas of
                  care. Pick a weekday time slot in IST, and decide with one checkbox whether to
                  share your latest assessment report before meeting in our private, unrecorded
                  1-on-1 video sanctuary.
                </p>
              </div>

              <div className="border-t border-[#E5DFD5] pt-7">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#F7EAE4] px-3 py-1 text-xs font-semibold text-[#7D3B26]">
                    Chapter 04
                  </span>
                  <span className="text-xs font-medium text-[#6E7B73]">
                    Steady Ground · Daily Care, Prescriptions &amp; Support
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-2xl font-normal text-[#1D2621]">
                  Gentle continuity after your session ends.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">
                  After your first session, unlock streak-free Daily Care check-ins for movement,
                  rest, medication, and mindfulness. Receive psychiatrist prescriptions or follow-up
                  plans directly in your E-Pharmacy shelf, track orders, and reach our Help Desk
                  anytime.
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-[#2B4C3F]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F4] px-3 py-1.5 ring-1 ring-[#E5DFD5]">
                    <Video className="h-3.5 w-3.5" /> Unrecorded 1-on-1 Sessions
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F4] px-3 py-1.5 ring-1 ring-[#E5DFD5]">
                    <CalendarHeart className="h-3.5 w-3.5" /> Streak-free Daily Care
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F4] px-3 py-1.5 ring-1 ring-[#E5DFD5]">
                    <Pill className="h-3.5 w-3.5" /> Integrated E-Pharmacy
                  </span>
                </div>
              </div>
            </div>

            <div className="order-1 grid gap-4 sm:grid-cols-2 lg:order-2">
              <div className="overflow-hidden rounded-2xl border border-[#E5DFD5]">
                <Image
                  src="/images/therapy-space.jpg"
                  alt="Warm sunlit therapy consultation room with two comfortable armchairs and indoor greenery"
                  width={800}
                  height={900}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#E5DFD5] sm:mt-8">
                <Image
                  src="/images/daily-wellbeing.jpg"
                  alt="Morning sunlight with eucalyptus stems, warm tea, and a smooth stone on linen"
                  width={800}
                  height={900}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Interactive Core Care Explorer inside Storyline */}
          <div className="mt-12 grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
                Try the Care Explorer
              </span>
              <h3 className="mt-3 font-heading text-2xl font-normal text-[#1D2621] sm:text-3xl">
                Everything you need, gathered in one quiet space.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#4C5851] sm:text-base">
                Whether you want to reflect alone for five minutes, speak with a compassionate
                counsellor, work with a structured therapist, or manage prescriptions — switch
                between Destiny’s four pillars to see what fits today.
              </p>
              <div className="mt-6 space-y-3 text-sm text-[#4C5851]">
                <p className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#2B4C3F]" /> No forced labels or clinical rush
                </p>
                <p className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#2B4C3F]" /> Downloadable session &amp; care PDFs
                </p>
                <p className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#2B4C3F]" /> Dedicated client &amp; provider help desk
                </p>
              </div>
            </div>

            <HomeInteractiveCare isLoggedIn={isLoggedIn} />
          </div>
        </div>
      </section>

      {/* Who Might I Talk To Section */}
      <section id="care-options" className="border-t border-[#E5DFD5] bg-[#FAF8F4] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
              Understanding your options
            </span>
            <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-[#1D2621] sm:text-4xl">
              Who might you talk to?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4C5851]">
              There is no single path for everyone. Here is a gentle, clear look at the three
              types of support professionals available on Destiny.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {/* Counsellor Card */}
            <article className="flex flex-col rounded-3xl border border-[#E5DFD5] bg-white p-7 transition hover:border-[#2B4C3F]/50 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
                  <MessageCircleHeart className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-[#6E7B73]">Talk it through</span>
              </div>
              <h3 className="mt-6 font-heading text-2xl font-normal text-[#1D2621]">Counsellor</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4C5851]">
                A warm, compassionate sounding board. Ideal for navigating relationship challenges,
                career stress, family expectations, and everyday emotional crossroads.
              </p>
              <div className="my-6 border-t border-[#E5DFD5] pt-4 text-xs text-[#4C5851]">
                <p className="font-semibold text-[#1D2621]">Best suited for:</p>
                <p className="mt-1">Everyday stress · Burnout · Life transitions</p>
              </div>
              <Link
                href="/counsellors"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2B4C3F] transition hover:text-[#203A30]"
              >
                Explore Counsellors <ArrowRight className="h-4 w-4" />
              </Link>
            </article>

            {/* Therapist Card */}
            <article className="flex flex-col rounded-3xl border border-[#E5DFD5] bg-white p-7 transition hover:border-[#2B4C3F]/50 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F7EAE4] text-[#C46D4E]">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-[#6E7B73]">Build new tools</span>
              </div>
              <h3 className="mt-6 font-heading text-2xl font-normal text-[#1D2621]">Therapist</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4C5851]">
                Structured conversations using proven methodologies (such as CBT or mindfulness).
                Helps you understand deep-seated patterns, manage recurring anxiety, and develop
                lasting coping mechanisms.
              </p>
              <div className="my-6 border-t border-[#E5DFD5] pt-4 text-xs text-[#4C5851]">
                <p className="font-semibold text-[#1D2621]">Best suited for:</p>
                <p className="mt-1">Recurring anxiety · Low mood · Behavioral habits</p>
              </div>
              <Link
                href="/therapists"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2B4C3F] transition hover:text-[#203A30]"
              >
                Explore Therapists <ArrowRight className="h-4 w-4" />
              </Link>
            </article>

            {/* Psychiatrist Card */}
            <article className="flex flex-col rounded-3xl border border-[#E5DFD5] bg-white p-7 transition hover:border-[#2B4C3F]/50 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-[#6E7B73]">Medical perspective</span>
              </div>
              <h3 className="mt-6 font-heading text-2xl font-normal text-[#1D2621]">
                Psychiatrist
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4C5851]">
                A licensed medical doctor specializing in mental health. They can evaluate clinical
                symptoms, discuss physiological factors, and provide clinical diagnosis or
                medication guidance when appropriate.
              </p>
              <div className="my-6 border-t border-[#E5DFD5] pt-4 text-xs text-[#4C5851]">
                <p className="font-semibold text-[#1D2621]">Best suited for:</p>
                <p className="mt-1">Clinical assessments · Medical care plans · Complex symptoms</p>
              </div>
              <Link
                href="/therapists"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2B4C3F] transition hover:text-[#203A30]"
              >
                Explore Psychiatrists <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Clinical Self-Assessments Feature Grid */}
      <section
        id="assessments"
        className="border-t border-[#E5DFD5] bg-[#F2EFE9]/60 py-20 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
                Private &amp; self-paced
              </span>
              <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-[#1D2621] sm:text-4xl">
                Clinical Self-Assessments
              </h2>
              <p className="mt-3 text-base text-[#4C5851]">
                Select an area for your self-reflection. Takes 3–5 minutes, completely free.
              </p>
            </div>
            <Link
              href={startHref}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2B4C3F] px-6 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
            >
              Explore All Assessments <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Low Mood & Energy',
                desc: 'Reflect on energy levels, sleep patterns, and pleasure in everyday activities.',
                time: '4 mins',
                type: 'depression',
                badge: 'PHQ-9 screening',
              },
              {
                title: 'Anxiety & Worry',
                desc: 'Assess restlessness, racing thoughts, and feelings of nervousness or panic.',
                time: '3 mins',
                type: 'anxiety',
                badge: 'GAD-7 screening',
              },
              {
                title: 'Stress & Burnout',
                desc: 'Understand academic, workplace, or relationship pressures and recovery capacity.',
                time: '5 mins',
                type: 'stress',
                badge: 'Stress index',
              },
              {
                title: 'Habit & Substance Use',
                desc: 'Evaluate habits, alcohol, or substance reliance with compassionate objectivity.',
                time: '3 mins',
                type: 'substance',
                badge: 'Awareness reflection',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-3xl border border-[#E5DFD5] bg-white p-6 transition hover:border-[#2B4C3F]/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#6E7B73]">
                    <span className="rounded-full border border-[#C6D8CE] bg-[#E4EDE8] px-2.5 py-1 font-medium text-[#2B4C3F]">
                      {item.badge}
                    </span>
                    <span>{item.time}</span>
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-normal text-[#1D2621]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">{item.desc}</p>
                </div>
                <Link
                  href={isLoggedIn ? `/assessment/${item.type}` : '/for-patients'}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B4C3F] transition hover:text-[#203A30]"
                >
                  Start Assessment <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety & Peace of Mind Sanctuary Banner */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="overflow-hidden rounded-[2rem] bg-[#1E332B] px-7 py-12 text-[#FAF8F4] shadow-xl sm:px-12 sm:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#E4EDE8]">
                  <ShieldCheck className="h-4 w-4 text-[#C6D8CE]" /> Built around your comfort &amp;
                  dignity
                </div>
                <h2 className="mt-5 font-heading text-3xl font-normal tracking-tight text-[#FAF8F4] sm:text-4xl">
                  Your story. Your comfort. Always your choice.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D8E6DF] sm:text-base">
                  Mental health support should never feel intrusive or overwhelming. You are always
                  in the driver’s seat of your information, your pacing, and whom you choose to
                  speak with.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-white/15 bg-white/[0.07] p-6 text-sm text-[#FAF8F4]">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4EDE8]/20 text-[#E4EDE8]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>Zero audio or video recordings stored from your sessions.</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4EDE8]/20 text-[#E4EDE8]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>You decide whether to share assessment notes with your provider.</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4EDE8]/20 text-[#E4EDE8]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>Screenings offer gentle clarity, never a mandatory label.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section id="faq" className="border-t border-[#E5DFD5] bg-[#FAF8F4] py-20 md:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
              Clear &amp; straightforward
            </span>
            <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-[#1D2621] sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm text-[#4C5851]">
              Clear, compassionate answers to help you feel completely informed.
            </p>
          </div>

          <div className="mt-12 divide-y divide-[#E5DFD5] rounded-3xl border border-[#E5DFD5] bg-white p-6 sm:p-8">
            {faqs.map((faq) => (
              <details key={faq.q} className="group py-5 first:pt-0 last:pb-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-normal text-[#1D2621] [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#6E7B73] transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#4C5851]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Calming Emergency Footer & Legal Bar */}
      <footer className="border-t border-[#E5DFD5] bg-[#F2EFE9]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="flex flex-col gap-6 rounded-3xl border border-[#DFC0B4] bg-[#FBF2EE] p-6 text-[#7D3B26] sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="text-sm font-semibold text-[#7D3B26]">
                Need immediate emergency support in India?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#7D3B26]/90">
                If you are in distress or experiencing thoughts of harm, call National Emergency{' '}
                <a href="tel:112" className="font-bold text-[#7D3B26] underline">
                  112
                </a>{' '}
                or Tele-MANAS at{' '}
                <a href="tel:14416" className="font-bold text-[#7D3B26] underline">
                  14416
                </a>{' '}
                (toll-free, available 24/7 in multiple languages).
              </p>
            </div>
            <Link
              href={startHref}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2B4C3F] px-6 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
            >
              Take a Gentle Step <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-6 border-t border-[#E5DFD5] pt-8 sm:flex-row">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]">
                <Leaf className="h-4 w-4" />
              </span>
              <div>
                <span className="font-heading text-base font-semibold text-[#1D2621]">
                  Destiny<span className="text-[#C46D4E]">.</span>
                </span>
                <span className="block text-[11px] text-[#6E7B73]">Care on your terms</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-[#4C5851]">
              <Link href="/for-patients" className="transition hover:text-[#2B4C3F]">
                For Clients
              </Link>
              <Link href="/for-professionals" className="transition hover:text-[#2B4C3F]">
                For Professionals
              </Link>
              <Link href="/login" className="transition hover:text-[#2B4C3F]">
                Client Sign In
              </Link>
              <Link href="/professional-login" className="transition hover:text-[#2B4C3F]">
                Professional Sign In
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-[#6E7B73]">
            Destiny is a supportive exploration prototype. Provider profiles are illustrative and
            not verified clinicians. Do not enter real or sensitive health information.
          </p>
        </div>
      </footer>
    </div>
  )
}
