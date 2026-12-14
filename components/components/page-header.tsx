export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string
  title: string
  lede?: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">{eyebrow}</p>
        <h1 className="font-serif text-3xl font-bold text-balance text-espresso md:text-4xl">{title}</h1>
        {lede && <p className="max-w-2xl text-sm leading-relaxed text-pretty text-sepia">{lede}</p>}
      </div>
      {children}
    </header>
  )
}
