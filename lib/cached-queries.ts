import { unstable_cache } from 'next/cache'
import { ProfType, Tier } from '@prisma/client'
import { db } from '@/lib/db'

export const CACHE_TAGS = {
  professionals: 'professionals',
  medicines: 'medicines',
} as const

/**
 * Cached featured therapists & psychiatrists for the patient dashboard.
 * Revalidated every 60s or immediately when a professional application is approved.
 */
export const getCachedFeaturedProfessionals = unstable_cache(
  async () => {
    return db.professional.findMany({
      where: { type: { in: ['THERAPIST', 'PSYCHIATRIST'] }, isApproved: true },
      select: {
        id: true,
        type: true,
        rating: true,
        pricePerSession: true,
        user: { select: { name: true } },
      },
      orderBy: [{ rating: 'desc' }, { pricePerSession: 'asc' }],
      take: 3,
    })
  },
  ['featured-professionals'],
  { revalidate: 60, tags: [CACHE_TAGS.professionals] }
)

/**
 * Cached directory listing for therapists/psychiatrists or counsellors.
 */
export const getCachedProfessionalsDirectory = unstable_cache(
  async (types: ProfType[], tier?: Tier, specialty?: string) => {
    return db.professional.findMany({
      where: {
        isApproved: true,
        type: { in: types },
        ...(tier ? { tier } : {}),
        ...(specialty ? { specialties: { has: specialty } } : {}),
      },
      select: {
        id: true,
        professionalCode: true,
        type: true,
        specialties: true,
        languages: true,
        bio: true,
        experience: true,
        rating: true,
        pricePerSession: true,
        tier: true,
        user: { select: { name: true } },
      },
      orderBy: [{ rating: 'desc' }, { pricePerSession: 'asc' }],
    })
  },
  ['professionals-directory'],
  { revalidate: 60, tags: [CACHE_TAGS.professionals] }
)

/**
 * Cached public profile details for an approved professional.
 */
export const getCachedProfessionalById = unstable_cache(
  async (id: string) => {
    return db.professional.findFirst({
      where: { id, isApproved: true },
      select: {
        id: true,
        professionalCode: true,
        type: true,
        specialties: true,
        languages: true,
        bio: true,
        experience: true,
        rating: true,
        pricePerSession: true,
        tier: true,
        user: { select: { name: true } },
      },
    })
  },
  ['professional-by-id'],
  { revalidate: 60, tags: [CACHE_TAGS.professionals] }
)

/**
 * Cached medicine catalog for e-pharmacy & prescriber lists.
 */
export const getCachedMedicines = unstable_cache(
  async () => {
    return db.medicine.findMany({
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    })
  },
  ['medicines-catalog'],
  { revalidate: 300, tags: [CACHE_TAGS.medicines] }
)

