// Dados fixos dos clubes, conferidos em 21/12/2026 (ver AGENTS.md).
// Jogos, tabelas e elenco vêm da API (useDados.ts); as notícias, de useNoticias.ts.
import type { Retrato, TeamId } from './tipos'

export type { Fase, Lider, Retrato, TeamId, Torneio } from './tipos'

export interface Clube {
  id: TeamId
  meId: number // id do time na ESPN, também o nome do escudo
  nome: string
  sigla: string
  liga: string
  clube: {
    nome: string
    apelido: string
    fundacao: string
    estadio: string
    local: string
    presidente: string
    tecnico: string
    pasta: 'chelsea' | 'barcelona' // pasta dos uniformes e nome da foto do estádio
  }
}

// Um clube com os dados de jogos já carregados.
export type Time = Clube & { retrato: Retrato }

export const TIMES: Record<TeamId, Clube> = {
  che: {
    id: 'che',
    meId: 363,
    nome: 'Chelsea',
    sigla: 'CHE',
    liga: 'Premier League',
    clube: {
      nome: 'Chelsea Football Club',
      apelido: 'The Blues',
      fundacao: '10/03/1905',
      estadio: 'Stamford Bridge',
      local: 'Londres, Inglaterra',
      presidente: 'Jason Gannon',
      tecnico: 'Xabi Alonso',
      pasta: 'chelsea',
    },
  },
  bar: {
    id: 'bar',
    meId: 83,
    nome: 'Barcelona',
    sigla: 'BAR',
    liga: 'La Liga',
    clube: {
      nome: 'Futbol Club Barcelona',
      apelido: 'Blaugrana',
      fundacao: '29/11/1899',
      estadio: 'Spotify Camp Nou',
      local: 'Barcelona, Espanha',
      presidente: 'Joan Laporta',
      tecnico: 'Hansi Flick',
      pasta: 'barcelona',
    },
  },
}

export const ABAS = ['Notícias', 'Jogos', 'Temporada', 'Clube'] as const
export type Aba = (typeof ABAS)[number]
