import type { Time } from '../data/mock'

function Escudo({ sigla }: { sigla: string }) {
  return (
    <div className="clip-escudo mx-auto grid size-[76px] place-items-center bg-white font-cond text-[26px] font-extrabold text-bg italic md:size-[116px] md:text-[38px]">
      {sigla}
    </div>
  )
}

export function ProximoJogo({ time }: { time: Time }) {
  return (
    <div className="relative self-start overflow-hidden rounded-[14px] border border-white/8 bg-panel">
      <div className="bug-fundo absolute inset-0" />
      <div className="relative px-2.5 py-5 text-center md:p-7">
        <div className="font-cond text-[13px] font-bold tracking-[.3em] text-c2">
          PRÓXIMO JOGO · {time.liga.toUpperCase()}
        </div>

        <div className="my-6 flex items-center justify-between md:my-[38px]">
          <div className="flex-1">
            <Escudo sigla={time.sigla} />
            <p className="mt-3 font-cond text-xl font-extrabold uppercase italic md:text-4xl">{time.nome}</p>
          </div>
          <div className="font-cond text-[50px] leading-none font-extrabold italic md:text-[82px]">
            {time.hora}
            <small className="block font-cond text-[11px] font-bold tracking-[.22em] not-italic md:text-[15px]">
              {time.dia} {time.data}
            </small>
          </div>
          <div className="flex-1">
            <Escudo sigla={time.siglaAdversario} />
            <p className="mt-3 font-cond text-xl font-extrabold uppercase italic md:text-4xl">{time.adversario}</p>
          </div>
        </div>

        <div className="font-cond text-[13px] font-bold tracking-[.3em] text-c2">
          {time.estadio.toUpperCase()} · FALTAM {time.diasFaltando} DIAS
        </div>
      </div>

      <div className="relative grid grid-cols-3 gap-px bg-white/8">
        <Destaque rotulo="Posição" valor={`${time.posicao}º`} sub={`${time.pontos} pts`} />
        <Destaque rotulo="Gols" valor={time.artilheiro.gols} sub={time.artilheiro.nome} />
        <Destaque rotulo="Assistências" valor={time.assistente.assistencias} sub={time.assistente.nome} />
      </div>
    </div>
  )
}

function Destaque({ rotulo, valor, sub }: { rotulo: string; valor: string | number; sub: string }) {
  return (
    <div className="bg-panel px-2.5 py-3 md:p-4">
      <span className="font-cond text-[10px] font-medium tracking-[.14em] uppercase opacity-65 md:text-xs">{rotulo}</span>
      <b className="block font-cond text-3xl leading-none font-extrabold italic md:text-[40px]">{valor}</b>
      <span className="font-cond text-[10px] font-medium tracking-[.14em] uppercase opacity-65 md:text-xs">{sub}</span>
    </div>
  )
}
