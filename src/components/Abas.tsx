import type { Time } from '../data/mock'
import { Campanha, Competicoes, ProximosJogos, Resultados } from './Cartoes'
import { Competicao } from './Competicao'
import { Elenco } from './Elenco'
import { Feed } from './Feed'
import { InfoClube } from './InfoClube'
import { Painel } from './Painel'
import { ProximoJogo } from './ProximoJogo'

export function Noticias({ time }: { time: Time }) {
  return (
    <>
      <ProximoJogo time={time} />
      <Feed noticias={time.noticias} />
    </>
  )
}

export function Jogos({ time }: { time: Time }) {
  return (
    <>
      <ProximosJogos time={time} />
      <Resultados time={time} />
      <Painel titulo="Ao vivo">
        <p className="m-0 opacity-60">Nenhum jogo agora. O placar ao vivo entra numa etapa futura.</p>
      </Painel>
    </>
  )
}

export function Temporada({ time }: { time: Time }) {
  return (
    <>
      <Campanha time={time} />
      <Competicoes time={time} />
      <Elenco key={time.id} time={time} />
      <Competicao key={`comp-${time.id}`} time={time} />
    </>
  )
}

export function Clube({ time }: { time: Time }) {
  return <InfoClube key={time.id} time={time} />
}
