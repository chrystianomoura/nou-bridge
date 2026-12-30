import { useGols } from '../data/useGols'
import { Escudo } from './Escudo'
import { tomClaro } from './estilos'

const aviso = 'm-0 py-2 text-center text-sm font-medium text-white/60'
const cabecalho = 'px-1 pb-2 text-left text-[11.5px] font-semibold tracking-[.1em] text-white/50 uppercase'
const celula = 'border-t border-white/8 px-1 py-2 align-middle'
// Pênalti e gol contra não têm assistência: o aviso ocupa esse lugar.
const MARCA = { penalti: 'Pênalti', contra: 'Gol contra' }

// Os gols na ordem em que saíram; o escudo mostra para quem valeu cada um.
export function Gols({ liga, id, mandante, visitante }: { liga: string; id: string; mandante: number | string; visitante: number | string }) {
  const { data, isPending } = useGols(liga, id)
  if (!data) return <p className={aviso}>{isPending ? 'Buscando os gols…' : 'Não foi possível buscar os gols.'}</p>
  return (
    <>
      {data.gols.length > 0 && (
        <table className="w-full border-collapse leading-tight">
          <thead>
            <tr>
              <th className={cabecalho}>Min</th>
              <th className={cabecalho}>
                <span className="sr-only">Time</span>
              </th>
              <th className={cabecalho}>Gol</th>
              <th className={cabecalho}>Assistência</th>
            </tr>
          </thead>
          <tbody>
            {data.gols.map((g, i) => (
              <tr key={i}>
                <td className={`${celula} font-cond text-[17px] font-extrabold whitespace-nowrap italic md:text-[15px] ${tomClaro}`}>{g.minuto}</td>
                <td className={celula}>
                  <Escudo id={g.casa ? mandante : visitante} escuro className="block size-[22px] object-contain md:size-[18px]" />
                </td>
                <td className={`${celula} text-[14px] font-semibold md:text-[12.5px]`}>
                  {g.autor}
                </td>
                <td className={`${celula} text-[13px] font-medium text-white/65 md:text-[12px]`}>{g.tipo ? MARCA[g.tipo] : (g.assistencia ?? '–')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!data.gols.length && data.completo && <p className={aviso}>Sem gols.</p>}
      {!data.completo && <p className={aviso}>A ESPN ainda não informou todos os gols.</p>}
    </>
  )
}
