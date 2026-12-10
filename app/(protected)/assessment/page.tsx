import Image from 'next/image'
import Link from 'next/link'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { ArrowRight, Brain, Flame, HeartPulse, Sparkles } from 'lucide-react'

const options = [
  {
    type: 'DEPRESSION',
    title: 'Low mood',
    copy: 'Explore energy, mood, and enjoyment.',
    icon: HeartPulse,
    tone: 'border border-[#DFC0B4] bg-[#FBF2EE] text-[#7D3B26]',
  },
  {
    type: 'ANXIETY',
    title: 'Anxiety',
    copy: 'Reflect on worry and feeling on edge.',
    icon: Brain,
    tone: 'border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]',
  },
  {
    type: 'STRESS',
    title: 'Stress & burnout',
    copy: 'Notice your stress and recovery patterns.',
    icon: Flame,
    tone: 'border border-[#E5DFD5] bg-[#F2EFE9] text-[#4C5851]',
  },
  {
    type: 'SUBSTANCE',
    title: 'Substance use',
    copy: 'Consider how alcohol or other substances affect you.',
    icon: Sparkles,
    tone: 'border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]',
  },
]

export default async function AssessmentPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  if (session.user.role !== 'PATIENT') {
    redirect(session.user.role === 'ADMIN' ? '/admin' : '/pro')
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 text-[#1D2621] md:px-8">
      <div className="grid items-center gap-8 rounded-[2rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">
            Clinical Self-Assessments
          </p>
          <h1 className="mt-3 font-heading text-3xl font-normal text-[#1D2621] md:text-4xl">
            What’s been on your mind?
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4C5851] sm:text-base">
            Choose a topic to begin. Your results are for reflection, written in plain human
            language, and are never a forced label or diagnosis.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E5DFD5]">
          <Image
            src="/images/story-reflection.jpg"
            alt="Calm sunlit window seat for quiet self-reflection"
            width={700}
            height={480}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {options.map(({ type, title, copy, icon: Icon, tone }) => (
          <Link
            key={type}
            href={`/assessment/${type.toLowerCase()}`}
            className="group rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#2B4C3F] hover:shadow-md"
          >
            <span className={`inline-flex rounded-full p-3 ${tone}`}>
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-normal text-[#1D2621]">{title}</h2>
            <p className="mt-2 text-sm text-[#4C5851]">{copy}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#2B4C3F] group-hover:text-[#203A30]">
              Start Assessment{' '}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-8 rounded-2xl border border-[#DFC0B4] bg-[#FBF2EE] p-4 text-sm leading-6 text-[#7D3B26]">
        If you are in immediate danger in India, call{' '}
        <a href="tel:112" className="font-bold text-[#7D3B26] underline">
          112
        </a>
        . For mental health support call Tele-MANAS at{' '}
        <a href="tel:14416" className="font-bold text-[#7D3B26] underline">
          14416
        </a>
        . Destiny does not provide emergency care.
      </p>
    </main>
  )
}
