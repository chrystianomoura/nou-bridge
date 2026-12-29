import { ABAS, type Aba, type TeamId } from '../data/mock'

interface Props {
  timeId: TeamId
  aba: Aba
  onAba: (a: Aba) => void
  onTrocarTime: (t: TeamId) => void
}

// Ponte: Barça sempre à esquerda, Chelsea à direita; só o destaque muda de lado.
const LADOS = {
  bar: { nome: 'Barcelona', escudo: '/escudos/83-dark.png' },
  che: { nome: 'Chelsea', escudo: '/escudos/363-dark.png' },
}

export function Nav({ timeId, aba, onAba, onTrocarTime }: Props) {
  const lado = (id: TeamId) => {
    const ativo = id === timeId
    return (
      <button
        onClick={() => onTrocarTime(id)}
        aria-label={LADOS[id].nome}
        aria-pressed={ativo}
        className={`group relative grid size-16 place-items-center ${ativo ? '' : 'cursor-pointer'}`}
      >
        <img
          src={LADOS[id].escudo}
          alt=""
          className={`object-contain transition-all duration-250 ${
            ativo
              ? 'size-14'
              : 'size-10 opacity-60 grayscale-[.35] group-hover:opacity-85 group-hover:grayscale-0 group-focus-visible:opacity-85'
          }`}
        />
        {ativo && <span className="absolute -bottom-1 h-[3px] w-7 rounded-sm bg-c2" />}
      </button>
    )
  }

  return (
    <header className="px-3.5 pt-[calc(env(safe-area-inset-top)+14px)] pb-3.5">
      <div className="flex items-center justify-center gap-3.5 md:gap-7">
        {lado('bar')}
        <span className="font-cond text-lg font-extrabold tracking-[.2em] whitespace-nowrap uppercase italic md:text-2xl md:tracking-[.32em]">
          Nou Bridge
        </span>
        {lado('che')}
      </div>

      {/* Abas só no iPhone: barra fixa embaixo, acima da área segura.
          No desktop tudo vai caber numa tela só. */}
      <nav
        role="tablist"
        className="fixed inset-x-2.5 bottom-[calc(env(safe-area-inset-bottom)+10px)] z-10 flex justify-between gap-1 rounded-[14px] border border-white/10 bg-[#0b0f1bee] p-1.5 backdrop-blur-md md:hidden"
      >
        {ABAS.map((a) => (
          <button
            key={a}
            role="tab"
            aria-selected={a === aba}
            onClick={() => onAba(a)}
            className={`cursor-pointer px-1.5 py-2.5 font-cond text-xs font-bold tracking-[.06em] uppercase ${
              a === aba ? 'opacity-100 shadow-[inset_0_-3px_var(--c2)]' : 'opacity-50'
            }`}
          >
            {a}
          </button>
        ))}
      </nav>
    </header>
  )
}
