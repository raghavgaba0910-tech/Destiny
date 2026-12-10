'use client'

import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import {
  BadgeCheck,
  Brain,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageCircleHeart,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type NavGroup = {
  title: string
  items: {
    href: string
    icon: typeof LayoutDashboard
    label: string
  }[]
}

const patientNavGroups: NavGroup[] = [
  {
    title: 'My Sanctuary',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
      { href: '/assessment', icon: Brain, label: 'Assessments & Reports' },
      { href: '/checkin', icon: CheckSquare, label: 'Daily Care & Habits' },
    ],
  },
  {
    title: 'Support & Care',
    items: [
      { href: '/therapists', icon: Users, label: 'Therapists & Psychiatrists' },
      { href: '/counsellors', icon: MessageCircleHeart, label: 'Counsellors' },
      { href: '/appointments', icon: CalendarDays, label: 'My Sessions' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { href: '/pharmacy', icon: ShoppingBag, label: 'E-Pharmacy' },
      { href: '/helpdesk', icon: MessageCircleHeart, label: 'Help & Support Desk' },
    ],
  },
]

export function Sidebar({
  name,
  email,
  role,
}: {
  name: string
  email: string
  role: string
}) {
  const pathname = usePathname()
  const isAdmin = role === 'ADMIN'
  const isProfessional = role !== 'PATIENT' && !isAdmin

  const initials =
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'D'

  const roleLabel = isAdmin
    ? 'Administrator'
    : role === 'PSYCHIATRIST'
    ? 'Psychiatrist'
    : role === 'THERAPIST'
    ? 'Therapist'
    : role === 'COUNSELLOR'
    ? 'Counsellor'
    : 'Client Member'

  return (
    <>
      {/* Mobile Top App Bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5DFD5] bg-[#FAF8F4]/95 px-4 backdrop-blur-md lg:hidden">
        <Link
          href={isAdmin ? '/admin' : isProfessional ? '/pro' : '/dashboard'}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]">
            <Leaf className="h-4 w-4" />
          </span>
          <span className="font-heading text-base font-semibold tracking-tight text-[#1D2621]">
            Destiny<span className="text-[#C46D4E]">.</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E4EDE8] text-xs font-semibold text-[#2B4C3F]">
              {initials}
            </span>
            <span className="max-w-28 truncate text-xs font-medium text-[#1D2621] sm:max-w-40">
              {name}
            </span>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            onClick={() => void signOut({ callbackUrl: '/' })}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6E7B73] transition hover:bg-[#FBF2EE] hover:text-[#7D3B26]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-[#E5DFD5] bg-[#F2EFE9] lg:flex">
        {/* Brand Header */}
        <div className="border-b border-[#E5DFD5] px-6 py-6">
          <Link
            href={isAdmin ? '/admin' : isProfessional ? '/pro' : '/dashboard'}
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]">
              <Leaf className="h-4 w-4" />
            </span>
            <div>
              <span className="block font-heading text-lg font-semibold tracking-tight text-[#1D2621]">
                Destiny<span className="text-[#C46D4E]">.</span>
              </span>
              <span className="block text-[11px] font-medium text-[#6E7B73]">
                Care on your terms
              </span>
            </div>
          </Link>
        </div>

        {/* Member Profile Badge */}
        <div className="px-5 pt-5">
          <div className="flex items-center gap-3 rounded-2xl border border-[#E5DFD5] bg-white p-3.5 shadow-2xs">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2B4C3F] text-sm font-semibold text-[#FAF8F4]">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-[#1D2621]">{name}</span>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#C6D8CE] bg-[#E4EDE8] px-2 py-0.5 text-[11px] font-medium text-[#2B4C3F]">
                <BadgeCheck className="h-3 w-3 text-[#2B4C3F]" />
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Nav Items Scrollable */}
        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-4 py-6">
          {isAdmin ? (
            <div className="space-y-1">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                Administration
              </p>
              <Link
                href="/admin"
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-xs font-medium transition',
                  pathname === '/admin'
                    ? 'bg-[#2B4C3F] text-[#FAF8F4] shadow-2xs hover:bg-[#203A30]'
                    : 'text-[#4C5851] hover:bg-white/75 hover:text-[#1D2621]'
                )}
              >
                <ShieldCheck
                  className={cn(
                    'h-4 w-4',
                    pathname === '/admin' ? 'text-[#FAF8F4]' : 'text-[#6E7B73]'
                  )}
                />
                Admin Workspace
              </Link>
            </div>
          ) : isProfessional ? (
            <div className="space-y-4">
              <div>
                <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                  Practice Workspace
                </p>
                <div className="space-y-1">
                  <Link
                    href="/pro"
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-xs font-medium transition',
                      pathname === '/pro'
                        ? 'bg-[#2B4C3F] text-[#FAF8F4] shadow-2xs hover:bg-[#203A30]'
                        : 'text-[#4C5851] hover:bg-white/75 hover:text-[#1D2621]'
                    )}
                  >
                    <Stethoscope
                      className={cn(
                        'h-4 w-4',
                        pathname === '/pro' ? 'text-[#FAF8F4]' : 'text-[#6E7B73]'
                      )}
                    />
                    Professional Console
                  </Link>
                  <Link
                    href="/appointments"
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-xs font-medium transition',
                      pathname === '/appointments'
                        ? 'bg-[#2B4C3F] text-[#FAF8F4] shadow-2xs hover:bg-[#203A30]'
                        : 'text-[#4C5851] hover:bg-white/75 hover:text-[#1D2621]'
                    )}
                  >
                    <CalendarDays
                      className={cn(
                        'h-4 w-4',
                        pathname === '/appointments' ? 'text-[#FAF8F4]' : 'text-[#6E7B73]'
                      )}
                    />
                    My Sessions
                  </Link>
                  <Link
                    href="/helpdesk"
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-xs font-medium transition',
                      pathname === '/helpdesk'
                        ? 'bg-[#2B4C3F] text-[#FAF8F4] shadow-2xs hover:bg-[#203A30]'
                        : 'text-[#4C5851] hover:bg-white/75 hover:text-[#1D2621]'
                    )}
                  >
                    <MessageCircleHeart
                      className={cn(
                        'h-4 w-4',
                        pathname === '/helpdesk' ? 'text-[#FAF8F4]' : 'text-[#6E7B73]'
                      )}
                    />
                    Help Desk
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {patientNavGroups.map((group) => (
                <div key={group.title}>
                  <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6E7B73]">
                    {group.title}
                  </p>
                  <div className="space-y-1">
                    {group.items.map(({ href, icon: Icon, label }) => {
                      const active =
                        pathname === href ||
                        (href !== '/dashboard' && pathname.startsWith(`${href}/`)) ||
                        (href === '/therapists' && pathname.startsWith('/professionals/'))
                      return (
                        <Link
                          key={href}
                          href={href}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'group flex min-h-10 items-center gap-3 rounded-xl px-3.5 text-xs font-medium transition',
                            active
                              ? 'bg-[#2B4C3F] text-[#FAF8F4] shadow-2xs hover:bg-[#203A30]'
                              : 'text-[#4C5851] hover:bg-white/75 hover:text-[#1D2621]'
                          )}
                        >
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition',
                              active
                                ? 'text-[#FAF8F4]'
                                : 'text-[#6E7B73] group-hover:text-[#2B4C3F]'
                            )}
                          />
                          {label}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </nav>

        {/* Emergency Reassurance Card */}
        {!isProfessional && !isAdmin && (
          <div className="px-4 pb-3">
            <div className="rounded-2xl border border-[#DFC0B4] bg-[#FBF2EE] p-3.5 text-[#7D3B26]">
              <p className="text-xs font-semibold text-[#7D3B26]">Immediate Help in India</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#7D3B26]/90">
                Emergency{' '}
                <a href="tel:112" className="font-bold text-[#7D3B26] underline">
                  112
                </a>{' '}
                · Tele-MANAS{' '}
                <a href="tel:14416" className="font-bold text-[#7D3B26] underline">
                  14416
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Sign Out Footer */}
        <div className="border-t border-[#E5DFD5] p-3">
          <button
            type="button"
            onClick={() => void signOut({ callbackUrl: '/' })}
            className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium text-[#4C5851] transition hover:bg-[#FBF2EE] hover:text-[#7D3B26]"
          >
            <LogOut className="h-4 w-4" />
            Sign out
            <span className="ml-auto max-w-28 truncate text-[10px] text-[#6E7B73]">{email}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
