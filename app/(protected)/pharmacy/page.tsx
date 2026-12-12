import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { getCachedMedicines } from '@/lib/cached-queries'
import { PharmacyPanel } from '@/components/destiny/PharmacyPanel'

export default async function PharmacyPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  if (session.user.role !== 'PATIENT') {
    redirect(session.user.role === 'ADMIN' ? '/admin' : '/pro')
  }

  const [medicines, prescriptions, orders, userProfile] = await Promise.all([
    getCachedMedicines(),
    db.prescription.findMany({
      where: { patientId: session.user.id },
      select: {
        id: true,
        medicines: true,
        createdAt: true,
        nextSessionAt: true,
        followUpRequired: true,
        followUpNotes: true,
        appointment: {
          select: {
            patientName: true,
            professional: {
              select: {
                type: true,
                user: { select: { name: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.order.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        status: true,
        total: true,
        createdAt: true,
        items: true,
        recipientName: true,
        phoneNumber: true,
        address: true,
        postalCode: true,
        paymentMode: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
    db.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, phoneNumber: true },
    }),
  ])

  const allowedPrescriptionItems = prescriptions.flatMap(({ medicines: items }) =>
    Array.isArray(items)
      ? items.flatMap((item) => {
          if (typeof item === 'string') return [item]
          if (item && typeof item === 'object' && 'name' in item && typeof item.name === 'string')
            return [item.name]
          return []
        })
      : []
  )

  return (
    <PharmacyPanel
      initialData={{
        medicines,
        allowedPrescriptionItems,
        prescriptions: prescriptions.map((prescription) => ({
          ...prescription,
          createdAt: prescription.createdAt.toISOString(),
          nextSessionAt: prescription.nextSessionAt
            ? prescription.nextSessionAt.toISOString()
            : null,
        })),
        orders: orders.map((order) => ({
          ...order,
          createdAt: order.createdAt.toISOString(),
        })),
        userProfile: userProfile ?? { name: session.user.name ?? '', phoneNumber: null },
      }}
    />
  )
}
