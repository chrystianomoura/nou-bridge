import { useLayoutEffect, useRef, useState } from 'react'
import type { Fase, Lider, Time, Torneio } from '../data/mock'
import { tomClaro } from './estilos'
import { Escudo } from './Escudo'
import { Foto } from './Foto'

const botao =
  'size-9 flex-none cursor-pointer rounded-[10px] border border-white/18 bg-white/5 text-[22px] leading-none font-bold hover:bg-c/45'
const titulo = `mt-0 mb-2 text-center font-cond text-[17px] font-extrabold tracking-[.06em] uppercase italic ${tomClaro}`
const colunas = 'grid grid-cols-[26px_1fr_44px_52px] items-center gap-0.5 px-1.5'

// Seletor de competição: classificação ou chaveamento, artilheiros e assistências.
export function Competicao({ time }: { time: Time }) {
  const torneios = time.retrato.competicoes
  const [i, setI] = useState(0)
  const c = torneios[i] ?? torneios[0]
  const trocar = (n: number) => setI((i + n + torneios.length) % torneios.length)
  // Entressafra: sem competição com jogos, o cartão não aparece.
  if (!c) return null

  return (
    <section className="self-start overflow-hidden rounded-[14px] border border-white/8 bg-panel xl:self-stretch">
      <div className="flex items-center justify-between gap-2 border-b border-c/45 bg-c/18 px-3 py-3.5">
        <button onClick={() => trocar(-1)} aria-label="Competição anterior" className={botao}>‹</button>
        <div className="flex-1 text-center">
          <h3 className="m-0 font-cond text-2xl font-extrabold tracking-[.06em] uppercase italic">{c.nome}</h3>
          <div className="mt-1.5 flex justify-center gap-1.5">
            {torneios.map((t, n) => (
              <i key={t.nome} className={`size-[7px] rounded-full ${n === i ? 'bg-[color-mix(in_srgb,var(--c2)_55%,#fff)]' : 'bg-white/25'}`} />
            ))}
          </div>
        </div>
        <button onClick={() => trocar(1)} aria-label="Próxima competição" className={botao}>›</button>
      </div>

      <div className="px-4 pt-4 pb-3">
        {/* Champions no mata-mata mostra os confrontos e, abaixo, a tabela da primeira fase. */}
        {(!c.tabela || c.mata) && (
          <>
            <h4 className={titulo}>Chaveamento</h4>
            <Chaveamento torneio={c} time={time} />
          </>
        )}
        {c.tabela && (
          <>
            <h4 className={`${titulo} ${c.mata ? 'mt-4' : ''}`}>Classificação</h4>
            <Tabela key={c.nome} linhas={c.tabela} meu={time.nome} />
          </>
        )}
      </div>
      <Lideres titulo="Artilheiros" lista={c.artilheiros} vazio="Ainda sem gols" />
      <Lideres titulo="Assistências" lista={c.assistencias} vazio="Ainda sem assistências" />
    </section>
  )
}

function Tabela({ linhas, meu }: { linhas: NonNullable<Torneio['tabela']>; meu: string }) {
  const caixa = useRef<HTMLDivElement>(null)
  const minha = useRef<HTMLDivElement>(null)

  // Abre a tabela já com o meu time no meio.
  useLayoutEffect(() => {
    const c = caixa.current
    const l = minha.current
    const anterior = l?.previousElementSibling as HTMLElement | null
    if (!c || !l || !anterior) return
    // A linha presa (sticky) muda de offsetTop; a posição real vem da linha de cima.
    c.scrollTop = anterior.offsetTop + anterior.offsetHeight - c.clientHeight / 2 + l.clientHeight / 2
  }, [])

  return (
    <div ref={caixa} className="relative h-[340px] overflow-y-auto overscroll-contain [scrollbar-width:none]">
      <div className={`sticky top-0 z-10 bg-panel pt-[9px] pb-1.5 text-xs font-semibold tracking-[.06em] uppercase ${colunas} ${tomClaro}`}>
        <span />
        <span>Time</span>
        <span className="text-center">J</span>
        <span className="text-center">Pts</span>
      </div>
      {linhas.map((l, n) => {
        const meuTime = l.nome === meu
        return (
          // A linha do meu time usa a cor cheia e fica presa na tabela ao rolar.
          <div
            key={l.nome}
            ref={meuTime ? minha : undefined}
            className={`rounded-md py-[9px] font-semibold ${colunas} ${
              meuTime
                ? 'sticky top-[31px] bottom-0 z-[5] bg-c'
                : n % 2
                  ? 'bg-c/11'
                  : ''
            }`}
          >
            <b className={`text-center text-base ${meuTime ? '' : tomClaro}`}>{l.pos}</b>
          <span className="flex min-w-0 items-center gap-2.5">
            <Escudo id={l.id} escuro className="size-6 flex-none object-contain" />
            <span className="truncate">{l.nome}</span>
          </span>
          <span className="text-center font-medium">{l.jogos}</span>
          <b className="text-center text-base">{l.pontos}</b>
          </div>
        )
      })}
    </div>
  )
}

function Chaveamento({ torneio, time }: { torneio: Torneio; time: Time }) {
  const [estado, fase] = torneio.status
  const eliminado = estado === 'Eliminado'
  // "na semifinal", "nas quartas de final", "nos 16 avos de final".
  const em = /^(Oitavas|Quartas)/.test(fase) ? 'nas' : fase?.startsWith('16') ? 'nos' : 'na'
  const bom = estado === 'Em disputa' || estado === 'Classificado' || estado === 'Campeão'
  return (
    <div className="flex flex-col gap-2.5 px-0.5 py-1">
      {torneio.fases.map((f) => (
        <Confronto key={f.f + f.data} fase={f} time={time} />
      ))}
      <span
        className={`self-center rounded-full px-4 py-1.5 text-[13px] font-bold tracking-[.06em] uppercase ${
          eliminado ? 'bg-[#ef4444]/15 text-[#f87171]' : bom ? 'bg-[#22c55e]/15 text-[#4ade80]' : 'bg-white/8'
        }`}
      >
        {eliminado ? `Eliminado ${em} ${fase.toLowerCase()}` : estado}
      </span>
    </div>
  )
}

// Mandante à esquerda, visitante à direita.
function Confronto({ fase: f, time }: { fase: Fase; time: Time }) {
  const emCasa = f.casa === 'C'
  const meu = { id: String(time.retrato.meId), nome: time.nome }
  const adversario = { id: String(f.advId), nome: f.adv }
  const [mandante, visitante] = emCasa ? [meu, adversario] : [adversario, meu]
  const escudo = (id: string) => <Escudo id={id} escuro className="size-[38px] object-contain" />

  return (
    <div className="rounded-xl border border-white/7 bg-[color-mix(in_srgb,var(--p)_85%,#000)] px-3 pt-3 pb-2.5 text-center">
      <small className={`mb-1.5 block text-[12.5px] font-bold tracking-[.08em] uppercase ${tomClaro}`}>{f.f}</small>
      <div className="flex items-center justify-center gap-[18px]">
        {escudo(mandante.id)}
        <b className="min-w-16 text-2xl whitespace-nowrap">{f.pl || 'x'}</b>
        {escudo(visitante.id)}
      </div>
      <p className="mt-1.5 mb-0 text-sm font-semibold">
        {mandante.nome} x {visitante.nome}
      </p>
      {(f.pen || !f.r) && <span className="mt-1 block text-[13px] font-medium text-white/70">{f.pen || f.data}</span>}
    </div>
  )
}

function Lideres({ titulo: nome, lista, vazio }: { titulo: string; lista: Lider[]; vazio: string }) {
  return (
    <div className="border-t border-white/12 px-4 pt-4 pb-3">
      <h4 className={titulo}>{nome}</h4>
      {lista.length === 0 && <p className="m-0 px-2 py-4 text-center text-[15px] font-medium text-white/70">{vazio}</p>}
      {lista.map((l) => (
        <div key={l.nome} className="flex items-center gap-3.5 border-b border-white/6 px-1.5 py-2.5 text-[19px] font-semibold last:border-b-0">
          <Foto nome={l.nome} foto={l.foto} className="size-[60px]" />
          <span className="flex-1">{l.nome}</span>
          <b className="text-2xl font-semibold text-white/85">{l.total}</b>
        </div>
      ))}
    </div>
  )
}
