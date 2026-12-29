import type { Time } from '../data/mock'
import { Campanha, Competicoes, ProximosJogos, Resultados } from './Cartoes'
import { Competicao } from './Competicao'
import { Elenco } from './Elenco'
import { Feed } from './Feed'
import { InfoClube } from './InfoClube'
import { ProximoJogo } from './ProximoJogo'

export function Noticias({ time }: { time: Time }) {
  return <Feed time={time.id} />
}

export function Jogos({ time }: { time: Time }) {
  return (
    <>
      <ProximoJogo time={time} />
      <Campanha time={time} />
      <ProximosJogos time={time} />
      <Resultados time={time} />
    </>
  )
}

export function Temporada({ time }: { time: Time }) {
  return (
    <>
      <Competicoes time={time} />
      <Competicao key={`comp-${time.id}`} time={time} />
    </>
  )
}

export function Clube({ time }: { time: Time }) {
  return (
    <>
      <Elenco key={time.id} time={time} />
      <InfoClube key={`info-${time.id}`} time={time} />
    </>
  )
}
