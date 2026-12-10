import { Suspense } from 'react'
import { getCachedProfessionalsDirectory } from '@/lib/cached-queries'
import { ProfessionalsPage } from '@/components/destiny/ProfessionalsPage'

export default async function TherapistsPage() {
  const professionals = await getCachedProfessionalsDirectory(['THERAPIST', 'PSYCHIATRIST'])
  return (
    <Suspense fallback={null}>
      <ProfessionalsPage professionals={professionals} heading="Therapists & psychiatrists" />
    </Suspense>
  )
}
