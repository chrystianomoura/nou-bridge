import { useEffect, useState } from 'react'
import { Clube, Jogos, Noticias, Temporada } from './components/Abas'
import { Nav } from './components/Nav'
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
        time={time}
        aba={aba}
        onAba={setAba}
        onTrocarTime={() => setTimeId(timeId === 'che' ? 'bar' : 'che')}
      />
      <main className="grid grid-cols-1 gap-3.5 px-3.5 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+100px)] md:grid-cols-[1.55fr_1fr] md:gap-[18px] md:px-9 md:pb-16">
        {aba === 'Notícias' && <Noticias time={time} />}
        {aba === 'Jogos' && <Jogos time={time} />}
        {aba === 'Temporada' && <Temporada time={time} />}
        {aba === 'Clube' && <Clube time={time} />}
      </main>
    </>
  )
}
