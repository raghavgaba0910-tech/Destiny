import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Globe2,
  HeartHandshake,
  ShieldCheck,
  Star,
  Video,
} from 'lucide-react'
import { db } from '@/lib/db'
import { getCachedProfessionalById } from '@/lib/cached-queries'
import { auth } from '@/auth'
import { BookingSection } from '@/components/destiny/BookingSection'
import { GradientAvatar } from '@/components/destiny/GradientAvatar'

const priceFormat = new Intl.NumberFormat('en-IN')

export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  const isPatient = session?.user?.role === 'PATIENT' && Boolean(session.user.id)
  const [professional, latestAssessment, initialSlots, patientProfile] = await Promise.all([
    getCachedProfessionalById(id),
    isPatient && session?.user?.id
      ? db.assessment.findFirst({ where: { userId: session.user.id }, select: { id: true } })
      : Promise.resolve(null),
    isPatient
      ? db.slot.findMany({
          where: {
            professionalId: id,
            professional: { isApproved: true },
            isBooked: false,
            startTime: { gte: new Date() },
          },
          select: { id: true, startTime: true },
          orderBy: { startTime: 'asc' },
          take: 40,
        })
      : Promise.resolve([]),
    isPatient && session?.user?.id
      ? db.user.findUnique({
          where: { id: session.user.id },
          select: { name: true, age: true, gender: true, phoneNumber: true },
        })
      : Promise.resolve(null),
  ])
  if (!professional) notFound()

  const typeLabel =
    professional.type === 'PSYCHIATRIST'
      ? 'Psychiatrist'
      : professional.type === 'THERAPIST'
      ? 'Therapist'
      : 'Counsellor'

  return (
    <main className="min-h-screen bg-[#FAF8F4] text-[#1D2621]">
      <section className="relative overflow-hidden bg-[#1E332B] text-[#FAF8F4]">
        <Image
          src="/images/therapy-space.jpg"
          alt="Warm sunlit therapy room"
          fill
          className="object-cover opacity-20"
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-8 md:px-8 md:pb-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[#D8E6DF]/80"
          >
            <Link href="/dashboard" className="transition hover:text-white">
              Your space
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={professional.type === 'COUNSELLOR' ? '/counsellors' : '/therapists'}
              className="transition hover:text-white"
            >
              {professional.type === 'COUNSELLOR' ? 'Counsellors' : 'Therapists'}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-white">{professional.user.name}</span>
          </nav>

          <div className="mt-9 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="w-fit rounded-full bg-white p-1.5 shadow-xl shadow-black/10">
              <GradientAvatar name={professional.user.name} size="lg" />
            </div>
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E4EDE8]">
                  {typeLabel}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[10px] font-medium text-white/85">
                  Tier {professional.tier === 'A' ? '1' : professional.tier === 'B' ? '2' : '3'}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[10px] font-medium text-[#D8E6DF]">
                  {professional.professionalCode}
                </span>
              </div>
              <h1 className="mt-3 font-heading text-3xl font-normal tracking-tight text-white md:text-4xl">
                {professional.user.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#D8E6DF] md:text-base">
                {professional.specialties.slice(0, 3).join(' · ')}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-[#E4EDE8]">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-[#F7EAE4] text-[#F7EAE4]" />
                  {professional.rating.toFixed(1)} rating
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseBusiness className="h-4 w-4 text-[#F7EAE4]" />
                  {professional.experience} years experience
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Video className="h-4 w-4 text-[#F7EAE4]" />
                  Online sessions
                </span>
              </div>
            </div>
          </div>

          <div className="mt-9 grid max-w-3xl gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Globe2 className="h-4 w-4 text-[#F7EAE4]" />
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D8E6DF]/75">
                Languages
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {professional.languages.join(', ')}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <CalendarDays className="h-4 w-4 text-[#F7EAE4]" />
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D8E6DF]/75">
                Availability
              </p>
              <p className="mt-1 text-sm font-medium text-white">Weekday appointments</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Clock3 className="h-4 w-4 text-[#F7EAE4]" />
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D8E6DF]/75">
                Session length
              </p>
              <p className="mt-1 text-sm font-medium text-white">50 minutes</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-6 px-5 pb-16 pt-7 md:px-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-8">
        <div className="space-y-5">
          <section className="rounded-[1.65rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
                  A little about their approach
                </p>
                <h2 className="mt-1.5 font-heading text-xl font-normal tracking-tight text-[#1D2621]">
                  A space to feel heard
                </h2>
              </div>
            </div>
            <p className="mt-5 text-sm leading-7 text-[#4C5851]">{professional.bio}</p>
          </section>

          <section className="rounded-[1.65rem] border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7EAE4] text-[#C46D4E]">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B73]">
                  Care that meets you where you are
                </p>
                <h2 className="mt-1.5 font-heading text-xl font-normal tracking-tight text-[#1D2621]">
                  Areas of support
                </h2>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {professional.specialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-full border border-[#E5DFD5] bg-[#FAF8F4] px-3.5 py-2 text-xs font-medium text-[#4C5851]"
                >
                  {specialty}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-[1.65rem] border border-[#E5DFD5] bg-[#F2EFE9] p-5 sm:p-6">
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2B4C3F]" />
              <div>
                <h2 className="text-sm font-semibold text-[#1D2621]">Please note</h2>
                <p className="mt-1 text-xs leading-5 text-[#4C5851]">
                  Destiny does not provide emergency care or replace a qualified professional.
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6">
          {session?.user?.role === 'PATIENT' ? (
            <BookingSection
              professionalId={professional.id}
              professionalName={professional.user.name}
              patientName={patientProfile?.name ?? session.user.name}
              patientAge={patientProfile?.age ?? null}
              patientGender={patientProfile?.gender ?? null}
              patientPhone={patientProfile?.phoneNumber ?? null}
              hasAssessment={Boolean(latestAssessment)}
              pricePerSession={professional.pricePerSession}
              initialSlots={initialSlots.map((slot) => ({
                id: slot.id,
                startTime: slot.startTime.toISOString(),
              }))}
            />
          ) : (
            <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5 text-sm leading-6 text-[#4C5851]">
              Appointments can be booked from a client account.
            </div>
          )}
          <p className="mt-3 text-center text-[11px] leading-4 text-[#6E7B73]">
            Session fee: ₹{priceFormat.format(professional.pricePerSession)}. Payment is not
            collected here.
          </p>
        </aside>
      </div>
    </main>
  )
}
