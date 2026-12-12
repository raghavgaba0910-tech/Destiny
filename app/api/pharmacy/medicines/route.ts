import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { getCachedMedicines } from '@/lib/cached-queries'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })
  if (session.user.role !== 'PATIENT')
    return NextResponse.json({ error: 'Client sign-in required.' }, { status: 403 })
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
  return NextResponse.json({
    medicines,
    allowedPrescriptionItems,
    prescriptions,
    orders,
    userProfile: userProfile ?? { name: session.user.name ?? '', phoneNumber: null },
  })
}
