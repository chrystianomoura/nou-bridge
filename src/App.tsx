import { useEffect, useState } from 'react'
import { Clube, Jogos, Temporada } from './components/Abas'
import { Campanha, Competicoes, ProximosJogos, Resultados } from './components/Cartoes'
import { Competicao } from './components/Competicao'
import { Elenco } from './components/Elenco'
import { Feed } from './components/Feed'
import { InfoClube } from './components/InfoClube'
import { Nav } from './components/Nav'
import { ProximoJogo } from './components/ProximoJogo'
import { SemDados } from './components/SemDados'
import { TIMES, type Aba, type TeamId } from './data/mock'
import { useDados } from './data/useDados'

function timeSalvo(): TeamId {
  return localStorage.getItem('time') === 'bar' ? 'bar' : 'che'
}

export default function App() {
  const [timeId, setTimeId] = useState<TeamId>(timeSalvo)
  const [aba, setAba] = useState<Aba>('Notícias')
  const clube = TIMES[timeId]
  const dados = useDados(timeId)
  // Numa falha depois de já ter carregado, os dados anteriores continuam na tela.
  const time = dados.data && { ...clube, retrato: dados.data }
  const semDados = { erro: dados.isError, onTentar: () => void dados.refetch() }

  // O tema inteiro troca pelo atributo data-team no <html> (ver index.css).
  useEffect(() => {
    document.documentElement.dataset.team = timeId
    localStorage.setItem('time', timeId)
  }, [timeId])

  return (
    <>
      <Nav
        timeId={timeId}
        aba={aba}
        onAba={setAba}
        onTrocarTime={setTimeId}
      />
      {/* Mac: tudo numa tela só, sem abas. */}
      <main className="mx-auto hidden max-w-[1480px] grid-cols-[310px_minmax(0,1fr)] gap-5 px-9 pb-12 leading-[normal] md:grid xl:grid-cols-[310px_minmax(0,1fr)_320px]">
        {time ? (
          <>
            <div className="flex flex-col gap-[18px] [&>:last-child]:flex-1">
              <ProximoJogo time={time} />
              <Campanha time={time} />
              <ProximosJogos time={time} />
              <Resultados key={`res-${time.id}`} time={time} />
              <Competicoes time={time} />
            </div>
            {/* A altura vem das colunas laterais; as notícias rolam por dentro. */}
            <div className="relative">
              <div className="absolute inset-0 flex flex-col gap-[18px]">
                <Feed time={time.id} />
                <Elenco key={time.id} time={time} />
              </div>
            </div>
            {/* Abaixo de 1280px a coluna da direita desce e ocupa a largura toda. */}
            <div className="col-span-2 grid grid-cols-2 gap-[18px] xl:col-span-1 xl:flex xl:flex-col">
              <Competicao key={time.id} time={time} />
              <InfoClube key={`clube-${time.id}`} time={time} />
            </div>
          </>
        ) : (
          <SemDados {...semDados} className="col-span-full" />
        )}
      </main>

      {/* iPhone: uma coluna por aba. As notícias não dependem dos jogos. */}
      <main className="grid grid-cols-1 gap-3.5 px-3.5 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+100px)] leading-[normal] md:hidden">
        {aba === 'Notícias' ? (
          <Feed time={clube.id} />
        ) : !time ? (
          <SemDados {...semDados} />
        ) : (
          <>
            {aba === 'Jogos' && <Jogos time={time} />}
            {aba === 'Temporada' && <Temporada time={time} />}
            {aba === 'Clube' && <Clube time={time} />}
          </>
        )}
      </main>
    </>
  )
}
