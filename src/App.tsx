import { useEffect, useState } from 'react'
import { Clube, Jogos, Noticias, Temporada } from './components/Abas'
import { Campanha, Competicoes, ProximosJogos, Resultados } from './components/Cartoes'
import { Competicao } from './components/Competicao'
import { Elenco } from './components/Elenco'
import { Feed } from './components/Feed'
import { InfoClube } from './components/InfoClube'
import { Nav } from './components/Nav'
import { ProximoJogo } from './components/ProximoJogo'
import { TIMES, type Aba, type TeamId } from './data/mock'

function timeSalvo(): TeamId {
  return localStorage.getItem('time') === 'bar' ? 'bar' : 'che'
}

export default function App() {
  const [timeId, setTimeId] = useState<TeamId>(timeSalvo)
  const [aba, setAba] = useState<Aba>('Notícias')
  const time = TIMES[timeId]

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
        <div className="flex flex-col gap-[18px] [&>:last-child]:flex-1">
          <ProximoJogo time={time} />
          <Campanha time={time} />
          <ProximosJogos time={time} />
          <Resultados time={time} />
          <Competicoes time={time} />
        </div>
        {/* A altura vem das colunas laterais; as notícias rolam por dentro. */}
        <div className="relative">
          <div className="absolute inset-0 flex flex-col gap-[18px]">
            <Feed noticias={time.noticias} />
            <Elenco key={time.id} time={time} />
          </div>
        </div>
        {/* Abaixo de 1280px a coluna da direita desce e ocupa a largura toda. */}
        <div className="col-span-2 grid grid-cols-2 gap-[18px] xl:col-span-1 xl:flex xl:flex-col">
          <Competicao key={time.id} time={time} />
          <InfoClube key={`clube-${time.id}`} time={time} />
        </div>
      </main>

      {/* iPhone: uma coluna por aba. */}
      <main className="grid grid-cols-1 gap-3.5 px-3.5 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+100px)] leading-[normal] md:hidden">
        {aba === 'Notícias' && <Noticias time={time} />}
        {aba === 'Jogos' && <Jogos time={time} />}
        {aba === 'Temporada' && <Temporada time={time} />}
        {aba === 'Clube' && <Clube time={time} />}
      </main>
    </>
  )
}
