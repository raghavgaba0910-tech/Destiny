'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Briefcase, Leaf, Menu, User, X } from 'lucide-react'

type PublicHeaderProps = {
  isLoggedIn: boolean
  homeHref: string
}

export function PublicHeader({ isLoggedIn, homeHref }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5DFD5] bg-[#FAF8F4]/92 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3" aria-label="Destiny home">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F] transition group-hover:bg-[#2B4C3F] group-hover:text-[#FAF8F4]">
            <Leaf className="h-4 w-4" />
          </span>
          <div>
            <span className="font-heading text-xl font-semibold tracking-tight text-[#1D2621]">
              Destiny<span className="text-[#C46D4E]">.</span>
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-[#6E7B73] sm:block">
              Mental Wellbeing &amp; Care
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <div className="hidden items-center gap-8 text-sm font-medium text-[#4C5851] md:flex">
          <a href="#storyline" className="transition hover:text-[#2B4C3F]">
            Our Story
          </a>
          <a href="#care-options" className="transition hover:text-[#2B4C3F]">
            Care Options
          </a>
          <a href="#assessments" className="transition hover:text-[#2B4C3F]">
            Assessments
          </a>
          <a href="#faq" className="transition hover:text-[#2B4C3F]">
            FAQs
          </a>
        </div>

        {/* Action Buttons */}
        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href="/for-professionals"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#E5DFD5] bg-white px-4 text-xs font-medium text-[#1D2621] transition hover:border-[#2B4C3F]/40 hover:bg-[#F2EFE9]"
          >
            For Professionals
          </Link>

          {isLoggedIn ? (
            <Link
              href={homeHref}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2B4C3F] px-5 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
            >
              My Space <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href="/for-patients"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#2B4C3F] px-5 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30]"
            >
              For Clients
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 sm:hidden">
          {isLoggedIn ? (
            <Link
              href={homeHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2B4C3F] px-3.5 text-xs font-medium text-[#FAF8F4]"
            >
              My Space
            </Link>
          ) : (
            <Link
              href="/register"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2B4C3F] px-3.5 text-xs font-medium text-[#FAF8F4]"
            >
              Start
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#1D2621]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-[#E5DFD5] bg-[#FAF8F4] px-5 py-6 shadow-xl sm:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-[#4C5851]">
            <a
              href="#storyline"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl p-2.5 hover:bg-[#F2EFE9] hover:text-[#1D2621]"
            >
              Our Story &amp; Journey
            </a>
            <a
              href="#care-options"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl p-2.5 hover:bg-[#F2EFE9] hover:text-[#1D2621]"
            >
              Care Options (Counsellors, Therapists, Psychiatrists)
            </a>
            <a
              href="#assessments"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl p-2.5 hover:bg-[#F2EFE9] hover:text-[#1D2621]"
            >
              Clinical Assessments
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl p-2.5 hover:bg-[#F2EFE9] hover:text-[#1D2621]"
            >
              Frequently Asked Questions
            </a>
            <hr className="my-2 border-[#E5DFD5]" />
            <Link
              href="/for-patients"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl p-2.5 text-[#2B4C3F] hover:bg-[#E4EDE8]"
            >
              <User className="h-4 w-4" /> Client Portal
            </Link>
            <Link
              href="/for-professionals"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl p-2.5 text-[#4C5851] hover:bg-[#F2EFE9] hover:text-[#1D2621]"
            >
              <Briefcase className="h-4 w-4" /> Professional Workspace &amp; Portal
            </Link>
            {!isLoggedIn && (
              <div className="mt-2 flex flex-col gap-2">
                <Link
                  href="/for-patients"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-11 items-center justify-center rounded-full bg-[#2B4C3F] font-medium text-[#FAF8F4]"
                >
                  For Clients
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
