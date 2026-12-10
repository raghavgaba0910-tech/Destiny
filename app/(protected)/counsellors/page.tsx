import { Suspense } from 'react'
import { getCachedProfessionalsDirectory } from '@/lib/cached-queries'
import { ProfessionalsPage } from '@/components/destiny/ProfessionalsPage'

export default async function CounsellorsPage() {
  const professionals = await getCachedProfessionalsDirectory(['COUNSELLOR'])
  return (
    <Suspense fallback={null}>
      <ProfessionalsPage professionals={professionals} heading="Counsellors" />
    </Suspense>
  )
}
