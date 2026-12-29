import { useState } from 'react'
import type { Time } from '../data/mock'
import { tomClaro } from './estilos'

const UNIFORMES = [
  ['casa', 'Casa'],
  ['fora', 'Fora'],
  ['terceiro', 'Terceiro'],
]

// Setas do uniforme (iPhone): mesmo quadrado arredondado das do elenco, escuro para destacar na foto.
const seta =
  'absolute top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[10px] border border-white/15 bg-panel/90 shadow-[0_4px_12px_#0005] active:bg-c'

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}

export function InfoClube({ time }: { time: Time }) {
  const c = time.clube
  const [uniforme, setUniforme] = useState('casa')
  const atual = UNIFORMES.findIndex(([id]) => id === uniforme)
  const passar = (sentido: number) =>
    setUniforme(UNIFORMES[(atual + sentido + UNIFORMES.length) % UNIFORMES.length][0])
  const linhas = [
    ['Fundação', c.fundacao],
    ['Estádio', c.estadio],
    ['Localização', c.local],
    ['Presidente', c.presidente],
    ['Treinador', c.tecnico],
  ]

  return (
    <section className="flex flex-col overflow-hidden rounded-[14px] border border-white/8 bg-panel xl:flex-1">
      <h3 className="m-0 px-[18px] pt-4 pb-3 text-center font-cond text-2xl font-extrabold tracking-[.06em] uppercase italic">
        Informações do clube
      </h3>

      <div className="flex items-center justify-center gap-3 px-[18px] pt-1 pb-3.5 md:justify-start">
        <img src={`/escudos/${time.retrato.meId}.png`} alt="" className="size-[52px] flex-none object-contain drop-shadow-[0_4px_10px_#0008]" />
        <div className="min-w-0">
          <b className="block font-cond text-[clamp(17px,1.5vw,21px)] leading-[1.05] font-extrabold whitespace-nowrap uppercase italic">
            {c.nome}
          </b>
          <span className={`text-[13px] font-semibold tracking-[.08em] uppercase ${tomClaro}`}>{c.apelido}</span>
        </div>
      </div>

      <div className="relative mx-[18px] aspect-[4/5] flex-none overflow-hidden rounded-[14px] border border-[#0a0a10] bg-[#0a0a10]">
        <img src={`/uniformes/${c.pasta}/${uniforme}.jpg`} alt="Uniforme" className="absolute inset-0 size-full object-cover object-top" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[90px] bg-linear-to-b from-transparent to-black/73" />
        {/* iPhone: setas nas laterais, para os botões não ficarem atrás das abas de baixo. */}
        <div className="md:hidden">
          <span className="absolute top-2.5 right-2.5 rounded-full border border-c bg-c px-3 py-[5px] text-xs font-bold tracking-[.06em] uppercase">
            {UNIFORMES[atual][1]}
          </span>
          {/* Dão a volta: depois do terceiro vem o de casa. */}
          <button onClick={() => passar(-1)} aria-label="Uniforme anterior" className={`${seta} left-2.5`}>
            <Chevron d="M15 6l-6 6 6 6" />
          </button>
          <button onClick={() => passar(1)} aria-label="Próximo uniforme" className={`${seta} right-2.5`}>
            <Chevron d="M9 6l6 6-6 6" />
          </button>
        </div>
        <div className="absolute inset-x-0 bottom-2.5 hidden justify-center gap-1.5 md:flex">
          {UNIFORMES.map(([id, rotulo]) => (
            <button
              key={id}
              onClick={() => setUniforme(id)}
              aria-pressed={id === uniforme}
              className={`cursor-pointer rounded-full border px-3 py-[5px] text-xs font-bold tracking-[.06em] uppercase ${
                id === uniforme ? 'border-c bg-c' : 'border-white/25 bg-black/60'
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      {/* iPhone: rótulo e valor lado a lado, em duas colunas comuns a todas as linhas e centralizadas no cartão. */}
      <dl className="m-0 grid grid-cols-[1fr_auto_auto_1fr] px-5 pt-2 pb-3.5 md:block">
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} className="col-span-4 grid grid-cols-subgrid items-baseline border-b border-white/7 py-[clamp(11px,3.2vw,13px)] last:border-b-0 md:grid-cols-[104px_1fr] md:gap-x-2.5 md:py-2.5">
            <dt className={`col-start-2 pr-3 md:col-auto md:pr-0 text-[clamp(12px,3.4vw,13px)] font-semibold tracking-[.1em] uppercase md:text-xs ${tomClaro}`}>{rotulo}:</dt>
            <dd className="m-0 text-[clamp(16px,4.8vw,18px)] font-bold md:text-base md:whitespace-nowrap">{valor}</dd>
          </div>
        ))}
      </dl>

      {/* Foto do estádio: ocupa o que sobrar da coluna e some se sobrar pouco. */}
      <figure className="relative mx-[18px] my-0 min-h-0 flex-[1_1_0] [container-type:size]">
        <div className="absolute inset-x-0 top-0 bottom-[18px] overflow-hidden rounded-[14px] [@container(max-height:100px)]:hidden">
          <img src={`/estadios/${c.pasta}.jpg`} alt={c.estadio} className="size-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-b from-transparent to-black/80 px-3.5 pt-[34px] pb-2.5 font-cond text-lg font-extrabold uppercase italic">
            {c.estadio}
          </figcaption>
        </div>
      </figure>
    </section>
  )
}
