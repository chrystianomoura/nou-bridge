import type { ReactNode } from 'react'
import type { Time } from '../data/mock'
import { tomClaro } from './estilos'
import { ComPontos } from './Ponto'

const linha = 'border-b border-white/6 py-[11px] last:border-b-0'
const secundario = `text-[12.5px] font-medium tracking-[.07em] uppercase ${tomClaro}`

function Cartao({ titulo, sub, children }: { titulo: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-[14px] border border-white/8 bg-panel p-5">
      <h3 className="mt-0 mb-3 text-center font-cond text-2xl font-extrabold tracking-[.06em] uppercase italic">
        {titulo}
        {sub && <em className="block font-sans text-sm font-semibold tracking-[.03em] normal-case not-italic">{sub}</em>}
      </h3>
      {children}
    </section>
  )
}

// "5V 1E 2D" com cada resultado na sua cor.
function Placares({ texto }: { texto: string }) {
  const cores: Record<string, string> = { V: 'text-[#4ade80]', E: 'text-[#cbd5e1]', D: 'text-[#f87171]' }
  return texto.split(' ').map((p) => (
    <i key={p} className={`ml-2 first:ml-0 ${cores[p.slice(-1)] ?? ''}`}>
      {p}
    </i>
  ))
}

export function Campanha({ time }: { time: Time }) {
  const r = time.retrato
  const blocos = [
    ['Vitórias', 'border-t-[#16a34a]'],
    ['Empates', 'border-t-[#9ca3af]'],
    ['Derrotas', 'border-t-[#dc2626]'],
  ]
  return (
    <Cartao titulo="Campanha" sub={`${time.liga} · ${r.jogosLiga} jogos`}>
      <div className="grid grid-cols-3 gap-2">
        {blocos.map(([rotulo, borda], i) => (
          <div key={rotulo} className={`rounded-lg border-t-[3px] bg-[color-mix(in_srgb,var(--p)_85%,#000)] px-3 pt-2.5 pb-3 text-center ${borda}`}>
            <b className="mt-0.5 mb-1 block font-cond text-[38px] leading-none font-extrabold italic">{r.rec[i]}</b>
            <span className="text-[13px] font-semibold tracking-[.05em] uppercase">{rotulo}</span>
          </div>
        ))}
      </div>
      <div className="mt-2">
        {r.nums.map(([rotulo, valor]) => (
          <div key={rotulo} className="flex items-baseline justify-between gap-2.5 border-b border-white/6 py-2.5 font-semibold last:border-b-0">
            <span>{rotulo}</span>
            <b className="font-cond text-[22px] font-extrabold text-c2 italic">
              <Placares texto={valor} />
            </b>
          </div>
        ))}
      </div>
    </Cartao>
  )
}

export function ProximosJogos({ time }: { time: Time }) {
  return (
    <Cartao titulo="Próximos jogos">
      {time.retrato.prox.map(([adv, liga, quando, mando]) => (
        <div key={quando} className={`text-center ${linha}`}>
          <p className="m-0 text-[15px] font-semibold">
            {mando === 'C' ? `${time.nome} x ${adv}` : `${adv} x ${time.nome}`}
          </p>
          <ComPontos partes={[liga, ...quando.split(' · ')]} className={`mt-1.5 justify-center ${secundario}`} />
        </div>
      ))}
    </Cartao>
  )
}

const PILULA: Record<string, string> = { V: 'bg-[#16a34a]', E: 'bg-[#9ca3af] text-[#111]', D: 'bg-[#dc2626]' }

export function Resultados({ time }: { time: Time }) {
  return (
    <Cartao titulo="Resultados recentes">
      {time.retrato.res.map(([adv, placar, res, liga, data, mando]) => (
        <div key={data} className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 ${linha}`}>
          <p className="m-0 text-[15px] font-semibold">
            <span className={`mr-2 inline-grid size-5 place-items-center rounded font-cond text-xs font-extrabold ${PILULA[res]}`}>
              {res}
            </span>
            {mando === 'C' ? `${time.nome} x ${adv}` : `${adv} x ${time.nome}`}
          </p>
          <b className="col-start-2 row-span-2 row-start-1 font-cond text-2xl font-extrabold italic">{placar}</b>
          <ComPontos partes={[liga, data]} className={secundario} />
        </div>
      ))}
    </Cartao>
  )
}

const ETIQUETA: Record<string, string> = {
  'Em disputa': 'bg-[#22c55e]/22 text-[#4ade80]',
  Eliminado: 'bg-[#ef4444]/22 text-[#f87171]',
}

export function Competicoes({ time }: { time: Time }) {
  return (
    <Cartao titulo="Competições">
      {time.retrato.comp.map(([nome, fase, status]) => (
        <div key={nome} className={`flex items-center justify-between gap-2.5 ${linha}`}>
          <div>
            <p className="m-0 text-[15px] font-semibold">{nome}</p>
            <span className={secundario}>{fase}</span>
          </div>
          <span className={`rounded px-2 py-[3px] text-xs font-bold tracking-[.06em] whitespace-nowrap uppercase ${ETIQUETA[status] ?? 'bg-white/8 text-[#cbd5e1]'}`}>
            {status}
          </span>
        </div>
      ))}
    </Cartao>
  )
}
