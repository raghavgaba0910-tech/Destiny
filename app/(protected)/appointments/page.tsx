import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { isJoinWindowOpen } from '@/lib/session'
import { DownloadSessionReportButton } from '@/components/destiny/DownloadSessionReportButton'

export default async function AppointmentsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  const where =
    session.user.role === 'PATIENT'
      ? { patientId: session.user.id }
      : { professional: { userId: session.user.id } }
  const appointments = await db.appointment.findMany({
    where,
    select: {
      id: true,
      status: true,
      patientName: true,
      patientAge: true,
      patientGender: true,
      slot: { select: { startTime: true } },
      professional: {
        select: {
          type: true,
          user: { select: { name: true } },
        },
      },
    },
    orderBy: { slot: { startTime: 'asc' } },
    take: 50,
  })
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 text-[#1D2621] md:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">Your care</p>
      <h1 className="mt-3 font-heading text-3xl font-normal text-[#1D2621]">Appointments</h1>
      <p className="mt-2 text-sm text-[#4C5851]">Review your upcoming and past sessions.</p>
      <div className="mt-7 space-y-4">
        {appointments.map((appointment) => {
          const canJoin =
            appointment.status === 'UPCOMING' && isJoinWindowOpen(appointment.slot.startTime)
          const otherName =
            session.user.role === 'PATIENT'
              ? appointment.professional.user.name
              : appointment.patientName
          return (
            <article
              key={appointment.id}
              className="flex flex-col gap-5 rounded-3xl border border-[#E5DFD5] bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    appointment.status === 'COMPLETED'
                      ? 'border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]'
                      : appointment.status === 'CANCELLED'
                      ? 'border border-[#E5DFD5] bg-[#F2EFE9] text-[#6E7B73]'
                      : 'border border-[#DFC0B4] bg-[#F7EAE4] text-[#7D3B26]'
                  }`}
                >
                  {appointment.status.toLowerCase()}
                </span>
                <h2 className="mt-3 font-heading text-xl font-normal text-[#1D2621]">
                  {otherName}
                </h2>
                {session.user.role !== 'PATIENT' && (
                  <p className="mt-1 text-xs text-[#4C5851]">
                    {appointment.patientAge} years ·{' '}
                    {appointment.patientGender === 'MALE'
                      ? 'Male'
                      : appointment.patientGender === 'FEMALE'
                      ? 'Female'
                      : 'Other'}
                  </p>
                )}
                <p className="mt-1 text-sm text-[#4C5851]">
                  {new Date(appointment.slot.startTime).toLocaleString('en-IN', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                    timeZone: 'Asia/Kolkata',
                  })}{' '}
                  IST
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {canJoin ? (
                  <Link
                    href={`/sessions/${appointment.id}`}
                    className="rounded-full bg-[#2B4C3F] px-5 py-3 text-center text-sm font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
                  >
                    Join session
                  </Link>
                ) : appointment.status === 'COMPLETED' ? (
                  <DownloadSessionReportButton
                    data={{
                      patientName: appointment.patientName,
                      patientAge: appointment.patientAge,
                      professionalName: appointment.professional.user.name,
                      professionalType: appointment.professional.type,
                      sessionTime: appointment.slot.startTime,
                      status: appointment.status,
                    }}
                  />
                ) : appointment.status === 'UPCOMING' ? (
                  <span className="text-sm text-[#6E7B73]">
                    Join opens 10 minutes before the session
                  </span>
                ) : (
                  <span className="text-sm text-[#6E7B73]">Session closed</span>
                )}
              </div>
            </article>
          )
        })}
        {!appointments.length && (
          <div className="rounded-3xl border border-[#E5DFD5] bg-white p-8 text-center">
            <h2 className="font-heading text-xl font-normal text-[#1D2621]">No sessions yet</h2>
            <p className="mt-2 text-sm text-[#4C5851]">
              Explore the directory to find a support option.
            </p>
            <Link
              href="/therapists"
              className="mt-5 inline-block rounded-full bg-[#2B4C3F] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
            >
              Find a professional
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
