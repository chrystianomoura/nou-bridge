// Dados provisórios, só para montar o visual. Mantenha o formato próximo do que a API vai devolver.
// - retrato.json: recorte do real.js do protótipo (ESPN em 28/12/2026), sem atualização automática.
// - noticias.json: INVENTADAS.
// - clube: conferido em 21/12/2026 (ver AGENTS.md).
import noticias from './noticias.json'
import retrato from './retrato.json'

export type TeamId = 'che' | 'bar'

export interface Noticia {
  titulo: string
  fonte: string
  quando: string
}

export interface Lider {
  nome: string
  total: string | number | null
  foto: string | null
}

export interface Fase {
  f: string
  advId: string
  adv: string
  casa: string // 'C' = em casa
  pl: string | null
  r: string | null
  pen: string | null
  data: string
}

export interface Torneio {
  nome: string
  artilheiros: Lider[]
  assistencias: Lider[]
  tabela: { pos: number; nome: string; jogos: number; pontos: number; id: string }[] | null
  fases: Fase[]
  status: string[]
  mata: string | null // fase do mata-mata em competição que também tem tabela
}

export interface Retrato {
  meId: number
  advId: string
  adv: string
  dia: string
  data: string
  hora: string
  est: string
  ligaProx: string
  pos: number
  pts: number
  jogosLiga: number
  rec: number[]
  nums: string[][]
  comp: string[][]
  artilheiro: (string | number | null)[]
  assistente: (string | number | null)[]
  res: string[][]
  prox: string[][]
  competicoes: Torneio[]
  elenco: { numero: number | null; nome: string; posicao: string; foto: string | null }[]
}

export interface Time {
  id: TeamId
  nome: string
  sigla: string
  liga: string
  retrato: Retrato
  noticias: Noticia[]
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

export const TIMES: Record<TeamId, Time> = {
  che: {
    id: 'che',
    nome: 'Chelsea',
    sigla: 'CHE',
    liga: 'Premier League',
    retrato: retrato.che,
    noticias: noticias.che,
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
    nome: 'Barcelona',
    sigla: 'BAR',
    liga: 'La Liga',
    retrato: retrato.bar,
    noticias: noticias.bar,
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
