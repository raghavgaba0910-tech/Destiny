export default function ProtectedLoading() {
  return (
    <div className="min-h-screen bg-[#FAF8F4]" aria-busy="true" aria-label="Loading page">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <div className="space-y-3">
          <div className="h-3.5 w-36 animate-pulse rounded-full bg-[#EAE4DA]" />
          <div className="h-9 w-64 animate-pulse rounded-xl bg-[#EAE4DA]" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-full bg-[#EAE4DA]" />
        </div>

        <div className="mt-8 h-48 animate-pulse rounded-3xl bg-[#EAE4DA]" />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white/80"
            />
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="h-64 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white/80" />
          <div className="h-64 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white/80" />
        </div>
      </div>
    </div>
  )
}
