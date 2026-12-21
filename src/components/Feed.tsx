import { useState } from 'react'
import type { Noticia } from '../data/mock'

// Por enquanto o "lido" vive só na memória da página. Depois vai para o
// navegador (visitante) ou para o D1 (dono), como descrito no AGENTS.md.
export function Feed({ noticias }: { noticias: Noticia[] }) {
  const [lidas, setLidas] = useState<Set<string>>(new Set())

  return (
    <div className="rounded-[14px] border border-white/8 bg-panel p-5">
      <h3 className="m-0 flex items-center gap-2.5 font-cond text-[26px] font-extrabold tracking-[.06em] italic">
        <span className="pulsar size-2.5 rounded-full bg-[#ff3347]" />
        ÚLTIMAS
      </h3>
      {noticias.map((n) => {
        const lida = n.lida || lidas.has(n.titulo)
        return (
          <button
            key={n.titulo}
            onClick={() => setLidas((s) => new Set(s).add(n.titulo))}
            className={`barra-news relative block w-full cursor-pointer border-0 border-b border-white/7 bg-transparent py-4 pr-0 pl-4 text-left ${
              lida ? 'lida opacity-40' : ''
            }`}
          >
            <span className="font-cond text-xs font-medium tracking-[.16em] uppercase opacity-60">
              {n.fonte} · {n.quando}
            </span>
            <p className="m-0 leading-[1.3] font-semibold">{n.titulo}</p>
          </button>
        )
      })}
    </div>
  )
}
