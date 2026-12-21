import type { Time } from '../data/mock'
import { Feed } from './Feed'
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
      <Painel titulo="Jogos">
        {time.jogos.map((j) => (
          <div key={j.data} className="flex items-center justify-between gap-3 border-b border-white/7 py-3.5">
            <div>
              <span className="font-cond text-xs tracking-[.16em] uppercase opacity-60">
                {j.competicao} · {j.data}
              </span>
              <p className="m-0 font-semibold">
                {j.casa} x {j.fora}
              </p>
            </div>
            <b className="font-cond text-3xl font-extrabold text-c2 italic">{j.placar ?? '—'}</b>
          </div>
        ))}
      </Painel>
      <Painel titulo="Ao vivo">
        <p className="m-0 opacity-60">Nenhum jogo agora. O placar ao vivo entra numa etapa futura.</p>
      </Painel>
    </>
  )
}

export function Temporada({ time }: { time: Time }) {
  return (
    <>
      <Painel titulo={time.liga}>
        {time.tabela.map(([pos, nome, pts]) => (
          <div
            key={nome}
            className={`flex items-center gap-3 border-b border-white/7 py-3 ${nome === time.nome ? 'text-c2' : ''}`}
          >
            <b className="w-6 font-cond text-xl italic">{pos}</b>
            <span className="flex-1 font-semibold">{nome}</span>
            <b className="font-cond text-xl italic">{pts}</b>
          </div>
        ))}
      </Painel>
      <Painel titulo="Destaques">
        <p className="m-0 font-semibold">
          Gols: {time.artilheiro.nome} ({time.artilheiro.gols})
        </p>
        <p className="m-0 mt-1 font-semibold">
          Assistências: {time.assistente.nome} ({time.assistente.assistencias})
        </p>
        <p className="m-0 mt-3 font-cond tracking-[.14em] uppercase opacity-60">
          Forma: {time.forma.join(' ')}
        </p>
      </Painel>
    </>
  )
}

export function Clube({ time }: { time: Time }) {
  const c = time.clube
  const linhas = [
    ['Fundação', c.fundacao],
    ['Presidente', c.presidente],
    ['Estádio', `${c.estadio} (${c.capacidade})`],
  ]
  return (
    <Painel titulo={time.nome}>
      {linhas.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3 border-b border-white/7 py-3">
          <span className="font-cond tracking-[.14em] uppercase opacity-60">{k}</span>
          <b className="font-semibold">{v}</b>
        </div>
      ))}
      <p className="m-0 mt-3 opacity-60">Troféus, história, fotos e uniformes entram numa etapa futura.</p>
    </Painel>
  )
}
