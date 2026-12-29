import type { ReactNode } from 'react'
import type { Time } from '../data/mock'
import { tomClaro } from './estilos'
import { ComPontos } from './Ponto'

// No iPhone os tamanhos acompanham a largura da tela (mínimo para o SE, máximo nos maiores).
// No Mac, as colunas são estreitas e ficam com os tamanhos de sempre.
const linha = 'border-b border-white/6 py-[clamp(12px,3.7vw,14px)] last:border-b-0 md:py-[11px]'
const secundario = `text-[clamp(12.5px,3.6vw,14px)] font-medium tracking-[.07em] uppercase max-[359px]:tracking-[.02em] md:text-[12.5px] ${tomClaro}`
const nomeJogo = 'm-0 text-[clamp(16px,4.6vw,18px)] font-semibold md:text-[15px]'

function Cartao({ titulo, sub, children }: { titulo: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-[14px] border border-white/8 bg-panel p-5 max-[359px]:px-3">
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
          <div key={rotulo} className="flex items-baseline justify-between gap-2.5 border-b border-white/6 py-[clamp(11px,3.2vw,12px)] text-[clamp(16px,4.4vw,17px)] font-semibold last:border-b-0 md:py-2.5 md:text-[15px]">
            <span>{rotulo}</span>
            <b className="font-cond text-[clamp(23px,6.6vw,26px)] font-extrabold text-c2 italic md:text-[22px]">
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
          <p className={nomeJogo}>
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
          <p className={nomeJogo}>
            <span className={`mr-2 inline-grid size-[clamp(22px,6.2vw,24px)] place-items-center rounded align-[-4px] font-cond text-sm font-extrabold md:size-5 md:align-baseline md:text-xs ${PILULA[res]}`}>
              {res}
            </span>
            {mando === 'C' ? `${time.nome} x ${adv}` : `${adv} x ${time.nome}`}
          </p>
          <b className="col-start-2 row-span-2 row-start-1 font-cond text-[clamp(26px,7.7vw,30px)] font-extrabold italic md:text-2xl">{placar}</b>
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
            <p className={nomeJogo}>{nome}</p>
            <span className={secundario}>{fase}</span>
          </div>
          <span className={`rounded px-2 py-[3px] text-[clamp(12px,3.4vw,13px)] font-bold md:text-xs tracking-[.06em] whitespace-nowrap uppercase ${ETIQUETA[status] ?? 'bg-white/8 text-[#cbd5e1]'}`}>
            {status}
          </span>
        </div>
      ))}
    </Cartao>
  )
}
