import { memo, useEffect, useRef, useState } from 'react'
import type { Time } from '../data/mock'
import { Foto } from './Foto'

type Jogador = Time['retrato']['elenco'][number]

const seta =
  'size-[34px] cursor-pointer rounded-[10px] border border-white/18 bg-white/5 text-[22px] leading-none font-bold enabled:hover:bg-c/45 disabled:cursor-default disabled:opacity-30'

export function Elenco({ time }: { time: Time }) {
  const trilho = useRef<HTMLDivElement>(null)
  const [pontas, setPontas] = useState({ inicio: true, fim: false })

  function medir() {
    const e = trilho.current
    if (!e) return
    const inicio = e.scrollLeft < 4
    const fim = e.scrollLeft + e.clientWidth >= e.scrollWidth - 4
    // Chamado a cada passo da rolagem: só redesenha quando uma seta muda.
    setPontas((p) => (p.inicio === inicio && p.fim === fim ? p : { inicio, fim }))
  }

  useEffect(() => {
    const observador = new ResizeObserver(medir)
    if (trilho.current) observador.observe(trilho.current)
    return () => observador.disconnect()
  }, [])

  const rolar = (sentido: number) => {
    const e = trilho.current
    e?.scrollBy({ left: sentido * (e.clientWidth + 10), behavior: 'smooth' })
  }

  return (
    <section className="min-w-0 rounded-[14px] border border-white/8 bg-panel p-5">
      <div className="relative mb-3">
        <h3 className="m-0 text-center font-cond text-2xl font-extrabold tracking-[.06em] uppercase italic">Elenco</h3>
        <div className="absolute top-1/2 right-0 flex -translate-y-1/2 gap-1.5">
          <button onClick={() => rolar(-1)} disabled={pontas.inicio} aria-label="Jogadores anteriores" className={seta}>
            ‹
          </button>
          <button onClick={() => rolar(1)} disabled={pontas.fim} aria-label="Próximos jogadores" className={seta}>
            ›
          </button>
        </div>
      </div>

      <div
        ref={trilho}
        onScroll={medir}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
      >
        {time.retrato.elenco.map((j) => (
          <Carta key={j.nome} jogador={j} />
        ))}
      </div>
    </section>
  )
}

const Carta = memo(function Carta({ jogador }: { jogador: Jogador }) {
  return (
    <div className="flex min-w-0 flex-[0_0_calc((100%-20px)/3)] flex-col items-center max-[359px]:flex-[0_0_calc((100%-10px)/2)] snap-start rounded-[10px] border border-white/6 bg-[color-mix(in_srgb,var(--p)_85%,#000)] px-1.5 pt-3.5 pb-3 text-center md:flex-[0_0_calc((100%-40px)/5)]">
      <Foto nome={jogador.nome} foto={jogador.foto} carregar="eager" semSombra className="mx-auto mb-2.5 size-[84px]" />
      <b className="block font-cond text-[clamp(26px,7.7vw,30px)] leading-none font-extrabold text-c2 italic md:text-[26px]">{jogador.numero ?? '–'}</b>
      {/* Sempre duas linhas reservadas: as etiquetas de posição ficam alinhadas. */}
      <p className="mt-[3px] mb-0.5 flex min-h-[2lh] items-center justify-center text-[clamp(12px,3.8vw,15px)] leading-[1.15] font-semibold text-balance md:text-[13px]">
        {jogador.nome}
      </p>
      {/* mt-auto: as cartas têm todas a mesma altura, então as etiquetas se alinham pelo pé. */}
      <span className="mt-auto pt-2">
      <span className="inline-block rounded-full border border-c/60 bg-c/35 px-[clamp(8px,2.8vw,12px)] py-1 text-[clamp(12px,3.6vw,13.5px)] font-semibold md:px-3 md:text-[12.5px] tracking-[.04em]">
        {jogador.posicao}
      </span>
      </span>
    </div>
  )
})
