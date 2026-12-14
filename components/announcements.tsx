import { cn } from '@/lib/utils'
import { ANNOUNCEMENTS, subjectById } from '@/lib/data'
import { PageHeader } from './page-header'

export function Announcements() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Announcements"
        title="The Notice Board"
        lede="Dispatches from the Director and your Subject Coordinators."
      />
      <ul className="flex flex-col gap-5">
        {ANNOUNCEMENTS.map((a) => {
          const s = a.subject ? subjectById(a.subject) : null
          const rtl = s?.rtl
          return (
            <li
              key={a.id}
              className={cn(
                'relative flex flex-col gap-3 rounded-lg border bg-parchment p-6 shadow-[3px_4px_0_#E5D9C3,4px_6px_16px_rgba(35,24,18,0.1)]',
                a.pinned ? 'border-espresso/40' : 'border-espresso/15',
              )}
            >
              {a.pinned && (
                <span className="absolute -top-3 left-6 rounded-sm bg-espresso px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cream">
                  Pinned
                </span>
              )}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={cn(
                    'rounded-sm px-2 py-0.5 font-bold uppercase tracking-wider',
                    a.role === 'Director' ? 'bg-rose/25 text-espresso' : 'bg-sage/20 text-espresso',
                  )}
                >
                  {a.role}
                </span>
                <span className={cn('font-semibold text-ink', rtl && 'font-arabic text-sm')}>{a.from}</span>
                {s && <span className="text-sepia">· {s.shortName}</span>}
                <span className="ml-auto tabular-nums text-sepia">{a.date}</span>
              </div>
              <div dir={rtl ? 'rtl' : undefined} className="flex flex-col gap-2">
                <h2 className={cn('text-xl font-bold text-espresso', rtl ? 'font-arabic' : 'font-serif')}>{a.title}</h2>
                <p className={cn('leading-relaxed text-pretty text-sepia', rtl ? 'font-arabic text-base' : 'text-sm')}>
                  {a.body}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
