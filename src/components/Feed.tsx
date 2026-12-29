import type { Noticia } from '../data/mock'
import { tomClaro } from './estilos'
import { Ponto } from './Ponto'

// Lido/não lido entra junto com as notícias reais (ver AGENTS.md).
export function Feed({ noticias }: { noticias: Noticia[] }) {
  return (
    <section className="flex min-h-0 flex-col rounded-[14px] border border-white/8 bg-panel p-5 md:flex-1">
      <h3 className="mt-0 mb-2.5 flex items-center justify-center gap-3 border-b border-white/12 pb-4 font-cond text-2xl font-extrabold tracking-[.06em] uppercase italic">
        <span className="pulsar size-2.5 flex-none rounded-full bg-[#ff3347]" />
        Últimas notícias
      </h3>
      <div className="flex min-h-0 flex-col [scrollbar-color:#ffffff30_transparent] [scrollbar-width:thin] md:-mr-2 md:flex-1 md:overflow-auto md:pr-2">
        {noticias.map((n) => (
          <article key={n.titulo} className="flex flex-[1_0_auto] flex-col justify-center border-b border-white/7 py-5 text-center last:border-b-0 md:px-5">
            <span className="flex items-center justify-center gap-2.5 text-[13px] font-semibold tracking-[.08em] uppercase">
              <b className={tomClaro}>{n.fonte}</b>
              <Ponto />
              <span className="text-[13.5px] font-medium tracking-[.02em] text-white/70 normal-case">{n.quando}</span>
            </span>
            <p className="mt-[5px] mb-0 text-lg leading-[1.25] font-semibold md:text-[21px]">{n.titulo}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
