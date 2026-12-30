import { useState } from 'react'
import type { TeamId } from '../data/mock'
import { useLidas } from '../data/useLidas'
import { haQuanto, useNoticias, type Noticia } from '../data/useNoticias'
import { tomClaro } from './estilos'
import { Leitor } from './Leitor'
import { Ponto } from './Ponto'

export function Feed({ time }: { time: TeamId }) {
  const { data: noticias = [], isPending, isError } = useNoticias(time)
  const [aberta, setAberta] = useState<Noticia | null>(null)
  const [lidas, marcarLida] = useLidas()
  // Com notícias na tela, uma falha na atualização não as apaga.
  const aviso = noticias.length
    ? null
    : isPending
      ? 'Buscando notícias…'
      : isError
        ? 'Não foi possível buscar as notícias.'
        : 'Nenhuma notícia nos últimos 30 dias.'
  return (
    <section className="flex min-h-0 flex-col rounded-[14px] border border-white/8 bg-panel p-5 md:flex-1">
      <h3 className="mt-0 mb-2.5 flex items-center justify-center gap-3 border-b border-white/12 pb-4 font-cond text-2xl font-extrabold tracking-[.06em] uppercase italic">
        <span className="pulsar size-2.5 flex-none rounded-full bg-[#ff3347]" />
        Últimas notícias
      </h3>
      <div className="flex min-h-0 flex-col [scrollbar-color:#ffffff30_transparent] [scrollbar-width:thin] md:-mr-2 md:flex-1 md:overflow-auto md:pr-2">
        {aviso && <p className="my-6 text-center text-white/60">{aviso}</p>}
        {noticias.map((n) => (
          <button
            type="button"
            key={n.link}
            onClick={() => {
              marcarLida(n.link)
              setAberta(n)
            }}
            className="flex cursor-pointer flex-[1_0_auto] flex-col justify-center border-b border-white/7 py-5 text-center last:border-b-0 hover:bg-white/4 md:px-5"
          >
            <span className="flex items-center justify-center gap-2.5 text-[13px] font-semibold tracking-[.08em] uppercase">
              <b className={tomClaro}>{n.fonte}</b>
              <Ponto />
              <span className="text-[13.5px] font-medium tracking-[.02em] text-white/70 normal-case">{haQuanto(n.publicada)}</span>
              <Selo lida={lidas.has(n.link)} />
            </span>
            {/* Todas com a mesma altura: o título tem 3 linhas reservadas no iPhone e 2 no Mac. */}
            <span className={`mt-[5px] flex min-h-[3lh] items-center justify-center text-lg leading-[1.25] font-semibold md:min-h-[2lh] md:text-[21px] ${lidas.has(n.link) ? 'text-white/60' : ''}`}>
              <span className="line-clamp-3 text-balance md:line-clamp-2 md:max-w-[500px]">{n.titulo}</span>
            </span>
          </button>
        ))}
      </div>
      {aberta && <Leitor noticia={aberta} onFechar={() => setAberta(null)} />}
    </section>
  )
}

function Selo({ lida }: { lida: boolean }) {
  return (
    <em className={`rounded-[5px] border px-[7px] py-0.5 text-[11.5px] font-bold uppercase italic ${lida ? 'border-white/25 text-white/60' : 'border-c bg-c text-white'}`}>
      {lida ? 'Lida' : 'Nova'}
    </em>
  )
}
