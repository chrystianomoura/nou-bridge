import type { Time } from '../data/mock'
import { Escudo } from './Escudo'
import { tomClaro } from './estilos'

export function ProximoJogo({ time }: { time: Time }) {
  const r = time.retrato
  const jogo = r.prox[0]
  // Sem jogo marcado (fim de temporada), o cartão não aparece.
  if (!jogo) return null
  // Convenção do futebol: o mandante fica à esquerda, o visitante à direita.
  const emCasa = jogo.casa === 'C'
  const meu = { id: r.meId, nome: time.nome }
  const adversario = { id: jogo.advId, nome: jogo.adv }
  const [mandante, visitante] = emCasa ? [meu, adversario] : [adversario, meu]
  // Os números são da competição do próximo jogo; sem dados dela, ficam os da liga.
  const comp = r.competicoes.find((c) => c.nome === jogo.liga) ?? r.competicoes[0]
  const linha = comp?.mata ? undefined : comp?.tabela?.find((l) => l.id === String(r.meId))
  const artilheiro = comp?.artilheiros[0]
  const assistente = comp?.assistencias[0]
  return (
    <section className="overflow-hidden rounded-[14px] border border-white/8 bg-panel">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-1.5 px-2 py-2.5">
        <Lado {...mandante} />
        <div className="flex items-center">
          <div className="rounded-[10px] border border-white/18 bg-white/5 p-2 text-center">
            {jogo.hora ? (
              <b className="block font-cond text-[38px] leading-none font-extrabold italic">{jogo.hora}</b>
            ) : (
              <b className="block font-cond text-lg leading-tight font-extrabold uppercase italic">
                Hora a<br />definir
              </b>
            )}
            <small className={`mt-1.5 block border-t border-white/15 pt-1.5 text-xs font-semibold tracking-[.06em] ${tomClaro}`}>
              {jogo.dia} {jogo.data}
            </small>
          </div>
        </div>
        <Lado {...visitante} />
      </div>

      <div className="mx-2.5 mt-1 mb-3 rounded-xl border border-white/18 bg-white/5 px-3 py-2.5 text-center text-[13px] font-semibold tracking-[.06em] uppercase">
        <span className={tomClaro}>Próximo jogo:</span> {jogo.liga}
        {jogo.est && (
          <span className="mt-1 block">
            <span className={tomClaro}>Local:</span> {jogo.est}
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-px bg-white/8">
        {linha ? (
          <Destaque cor="#fbbf24" rotulo="Posição" valor={`${linha.pos}º`} sub={`${linha.pontos} pts`} />
        ) : (
          // Copa e mata-mata não têm posição: mostra a fase.
          <Destaque cor="#fbbf24" rotulo="Fase" valor={comp?.mata ?? comp?.status[1] ?? '–'} texto />
        )}
        <Destaque cor="#4ade80" rotulo="Gols" valor={String(artilheiro?.total ?? '–')} sub={artilheiro?.nome} />
        <Destaque cor="#38bdf8" rotulo="Assistências" valor={String(assistente?.total ?? '–')} sub={assistente?.nome} />
      </div>
    </section>
  )
}

function Lado({ id, nome }: { id: number | string; nome: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-1 pt-3.5 pb-1.5 text-center">
      <Escudo id={id} className="size-[84px] object-contain drop-shadow-[0_4px_10px_#0007]" />
      <p className="mt-2 mb-0 font-cond text-[15px] leading-none font-extrabold uppercase italic">{nome}</p>
    </div>
  )
}

function Destaque({
  cor,
  rotulo,
  valor,
  sub,
  texto = false,
}: {
  cor: string
  rotulo: string
  valor: string | number
  sub?: string
  texto?: boolean // valor por extenso, em letra menor
}) {
  return (
    <div
      className="border-t-[3px] px-1.5 py-3 text-center"
      style={{ borderColor: cor, background: `color-mix(in srgb, ${cor} 9%, var(--p))` }}
    >
      <span className="block text-xs font-semibold tracking-[.04em] uppercase">{rotulo}</span>
      <b
        className={`my-1 block font-cond font-extrabold uppercase italic ${texto ? 'text-lg leading-tight' : 'text-[30px] leading-none'}`}
        style={{ color: cor }}
      >
        {valor}
      </b>
      <span className="block text-[13px] font-semibold" style={{ color: `color-mix(in srgb, ${cor} 55%, #fff)` }}>
        {sub}
      </span>
    </div>
  )
}
