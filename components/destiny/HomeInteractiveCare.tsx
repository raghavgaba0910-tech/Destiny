'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Brain,
  Heart,
  MessageCircleHeart,
  Pill,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'

type FeatureKey = 'assessments' | 'professional' | 'counselor' | 'medications'

type FeatureOption = {
  key: FeatureKey
  icon: typeof Brain
  label: string
  subtitle: string
  reassurance: string
  actionLabel: string
  badge: string
  recommendedPath: string
}

const featureOptions: FeatureOption[] = [
  {
    key: 'assessments',
    icon: Brain,
    label: 'Assessments',
    subtitle: 'Private clinically recognized self-evaluations',
    reassurance:
      'Confidential clinical screenings (PHQ-9 & GAD-7) that give you an immediate, easy-to-read care report in plain human language with tailored next steps.',
    actionLabel: 'Take Free Assessment',
    badge: 'Confidential & Free',
    recommendedPath: '/assessment',
  },
  {
    key: 'professional',
    icon: Stethoscope,
    label: 'Professional Help',
    subtitle: 'Accredited therapists & psychiatrists',
    reassurance:
      'Connect 1-on-1 with accredited psychologists and psychiatric doctors for structured therapy (CBT), clinical evaluations, and personalized medical care.',
    actionLabel: 'Explore Clinicians',
    badge: 'Verified Clinicians',
    recommendedPath: '/therapists',
  },
  {
    key: 'counselor',
    icon: MessageCircleHeart,
    label: 'Counselor',
    subtitle: 'Compassionate sounding boards for life stress',
    reassurance:
      'A warm, non-judgmental space to talk through relationship challenges, workplace burnout, academic anxiety, and everyday emotional crossroads.',
    actionLabel: 'Connect with a Counselor',
    badge: 'Empathetic Support',
    recommendedPath: '/counsellors',
  },
  {
    key: 'medications',
    icon: Pill,
    label: 'Medications',
    subtitle: 'Verified prescriptions & doorstep delivery',
    reassurance:
      'Secure e-pharmacy orders and certified psychiatric prescription fulfillment delivered discreetly to your doorstep with continuous clinical review.',
    actionLabel: 'Explore E-Pharmacy',
    badge: 'Doorstep Care',
    recommendedPath: '/pharmacy',
  },
]

export function HomeInteractiveCare({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [selectedFeature, setSelectedFeature] = useState<FeatureKey>('assessments')
  const current = featureOptions.find((f) => f.key === selectedFeature) ?? featureOptions[0]
  const CurrentIcon = current.icon

  const destinationHref = isLoggedIn ? current.recommendedPath : '/for-patients'

  return (
    <div className="rounded-[2rem] border border-[#E5DFD5] bg-white p-5 shadow-[0_24px_60px_-36px_rgba(29,38,33,0.14)] sm:p-8">
      {/* Header bar */}
      <div className="flex flex-col gap-2 border-b border-[#E5DFD5] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
            <Heart className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-heading text-lg font-medium text-[#1D2621]">
              Explore Core Care Features
            </h3>
            <p className="text-xs text-[#6E7B73]">
              Select a pillar to see how Destiny supports your pace
            </p>
          </div>
        </div>
        <span className="self-start rounded-full border border-[#C6D8CE] bg-[#E4EDE8] px-3 py-1 text-[11px] font-medium text-[#2B4C3F] sm:self-auto">
          4 Core Pillars
        </span>
      </div>

      {/* 4 Feature Selector Tabs */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {featureOptions.map((item) => {
          const isSelected = item.key === selectedFeature
          const IconComponent = item.icon
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSelectedFeature(item.key)}
              className={`group flex items-start gap-3 rounded-2xl p-3.5 text-left transition-all duration-200 ${
                isSelected
                  ? 'border border-[#2B4C3F] bg-[#E4EDE8]/70 shadow-2xs'
                  : 'border border-[#E5DFD5] bg-[#FAF8F4] hover:border-[#2B4C3F]/40 hover:bg-[#F2EFE9]/60'
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                  isSelected
                    ? 'bg-[#2B4C3F] text-[#FAF8F4]'
                    : 'bg-white text-[#2B4C3F] ring-1 ring-[#E5DFD5]'
                }`}
              >
                <IconComponent className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1D2621]">{item.label}</p>
                  {isSelected && <span className="h-2 w-2 shrink-0 rounded-full bg-[#C46D4E]" />}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-[#4C5851]">
                  {item.subtitle}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Reassurance & Suggested Next Step Box */}
      <div className="mt-5 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-5">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E4EDE8] text-[#2B4C3F]">
            <CurrentIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#DFC0B4] bg-[#F7EAE4] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7D3B26]">
                {current.badge}
              </span>
              <span className="text-sm font-semibold text-[#1D2621]">{current.label}</span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-[#4C5851]">
              {current.reassurance}
            </p>

            <div className="mt-5 flex flex-col gap-3 border-t border-[#E5DFD5] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#6E7B73]">
                <ShieldCheck className="h-4 w-4 text-[#2B4C3F]" /> Free · Confidential · No pressure
              </span>
              <Link
                href={destinationHref}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#2B4C3F] px-5 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#203A30] active:scale-[0.98] sm:w-auto"
              >
                {current.actionLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Step reassurance strip */}
      <div className="mt-4 grid grid-cols-1 divide-y divide-[#E5DFD5] rounded-2xl border border-[#E5DFD5] bg-[#F2EFE9]/70 text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-3">
          <span className="block text-xs font-semibold text-[#2B4C3F]">01. Reflect</span>
          <p className="mt-0.5 text-[11px] text-[#4C5851]">3-min private assessment</p>
        </div>
        <div className="p-3">
          <span className="block text-xs font-semibold text-[#C46D4E]">02. Understand</span>
          <p className="mt-0.5 text-[11px] text-[#4C5851]">Human-language report</p>
        </div>
        <div className="p-3">
          <span className="block text-xs font-semibold text-[#2B4C3F]">
            03. Get Personalized Therapy
          </span>
          <p className="mt-0.5 text-[11px] text-[#4C5851]">Connect in your time</p>
        </div>
      </div>
    </div>
  )
}
