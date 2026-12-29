import { useEffect, useRef } from 'react'
import { ABAS, type Aba } from '../data/mock'

// Ícones de linha das três primeiras abas; a do Clube usa o escudo do time escolhido.
const ICONES: Record<Exclude<Aba, 'Clube'>, string> = {
  Notícias: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-3 2M7.5 9h6M7.5 12.5h6M7.5 16h4',
  Jogos:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l3.8 2.8-1.5 4.4H9.7L8.2 10.8zM12 3v5M20.5 9.2l-4.7 1.6M17.3 19.3l-3-4.1M6.7 19.3l3-4.1M3.5 9.2l4.7 1.6',
  Temporada:
    'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 20h8',
}

interface Props {
  aba: Aba
  onAba: (a: Aba) => void
  escudo: string
}

// Barra do iPhone, em vidro: só ícones, e a aba ativa se abre para mostrar o nome.
export function BarraAbas({ aba, onAba, escudo }: Props) {
  const barra = useRef<HTMLElement>(null)
  const gota = useRef<HTMLSpanElement>(null)

  // A "gota" acompanha a aba ativa, inclusive enquanto a largura dos botões anima.
  useEffect(() => {
    const botoes = barra.current!.querySelectorAll('button')
    const posicionar = () => {
      const ativa = barra.current!.querySelector<HTMLElement>('[aria-selected=true]')!
      gota.current!.style.width = `${ativa.offsetWidth}px`
      gota.current!.style.translate = `${ativa.offsetLeft}px 0`
    }
    const observador = new ResizeObserver(posicionar)
    botoes.forEach((b) => observador.observe(b))
    posicionar()
    return () => observador.disconnect()
  }, [aba])

  return (
    <nav
      ref={barra}
      role="tablist"
      className="vidro fixed bottom-[calc(env(safe-area-inset-bottom)+10px)] left-1/2 z-20 flex w-max max-w-[calc(100vw-24px)] -translate-x-1/2 rounded-full p-[5px] md:hidden"
    >
      <span ref={gota} aria-hidden className="gota pointer-events-none absolute inset-y-[5px] left-0 rounded-full" />
      {ABAS.map((a) => {
        const ativa = a === aba
        return (
          <button
            key={a}
            role="tab"
            aria-selected={ativa}
            aria-label={a}
            onClick={() => onAba(a)}
            className={`relative flex h-[46px] cursor-pointer items-center justify-center overflow-hidden rounded-full font-cond font-bold tracking-[.06em] whitespace-nowrap uppercase transition-[width,color,scale] duration-350 [-webkit-tap-highlight-color:transparent] active:scale-94 ${
              ativa ? 'w-[146px] gap-2 text-white' : 'w-14 text-white/68'
            }`}
          >
            {a === 'Clube' ? (
              <img src={escudo} alt="" className="size-[26px] flex-none object-contain" />
            ) : (
              <svg viewBox="0 0 24 24" className="size-[22px] flex-none" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={ICONES[a]} />
              </svg>
            )}
            {ativa && <span className="text-[13px]">{a}</span>}
          </button>
        )
      })}
    </nav>
  )
}
