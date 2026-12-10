import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Leaf, UserRound } from 'lucide-react'

type AccessPortalProps = {
  audience: 'patient' | 'professional'
}

const portalContent = {
  patient: {
    eyebrow: 'Client portal',
    title: 'Your next step starts here.',
    description:
      'Sign in to return to your quiet space, or create a client account to save assessments and revisit your care journey.',
    icon: UserRound,
    image: '/images/story-reflection.jpg',
    imageAlt: 'Calm sunlit window seat with a warm mug and open journal',
    actions: [
      {
        title: 'Client sign in',
        description: 'Continue to your assessments, appointments, and saved reports.',
        label: 'Sign in',
        href: '/login',
      },
      {
        title: 'Create a client account',
        description: 'Get started with a free account and make this space your own.',
        label: 'Create account',
        href: '/register',
      },
    ],
  },
  professional: {
    eyebrow: 'Professional portal',
    title: 'A dedicated space for your work.',
    description:
      'Professional access starts with an application. An admin reviews it, and approved professionals receive their Destiny ID and temporary password by email.',
    icon: BriefcaseBusiness,
    image: '/images/therapy-space.jpg',
    imageAlt: 'Warm sunlit therapy consultation room with armchairs and greenery',
    actions: [
      {
        title: 'Professional & admin sign in',
        description:
          'Approved professionals sign in with the Destiny ID or registered email and temporary password sent after approval. Admins can also sign in here.',
        label: 'Sign in',
        href: '/professional-login',
      },
      {
        title: 'Professional application',
        description:
          'Submit your details and license for admin review. This is an application, not instant account creation.',
        label: 'Apply to join',
        href: '/professional-register',
      },
    ],
  },
} satisfies Record<
  string,
  {
    eyebrow: string
    title: string
    description: string
    icon: typeof UserRound
    image: string
    imageAlt: string
    actions: { title: string; description: string; label: string; href: string }[]
  }
>

export default function AccessPortal({ audience }: AccessPortalProps) {
  const content = portalContent[audience]
  const Icon = content.icon

  return (
    <main className="min-h-screen bg-[#FAF8F4] px-5 py-8 text-[#1D2621] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4C5851] transition hover:text-[#2B4C3F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Destiny
        </Link>

        <section className="mt-8 overflow-hidden rounded-[2rem] border border-[#E5DFD5] bg-white shadow-[0_24px_70px_-42px_rgba(29,38,33,0.18)]">
          <div className="grid items-stretch border-b border-[#E5DFD5] lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col justify-between bg-[#1E332B] px-6 py-9 text-[#FAF8F4] sm:px-10 sm:py-12">
              <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-sm font-medium">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                  <Leaf className="h-4 w-4 text-[#E4EDE8]" />
                </span>
                <span className="font-heading text-lg">
                  Destiny<span className="text-[#C46D4E]">.</span>
                </span>
              </Link>

              <div className="mt-10 flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#E4EDE8]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#C6D8CE]">
                    {content.eyebrow}
                  </p>
                  <h1 className="mt-2 max-w-xl font-heading text-3xl font-normal tracking-tight text-[#FAF8F4] sm:text-4xl">
                    {content.title}
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-[#D8E6DF]">
                    {content.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative hidden min-h-[240px] lg:block">
              <Image
                src={content.image}
                alt={content.imageAlt}
                fill
                className="object-cover"
              />
            </div>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
            {content.actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group flex min-h-48 flex-col rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-6 transition hover:-translate-y-0.5 hover:border-[#2B4C3F] hover:bg-white hover:shadow-md"
              >
                <h2 className="font-heading text-xl font-normal text-[#1D2621]">{action.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#4C5851]">{action.description}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-[#2B4C3F] group-hover:text-[#203A30]">
                  {action.label}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>

          <p className="px-6 pb-6 text-center text-[11px] leading-5 text-[#6E7B73] sm:px-8">
            Destiny is not a clinical or emergency service. If you need urgent support in India,
            call{' '}
            <a href="tel:112" className="font-semibold text-[#7D3B26] underline">
              112
            </a>{' '}
            or Tele-MANAS at{' '}
            <a href="tel:14416" className="font-semibold text-[#7D3B26] underline">
              14416
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  )
}
