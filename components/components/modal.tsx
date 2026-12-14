'use client'

import { useEffect, useRef } from 'react'

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      aria-labelledby="modal-title"
      className="m-auto max-h-[90vh] w-[min(720px,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-espresso/25 bg-parchment p-0 text-ink shadow-[0_30px_80px_rgba(35,24,18,0.4)] backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 border-b border-espresso/15 bg-latte px-6 py-4">
        <h2 id="modal-title" className="font-serif text-xl font-bold text-espresso">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm border border-espresso/25 px-3 py-1 text-xs font-semibold text-espresso hover:bg-parchment"
        >
          Close
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  )
}
