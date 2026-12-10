'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, Home, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    try {
      console.error(
        '[Destiny Protected Route Error]:',
        error instanceof Error ? error.message : error,
        error?.digest ? `(digest: ${error.digest})` : ''
      )
    } catch {}
  }, [error])

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAF8F4] px-5 py-12 text-center text-[#1D2621]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#DFC0B4] bg-[#FBF2EE] text-[#7D3B26]">
        <AlertCircle className="h-6 w-6" />
      </div>

      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7D3B26]">
        Temporary Service Disruption
      </p>

      <h1 className="mt-2 font-heading text-2xl font-normal tracking-tight text-[#1D2621] sm:text-3xl">
        Something interrupted this page
      </h1>

      <p className="mt-3 max-w-md text-sm leading-6 text-[#4C5851]">
        We encountered a temporary server or database hiccup while retrieving your care space.
        Please try again in a moment.
      </p>

      {error?.digest && (
        <p className="mt-2 font-mono text-[11px] text-[#6E7B73]">Reference ID: {error.digest}</p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={() => reset()}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2B4C3F] px-6 text-sm font-medium text-[#FAF8F4] shadow-sm hover:bg-[#203A30]"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>

        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E5DFD5] bg-white px-6 text-sm font-medium text-[#1D2621] shadow-2xs hover:bg-[#F2EFE9]"
        >
          <Home className="h-4 w-4" /> Back to overview
        </Link>
      </div>

      <div className="mt-10 rounded-2xl border border-[#DFC0B4] bg-[#FBF2EE] p-4 text-xs text-[#7D3B26]">
        <p className="font-semibold">Need urgent help?</p>
        <p className="mt-1">
          If you are experiencing an emergency, call{' '}
          <a href="tel:112" className="font-bold text-[#7D3B26] underline">
            112
          </a>{' '}
          or Tele-MANAS at{' '}
          <a href="tel:14416" className="font-bold text-[#7D3B26] underline">
            14416
          </a>{' '}
          (India).
        </p>
      </div>
    </div>
  )
}
