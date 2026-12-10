import { NextRequest, NextResponse } from 'next/server'
import { getCachedProfessionalsDirectory } from '@/lib/cached-queries'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawType = searchParams.get('type')?.toUpperCase()
  const type = ['COUNSELLOR', 'THERAPIST', 'PSYCHIATRIST'].includes(rawType ?? '')
    ? (rawType as 'COUNSELLOR' | 'THERAPIST' | 'PSYCHIATRIST')
    : undefined
  const tier = ['A', 'B', 'C'].includes(searchParams.get('tier') ?? '')
    ? (searchParams.get('tier') as 'A' | 'B' | 'C')
    : undefined
  const specialty = searchParams.get('specialty') || undefined

  const professionals = await getCachedProfessionalsDirectory(
    type ? [type] : ['COUNSELLOR', 'THERAPIST', 'PSYCHIATRIST'],
    tier,
    specialty
  )
  return NextResponse.json(professionals)
}
