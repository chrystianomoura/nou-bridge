// Formato dos dados de jogos, tabelas e elenco. O Worker monta, o app só mostra.
// Sem imports: serve para os dois lados.

export type TeamId = 'che' | 'bar'

export interface Lider {
  nome: string
  total: number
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

export interface ProximoConfronto {
  advId: string
  adv: string
  casa: string
  liga: string
  dia: string // "QUA"
  data: string // "30 DEZ"
  hora: string | null // null: ainda não confirmada
  est: string | null
}

export interface Retrato {
  meId: number
  pos: number
  pts: number
  jogosLiga: number
  rec: number[] // vitórias, empates, derrotas
  nums: string[][]
  comp: string[][] // [competição, fase ou posição, situação]
  res: string[][] // [adversário, placar, V/E/D, competição, data, C/F, código da liga, id do jogo, id do adversário]
  prox: ProximoConfronto[]
  competicoes: Torneio[]
  elenco: { numero: number | null; nome: string; posicao: string; foto: string | null }[]
}

export interface Gol {
  minuto: string
  autor: string
  assistencia: string | null
  tipo: 'penalti' | 'contra' | null
  casa: boolean // gol a favor do mandante
}

export interface GolsDoJogo {
  gols: Gol[]
  completo: boolean // a lista bate com o placar
}
