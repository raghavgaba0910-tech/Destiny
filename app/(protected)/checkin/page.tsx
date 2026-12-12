import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { CheckinPanel } from '@/components/destiny/CheckinPanel'

export default async function CheckinPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  if (session.user.role !== 'PATIENT') {
    redirect(session.user.role === 'ADMIN' ? '/admin' : '/pro')
  }

  const [completed, checkins] = await Promise.all([
    db.appointment.count({ where: { patientId: session.user.id, status: 'COMPLETED' } }),
    db.checkIn.findMany({
      where: { userId: session.user.id },
      select: {
        date: true,
        medication: true,
        exercise: true,
        meditation: true,
        supplements: true,
      },
      orderBy: { date: 'desc' },
      take: 7,
    }),
  ])

  return (
    <CheckinPanel
      initialData={{
        unlocked: completed > 0,
        checkins: checkins.map((entry) => ({
          ...entry,
          date: entry.date.toISOString(),
        })),
      }}
    />
  )
}
