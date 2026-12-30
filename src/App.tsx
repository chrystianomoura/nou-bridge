import { useEffect, useState } from 'react'
import { Clube, Jogos, Temporada } from './components/Abas'
import { Campanha, Competicoes, ProximosJogos, Resultados } from './components/Cartoes'
import { Competicao } from './components/Competicao'
import { Elenco } from './components/Elenco'
import { Feed } from './components/Feed'
import { Leitor } from './components/Leitor'
import { InfoClube } from './components/InfoClube'
import { Nav } from './components/Nav'
import { ProximoJogo } from './components/ProximoJogo'
import { SemDados } from './components/SemDados'
import { TIMES, type Aba, type TeamId } from './data/mock'
import { useDados } from './data/useDados'
import type { Noticia } from './data/useNoticias'

// Com o armazenamento do navegador bloqueado, só de tocar nele dá erro: o site segue sem lembrar o time.
function timeSalvo(): TeamId {
  try {
    return localStorage.getItem('time') === 'bar' ? 'bar' : 'che'
  } catch {
    return 'che'
  }
}

export default function App() {
  const [timeId, setTimeId] = useState<TeamId>(timeSalvo)
  const [aba, setAba] = useState<Aba>('Notícias')
  // Fica aqui, e não no Feed: ao girar o aparelho o Feed troca, mas o painel continua aberto.
  const [noticia, setNoticia] = useState<Noticia | null>(null)
  const clube = TIMES[timeId]
  const dados = useDados(timeId)
  // Numa falha depois de já ter carregado, os dados anteriores continuam na tela.
  const time = dados.data && { ...clube, retrato: dados.data }
  const semDados = { erro: dados.isError, onTentar: () => void dados.refetch() }

  // O tema inteiro troca pelo atributo data-team no <html> (ver index.css).
  useEffect(() => {
    document.documentElement.dataset.team = timeId
    try {
      localStorage.setItem('time', timeId)
    } catch {
      // Bloqueado: vale só até recarregar.
    }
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
        {/* As notícias não dependem dos jogos: ficam na tela mesmo sem eles. */}
        {time ? (
            <div className="flex flex-col gap-[18px] [&>:last-child]:flex-1">
              <ProximoJogo time={time} />
              <Campanha time={time} />
              <ProximosJogos time={time} />
              <Resultados key={`res-${time.id}`} time={time} />
              <Competicoes time={time} />
            </div>
        ) : (
          <SemDados {...semDados} className="self-start" />
        )}
        {/* A altura vem das colunas laterais (sem elas, da tela); as notícias rolam por dentro. */}
        <div className={`relative ${time ? '' : 'h-[80dvh]'}`}>
          <div className="absolute inset-0 flex flex-col gap-[18px]">
            <Feed time={clube.id} onAbrir={setNoticia} />
            {time && <Elenco key={time.id} time={time} />}
          </div>
        </div>
        {/* Abaixo de 1280px a coluna da direita desce e ocupa a largura toda. */}
        {time && (
            <div className="col-span-2 grid grid-cols-2 gap-[18px] xl:col-span-1 xl:flex xl:flex-col">
              <Competicao key={time.id} time={time} />
              <InfoClube key={`clube-${time.id}`} time={time} />
            </div>
        )}
      </main>

      {/* iPhone: uma coluna por aba. As notícias não dependem dos jogos. */}
      <main className="grid grid-cols-1 gap-3.5 px-3.5 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+100px)] leading-[normal] md:hidden">
        {aba === 'Notícias' ? (
          <Feed time={clube.id} onAbrir={setNoticia} />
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

      {noticia && <Leitor noticia={noticia} onFechar={() => setNoticia(null)} />}
    </>
  )
}
