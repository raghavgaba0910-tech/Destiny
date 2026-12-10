'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, Home, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    try {
      console.error('[Destiny Root Error]:', error instanceof Error ? error.message : error)
    } catch {}
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F4] px-5 py-12 text-center text-[#1D2621]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#DFC0B4] bg-[#FBF2EE] text-[#7D3B26]">
        <AlertCircle className="h-6 w-6" />
      </div>

      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7D3B26]">
        Server Error
      </p>

      <h1 className="mt-2 font-heading text-2xl font-normal tracking-tight sm:text-3xl">
        We couldn&apos;t load this page
      </h1>

      <p className="mt-3 max-w-md text-sm leading-6 text-[#4C5851]">
        The server encountered an unexpected error. Please refresh or return to the home page.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={() => reset()}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2B4C3F] px-6 text-sm font-medium text-[#FAF8F4] hover:bg-[#203A30]"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>

        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E5DFD5] bg-white px-6 text-sm font-medium text-[#1D2621] hover:bg-[#F2EFE9]"
        >
          <Home className="h-4 w-4" /> Go to home
        </Link>
      </div>
    </div>
  )
}
