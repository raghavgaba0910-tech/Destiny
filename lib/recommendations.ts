import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'
import { CACHE_TAGS } from '@/lib/cached-queries'

const getCachedRecommendedProfessionals = unstable_cache(
  async (recommendation: 'COUNSELLOR' | 'THERAPIST' | 'PSYCHIATRIST', specialtiesKey: string) => {
    const typeMap: Record<typeof recommendation, ('COUNSELLOR' | 'THERAPIST' | 'PSYCHIATRIST')[]> = {
      COUNSELLOR: ['COUNSELLOR'],
      THERAPIST: ['THERAPIST'],
      PSYCHIATRIST: ['PSYCHIATRIST', 'THERAPIST'],
    }
    const specialties = specialtiesKey ? specialtiesKey.split('|') : []

    return db.professional.findMany({
      where: {
        type: { in: typeMap[recommendation] },
        isApproved: true,
        ...(specialties.length ? { specialties: { hasSome: specialties } } : {}),
      },
      include: {
        user: { select: { id: true, name: true } },
        slots: { where: { isBooked: false, startTime: { gte: new Date() } }, orderBy: { startTime: 'asc' }, take: 1 },
      },
      orderBy: [{ rating: 'desc' }, { pricePerSession: 'asc' }],
      take: 6,
    })
  },
  ['recommended-professionals'],
  { revalidate: 60, tags: [CACHE_TAGS.professionals] }
)

export async function getRecommendedProfessionals(
  recommendation: 'COUNSELLOR' | 'THERAPIST' | 'PSYCHIATRIST',
  specialties?: string[]
) {
  const specialtiesKey = specialties?.length ? [...specialties].sort().join('|') : ''
  return getCachedRecommendedProfessionals(recommendation, specialtiesKey)
}
