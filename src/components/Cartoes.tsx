import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Time } from '../data/mock'
import { tomClaro } from './estilos'
import { Escudo } from './Escudo'
import { Gols } from './Gols'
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
      {time.retrato.prox.map(({ adv, liga, casa, dia, data, hora }) => (
        <div key={data + hora} className={`text-center ${linha}`}>
          <p className={nomeJogo}>
            {casa === 'C' ? `${time.nome} x ${adv}` : `${adv} x ${time.nome}`}
          </p>
          <ComPontos partes={[liga, `${dia} ${data}`, hora ?? 'Hora a definir']} className={`mt-1.5 justify-center ${secundario}`} />
        </div>
      ))}
    </Cartao>
  )
}

const RESULTADO: Record<string, { nome: string; cor: string }> = {
  V: { nome: 'Vitória', cor: 'text-[#4ade80]' },
  E: { nome: 'Empate', cor: 'text-[#cbd5e1]' },
  D: { nome: 'Derrota', cor: 'text-[#f87171]' },
}

function Fio({ invertido = false }: { invertido?: boolean }) {
  return <span aria-hidden className={`h-px flex-1 from-transparent to-white/20 ${invertido ? 'bg-linear-to-l' : 'bg-linear-to-r'}`} />
}

export function Resultados({ time }: { time: Time }) {
  const [aberto, setAberto] = useState<string | null>(null)
  // No Mac, a lista guarda a altura que tinha fechada e rola por dentro: assim o
  // cartão não cresce e as colunas ao lado (notícias e elenco) não se mexem.
  // A barra de rolagem fica escondida: visível, ela estreitava a lista e empurrava tudo para o lado.
  const lista = useRef<HTMLDivElement>(null)
  const linhaAberta = useRef<HTMLDivElement>(null)
  const [altura, setAltura] = useState(0)

  const alternar = (id: string) => {
    if (aberto === null) setAltura(lista.current?.offsetHeight ?? 0)
    setAberto(aberto === id ? null : id)
  }

  // Leva o jogo aberto para o alto da lista, de novo quando os gols chegam e a linha cresce.
  useLayoutEffect(() => {
    const caixa = lista.current
    const aqui = linhaAberta.current
    if (!caixa || !aqui) return
    const observador = new ResizeObserver(() => (caixa.scrollTop = aqui.offsetTop))
    observador.observe(aqui)
    return () => observador.disconnect()
  }, [aberto])

  return (
    <Cartao titulo="Resultados recentes">
      <div
        ref={lista}
        style={{ '--altura': `${altura}px` } as CSSProperties}
        className={`relative ${aberto ? 'md:h-(--altura) md:overflow-y-auto md:overscroll-contain md:[scrollbar-width:none]' : ''}`}
      >
      {time.retrato.res.map(([adv, placar, res, liga, data, mando, codigo, id, advId]) => {
        const aqui = id !== undefined && aberto === id
        const meu = { id: time.meId, nome: time.nome }
        const adversario = { id: advId, nome: adv }
        const [mandante, visitante] = mando === 'C' ? [meu, adversario] : [adversario, meu]
        return (
          <div key={id ?? data} ref={aqui ? linhaAberta : undefined} className="py-[clamp(12px,3.7vw,14px)] md:py-[11px]">
            {/* A linha inteira é o botão: abre e fecha os gols. */}
            <button
              type="button"
              onClick={() => alternar(id)}
              aria-expanded={aqui}
              className="block w-full cursor-pointer border-0 bg-transparent p-0"
            >
              {/* Competição e data entre dois fios. */}
              <span className="mb-3 flex items-center gap-2.5">
                <Fio />
                <ComPontos partes={[liga, data]} className={`${secundario} justify-center`} />
                <Fio invertido />
              </span>
              {/* Como na TV: mandante à esquerda, placar no meio, nome embaixo do escudo. */}
              <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                <Lado {...mandante} />
                <span className="flex flex-col items-center gap-1">
                  <b className="font-cond text-[clamp(28px,8.2vw,32px)] font-extrabold whitespace-nowrap italic md:text-[26px]">{placar}</b>
                  <span className={`text-[11.5px] font-bold tracking-[.12em] uppercase ${RESULTADO[res]?.cor ?? ''}`}>{RESULTADO[res]?.nome}</span>
                </span>
                <Lado {...visitante} />
              </span>
              {/* Seta: aponta para baixo fechado e para cima aberto. */}
              <span aria-hidden className={`mx-auto mt-2.5 block size-[9px] border-r-2 border-b-2 border-white/55 ${aqui ? 'translate-y-[3px] rotate-[225deg]' : 'rotate-45'}`} />
            </button>
            {aqui && (
              <div className="mt-3 rounded-lg bg-[color-mix(in_srgb,var(--p)_85%,#000)] px-3 py-3">
                <Gols
                  liga={codigo}
                  id={id}
                  mandante={mandante.id}
                  visitante={visitante.id}
                />
              </div>
            )}
          </div>
        )
      })}
      </div>
    </Cartao>
  )
}

function Lado({ id, nome }: { id: number | string; nome: string }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-1.5">
      <Escudo id={id} escuro className="size-10 object-contain md:size-[34px]" />
      <span className="text-center text-[clamp(14px,4vw,15px)] leading-tight font-semibold md:text-[13px]">{nome}</span>
    </span>
  )
}

const ETIQUETA: Record<string, string> = {
  'Em disputa': 'bg-[#22c55e]/22 text-[#4ade80]',
  Classificado: 'bg-[#22c55e]/22 text-[#4ade80]',
  Campeão: 'bg-[#fbbf24]/22 text-[#fbbf24]',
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
