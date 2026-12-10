import { unstable_cache } from 'next/cache'
import { ProfType, Tier } from '@prisma/client'
import { db } from '@/lib/db'

export const CACHE_TAGS = {
  professionals: 'professionals',
  medicines: 'medicines',
} as const

const isProd = process.env.NODE_ENV === 'production'

async function fetchFeaturedProfessionals() {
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
}

const cachedFeaturedProfessionals = unstable_cache(
  fetchFeaturedProfessionals,
  ['featured-professionals'],
  { revalidate: 60, tags: [CACHE_TAGS.professionals] }
)

/**
 * Featured therapists & psychiatrists for the patient dashboard.
 * Queries Supabase directly in local development; cached for 60s in production.
 */
export async function getCachedFeaturedProfessionals() {
  return isProd ? cachedFeaturedProfessionals() : fetchFeaturedProfessionals()
}

async function fetchProfessionalsDirectory(types: ProfType[], tier?: Tier, specialty?: string) {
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
}

const cachedProfessionalsDirectory = unstable_cache(
  fetchProfessionalsDirectory,
  ['professionals-directory'],
  { revalidate: 60, tags: [CACHE_TAGS.professionals] }
)

/**
 * Directory listing for therapists/psychiatrists or counsellors.
 * Queries Supabase directly in local development; cached for 60s in production.
 */
export async function getCachedProfessionalsDirectory(
  types: ProfType[],
  tier?: Tier,
  specialty?: string
) {
  return isProd
    ? cachedProfessionalsDirectory(types, tier, specialty)
    : fetchProfessionalsDirectory(types, tier, specialty)
}

async function fetchProfessionalById(id: string) {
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
}

const cachedProfessionalById = unstable_cache(fetchProfessionalById, ['professional-by-id'], {
  revalidate: 60,
  tags: [CACHE_TAGS.professionals],
})

/**
 * Public profile details for an approved professional.
 * Queries Supabase directly in local development; cached for 60s in production.
 */
export async function getCachedProfessionalById(id: string) {
  return isProd ? cachedProfessionalById(id) : fetchProfessionalById(id)
}

async function fetchMedicines() {
  return db.medicine.findMany({
    orderBy: [{ type: 'asc' }, { name: 'asc' }],
  })
}

const cachedMedicines = unstable_cache(fetchMedicines, ['medicines-catalog'], {
  revalidate: 300,
  tags: [CACHE_TAGS.medicines],
})

/**
 * Medicine catalog for e-pharmacy & prescriber lists.
 * Queries Supabase directly in local development; cached for 300s in production.
 */
export async function getCachedMedicines() {
  return isProd ? cachedMedicines() : fetchMedicines()
}
