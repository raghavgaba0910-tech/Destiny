interface Props {
  name: string
  size?: 'sm' | 'md' | 'lg'
}

export function GradientAvatar({ name, size = 'md' }: Props) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const palettes = [
    'bg-[#2B4C3F] text-[#FAF8F4]',
    'bg-[#3F6154] text-[#FAF8F4]',
    'bg-[#7D5A4B] text-[#FAF8F4]',
    'bg-[#4F635B] text-[#FAF8F4]',
  ]
  const colorIndex = name.charCodeAt(0) % palettes.length
  const sizeMap = {
    sm: 'h-10 w-10 text-sm',
    md: 'h-16 w-16 text-xl',
    lg: 'h-20 w-20 text-2xl sm:h-24 sm:w-24 sm:text-3xl',
  }
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-heading font-semibold tracking-tight ring-1 ring-[#E5DFD5] ${palettes[colorIndex]} ${sizeMap[size]}`}
    >
      {initials}
    </div>
  )
}
