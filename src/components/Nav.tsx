import { ABAS, type Aba, type Time } from '../data/mock'

interface Props {
  time: Time
  aba: Aba
  onAba: (a: Aba) => void
  onTrocarTime: () => void
}

export function Nav({ time, aba, onAba, onTrocarTime }: Props) {
  const outro = time.id === 'che' ? 'IR PRO BARÇA' : 'IR PRO CHELSEA'

  return (
    <nav className="flex items-center gap-1.5 px-3.5 pt-[calc(env(safe-area-inset-top)+16px)] pb-2.5 md:px-9 md:pt-4">
      <div className="clip-logo mr-3 bg-linear-to-r from-c to-c2 px-5 py-1 font-cond text-2xl font-extrabold italic md:mr-[18px] md:text-[30px]">
        {time.sigla}TV
      </div>

      {/* Mobile: barra fixa embaixo, acima da área segura do iPhone.
          Desktop: abas ao lado do logo. */}
      <div
        role="tablist"
        className="fixed inset-x-2.5 bottom-[calc(env(safe-area-inset-bottom)+10px)] z-10 flex justify-between gap-1 rounded-[14px] border border-white/10 bg-[#0b0f1bee] p-1.5 backdrop-blur-md md:static md:justify-start md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
      >
        {ABAS.map((a) => (
          <button
            key={a}
            role="tab"
            aria-selected={a === aba}
            onClick={() => onAba(a)}
            className={`cursor-pointer px-1.5 py-2.5 font-cond text-xs font-bold tracking-[.06em] uppercase md:px-4 md:py-[9px] md:text-[15px] md:tracking-[.14em] ${
              a === aba ? 'opacity-100 shadow-[inset_0_-3px_var(--c2)]' : 'opacity-50'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      <button
        onClick={onTrocarTime}
        className="ml-auto cursor-pointer rounded-md border border-white/12 bg-panel px-3.5 py-2.5 font-cond text-sm font-bold tracking-[.14em] md:px-[18px]"
      >
        {outro} ›
      </button>
    </nav>
  )
}
