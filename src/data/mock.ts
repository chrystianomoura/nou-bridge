// DADOS INVENTADOS, só para montar o visual. Serão trocados pelos dados reais
// (ESPN, RSS...) nas próximas etapas. Mantenha o formato próximo do que a API vai devolver.

export type TeamId = 'che' | 'bar'

export interface Noticia {
  titulo: string
  fonte: string
  quando: string
  lida: boolean
}

export interface Jogo {
  casa: string
  fora: string
  placar?: string // ausente = ainda não aconteceu
  competicao: string
  data: string
}

export interface Time {
  id: TeamId
  nome: string
  sigla: string
  liga: string
  adversario: string
  siglaAdversario: string
  dia: string
  data: string
  hora: string
  diasFaltando: number
  estadio: string
  posicao: number
  pontos: number
  artilheiro: { nome: string; gols: number }
  assistente: { nome: string; assistencias: number }
  forma: ('V' | 'E' | 'D')[]
  tabela: [number, string, number][]
  noticias: Noticia[]
  jogos: Jogo[]
  clube: { fundacao: string; presidente: string; estadio: string; capacidade: string }
}

export const TIMES: Record<TeamId, Time> = {
  che: {
    id: 'che',
    nome: 'Chelsea',
    sigla: 'CHE',
    liga: 'Premier League',
    adversario: 'Aston Villa',
    siglaAdversario: 'AVL',
    dia: 'SEG',
    data: '21 DEZ',
    hora: '17:00',
    diasFaltando: 5,
    estadio: 'Stamford Bridge',
    posicao: 5,
    pontos: 28,
    artilheiro: { nome: 'Morgan Rogers', gols: 7 },
    assistente: { nome: 'Pedro Neto', assistencias: 5 },
    forma: ['V', 'V', 'D', 'V', 'E'],
    tabela: [
      [3, 'Brighton', 31],
      [4, 'Liverpool', 29],
      [5, 'Chelsea', 28],
      [6, 'Aston Villa', 27],
    ],
    noticias: [
      { titulo: 'Chelsea mira zagueiro do Como para a janela de janeiro', fonte: 'ge', quando: '12 min', lida: false },
      { titulo: 'Palmer volta a treinar e pode pegar o Villa na segunda', fonte: 'BBC', quando: '1 h', lida: false },
      { titulo: 'O que o empate com o City diz sobre este time', fonte: 'Guardian', quando: '3 h', lida: false },
      { titulo: 'Ingressos para o clássico da FA Cup esgotam', fonte: 'ESPN', quando: 'ontem', lida: true },
      { titulo: 'Rogers vive o melhor início de temporada da carreira', fonte: 'UOL', quando: 'ontem', lida: true },
    ],
    jogos: [
      { casa: 'Chelsea', fora: 'Aston Villa', competicao: 'Premier League', data: '21 DEZ · 17:00' },
      { casa: 'Chelsea', fora: 'Man City', placar: '2 – 2', competicao: 'Premier League', data: '14 DEZ' },
      { casa: 'Arsenal', fora: 'Chelsea', placar: '1 – 0', competicao: 'Premier League', data: '7 DEZ' },
    ],
    clube: { fundacao: '1905', presidente: 'Nome do presidente', estadio: 'Stamford Bridge', capacidade: '40 mil' },
  },
  bar: {
    id: 'bar',
    nome: 'Barcelona',
    sigla: 'BAR',
    liga: 'La Liga',
    adversario: 'Real Sociedad',
    siglaAdversario: 'RSO',
    dia: 'SÁB',
    data: '19 DEZ',
    hora: '17:00',
    diasFaltando: 3,
    estadio: 'Camp Nou',
    posicao: 1,
    pontos: 43,
    artilheiro: { nome: 'Raphinha', gols: 27 },
    assistente: { nome: 'Lamine Yamal', assistencias: 15 },
    forma: ['V', 'V', 'V', 'E', 'V'],
    tabela: [
      [1, 'Barcelona', 43],
      [2, 'Real Madrid', 40],
      [3, 'Atlético', 35],
      [4, 'Villarreal', 33],
    ],
    noticias: [
      { titulo: 'Flick elogia Raphinha antes de duelo com a Real Sociedad', fonte: 'ge', quando: '8 min', lida: false },
      { titulo: 'Balde fala sobre o interesse da Premier League', fonte: 'ESPN', quando: '2 h', lida: false },
      { titulo: 'Gabriel Jesus faz dois na estreia pela Copa del Rey', fonte: 'UOL', quando: '5 h', lida: false },
      { titulo: 'Cancelo pede desculpas após expulsão', fonte: 'BBC', quando: 'ontem', lida: true },
      { titulo: 'Lamine chega a 15 assistências na temporada', fonte: 'Guardian', quando: 'ontem', lida: true },
    ],
    jogos: [
      { casa: 'Barcelona', fora: 'Real Sociedad', competicao: 'La Liga', data: '19 DEZ · 17:00' },
      { casa: 'Zaragoza', fora: 'Barcelona', placar: '0 – 3', competicao: 'Copa del Rey', data: '14 DEZ' },
      { casa: 'Barcelona', fora: 'Girona', placar: '2 – 1', competicao: 'La Liga', data: '7 DEZ' },
    ],
    clube: { fundacao: '1899', presidente: 'Nome do presidente', estadio: 'Camp Nou', capacidade: '99 mil' },
  },
}

export const ABAS = ['Notícias', 'Jogos', 'Temporada', 'Clube'] as const
export type Aba = (typeof ABAS)[number]
