import type { Metadata } from 'next'
import { Fraunces, DM_Sans } from 'next/font/google'
import './globals.css'
import { ResetLegacyLocalData } from '@/components/destiny/ResetLegacyLocalData'

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Destiny — Mental Health & Calm Care for Young Adults',
  description:
    'A warm, unhurried space for emotional clarity. Free clinical self-assessments, plain-language care reports, licensed therapy, and gentle daily support.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-[#FAF8F4] text-[#1D2621] selection:bg-[#E4EDE8] selection:text-[#1D2621]">
        <ResetLegacyLocalData />
        {children}
      </body>
    </html>
  )
}
