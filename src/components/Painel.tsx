import type { ReactNode } from 'react'

export function Painel({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-[14px] border border-white/8 bg-panel p-5">
      <h3 className="m-0 mb-3 font-cond text-[26px] font-extrabold tracking-[.06em] uppercase italic">{titulo}</h3>
      {children}
    </section>
  )
}
