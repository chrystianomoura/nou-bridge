// Jogos, tabelas e elenco a partir da ESPN (não oficial, sem chave).
// Sem dependências: roda no Worker e no Node.
//
// Não baixa o resumo de cada jogo: os totais de gols e assistências vêm prontos na
// lista do elenco. São cerca de 14 pedidos por time; o plano grátis permite 50 por execução.
import type { Fase, GolsDoJogo, Lider, ProximoConfronto, Retrato, TeamId, Torneio } from '../src/data/tipos.ts'

const SITE = 'https://site.api.espn.com/apis/site/v2/sports/soccer'
const TABELAS = 'https://site.api.espn.com/apis/v2/sports/soccer'

type Tipo = 'liga' | 'ucl' | 'copa'
const TIMES: Record<TeamId, { id: number; comps: [nome: string, codigo: string, tipo: Tipo][] }> = {
  che: {
    id: 363,
    comps: [
      ['Premier League', 'eng.1', 'liga'],
      ['Champions League', 'uefa.champions', 'ucl'],
      ['FA Cup', 'eng.fa', 'copa'],
      ['EFL Cup', 'eng.league_cup', 'copa'],
    ],
  },
  bar: {
    id: 83,
    comps: [
      ['La Liga', 'esp.1', 'liga'],
      ['Champions League', 'uefa.champions', 'ucl'],
      ['Copa del Rey', 'esp.copa_del_rey', 'copa'],
      ['Supercopa', 'esp.super_cup', 'copa'],
    ],
  },
}

const FASES: Record<string, string> = {
  'Second Round': '2ª fase',
  'Third Round': '3ª fase',
  'Fourth Round': 'Oitavas de final',
  'Fifth Round': 'Quartas de final',
  'Round of 32': '16 avos de final',
  'Round of 16': 'Oitavas de final',
  Quarterfinals: 'Quartas de final',
  Semifinals: 'Semifinal',
  Final: 'Final',
  'Knockout Round Playoffs': 'Repescagem',
}

// Nome que a ESPN dá à fase de pontos corridos da Champions.
const PRIMEIRA_FASE = 'League Phase'

const POSICOES: Record<string, string> = {
  G: 'Goleiro', D: 'Defensor', CD: 'Zagueiro', 'CD-L': 'Zagueiro', 'CD-R': 'Zagueiro',
  LB: 'Lateral', RB: 'Lateral', LWB: 'Lateral', RWB: 'Lateral', DM: 'Volante',
  CM: 'Meia', M: 'Meia', AM: 'Meia', LM: 'Meia', RM: 'Meia', CAM: 'Meia',
  F: 'Atacante', CF: 'Atacante', LF: 'Atacante', RF: 'Atacante', ST: 'Atacante',
  LW: 'Atacante', RW: 'Atacante', SS: 'Atacante',
}
const POSICOES_POR_NOME: Record<string, string> = {
  Goalkeeper: 'Goleiro', Defender: 'Zagueiro', Midfielder: 'Meia', Forward: 'Atacante',
}

// O que se usa das respostas da ESPN.
interface Equipe { id: string; displayName: string; shortDisplayName?: string }
interface Competidor {
  homeAway: string
  team: Equipe
  winner?: boolean
  advance?: boolean | null // quem passou no confronto (na volta, vale o agregado)
  score?: { value: number; shootoutScore?: number }
}
interface Evento {
  id: string
  date: string
  timeValid?: boolean // false: a ESPN ainda não confirmou a hora
  seasonType?: { name?: string }
  competitions: {
    status: { type: { completed: boolean } }
    leg?: { value: number } // 1 = ida, 2 = volta
    venue?: { fullName?: string }
    competitors: Competidor[]
  }[]
}
interface Linha { team: Equipe; stats: { name: string; value?: number }[] }
interface Atleta {
  displayName: string
  jersey?: string
  position?: { abbreviation?: string; name?: string }
  statistics?: { splits?: { categories?: { stats: { name: string; value?: number }[] }[] } }
}

// 404 quer dizer "sem dados dessa competição". Qualquer outra falha interrompe tudo,
// para o app continuar com o último dado bom em vez de guardar um pela metade.
async function buscar<T>(url: string): Promise<T | null> {
  const resposta = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (resposta.status === 404) return null
  if (!resposta.ok) throw new Error(`ESPN HTTP ${resposta.status}: ${url}`)
  return (await resposta.json()) as T
}

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
const DIAS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']

// Data e hora de Brasília (UTC-3, sem horário de verão).
function brasilia(iso: string) {
  const d = new Date(Date.parse(iso) - 3 * 3600_000)
  return {
    dia: DIAS[d.getUTCDay()],
    data: `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`,
    hora: d.toISOString().slice(11, 16),
  }
}

const nomeCurto = (e: Equipe) => e.shortDisplayName || e.displayName

function lados(evento: Evento, meId: string) {
  const [eu, outro] = [...evento.competitions[0].competitors].sort((a) => (a.team.id === meId ? -1 : 1))
  return { eu, outro, casa: eu.homeAway === 'home' ? 'C' : 'F' }
}

const fase = (evento: Evento) => {
  const nome = evento.seasonType?.name ?? ''
  return FASES[nome] ?? nome
}

interface Jogo extends Fase {
  id: string
  quando: string
  avancou?: boolean | null
  ida: boolean
}

function encerrado(evento: Evento, meId: string): Jogo {
  const { eu, outro, casa } = lados(evento, meId)
  const gm = eu.score?.value ?? 0
  const ga = outro.score?.value ?? 0
  const pm = eu.score?.shootoutScore
  const pa = outro.score?.shootoutScore
  const penaltis = pm !== undefined && pa !== undefined
  const saldo = gm - ga || (penaltis ? pm - pa : 0)
  const emOrdem = (a: number, b: number) => (casa === 'C' ? `${a} – ${b}` : `${b} – ${a}`)
  return {
    f: fase(evento),
    advId: outro.team.id,
    adv: nomeCurto(outro.team),
    pl: emOrdem(gm, ga),
    r: saldo > 0 ? 'V' : saldo < 0 ? 'D' : 'E',
    pen: penaltis ? `Pênaltis ${emOrdem(pm, pa)}` : null,
    data: brasilia(evento.date).data,
    casa,
    id: evento.id,
    quando: evento.date,
    avancou: eu.advance,
    ida: evento.competitions[0].leg?.value === 1,
  }
}

// Como o meu time está num mata-mata: [situação, fase].
function situacao(ultimo: Jogo | undefined, prox: Evento | undefined): string[] {
  if (prox) return ['Em disputa', fase(prox)]
  if (!ultimo) return ['Em disputa', 'A definir']
  const { f, r, avancou, ida } = ultimo
  // A ESPN nem sempre diz quem passou: aí vale o resultado do jogo (pênaltis incluídos).
  const passou = avancou ?? (r === 'E' ? null : r === 'V')
  if (f === 'Final') return [passou === false ? 'Vice-campeão' : passou ? 'Campeão' : 'Em disputa', f]
  // Só a ida foi jogada: nada está decidido.
  if (ida || passou === null) return ['Em disputa', f]
  return [passou ? 'Classificado' : 'Eliminado', f]
}

interface Totais {
  nome: string
  gols: number
  assistencias: number
  jogos: number
}

function totais(atleta: Atleta): Totais {
  const stats = atleta.statistics?.splits?.categories?.flatMap((c) => c.stats) ?? []
  const valor = (nome: string) => Math.trunc(stats.find((s) => s.name === nome)?.value ?? 0)
  return {
    nome: atleta.displayName,
    gols: valor('totalGoals'),
    assistencias: valor('goalAssists'),
    jogos: valor('appearances'),
  }
}

export async function montar(time: TeamId, fotos: Record<string, string>): Promise<Retrato> {
  const { id, comps } = TIMES[time]
  const meId = String(id)

  const lideres = (elenco: Totais[], campo: 'gols' | 'assistencias'): Lider[] =>
    elenco
      .filter((j) => j[campo] > 0)
      .sort((a, b) => b[campo] - a[campo] || b.jogos - a.jogos || a.nome.localeCompare(b.nome))
      .slice(0, 3)
      .map((j) => ({ nome: j.nome, total: j[campo], foto: fotos[j.nome] ?? null }))

  const lidas = await Promise.all(
    comps.map(async ([nome, codigo, tipo]) => {
      const agenda = `${SITE}/${codigo}/teams/${meId}/schedule`
      const [passados, futuros, classificacao, elenco] = await Promise.all([
        buscar<{ events?: Evento[] }>(agenda),
        buscar<{ events?: Evento[] }>(`${agenda}?fixture=true`),
        tipo === 'copa'
          ? null
          : buscar<{ children?: { standings: { entries: Linha[] } }[] }>(`${TABELAS}/${codigo}/standings`),
        buscar<{ athletes?: Atleta[] }>(`${SITE}/${codigo}/teams/${meId}/roster`),
      ])

      const terminou = (e: Evento) => e.competitions[0].status.type.completed
      const jogos = (passados?.events ?? [])
        .filter(terminou)
        .map((e) => encerrado(e, meId))
        .sort((a, b) => a.quando.localeCompare(b.quando))
      const proximos = (futuros?.events ?? [])
        .filter((e) => !terminou(e))
        .sort((a, b) => a.date.localeCompare(b.date))
      const atletas = elenco?.athletes ?? []
      return { nome, codigo, tipo, jogos, proximos, linhas: classificacao?.children?.[0]?.standings.entries, atletas }
    }),
  )

  const competicoes: Torneio[] = []
  const comp: string[][] = []
  for (const c of lidas) {
    if (!c.jogos.length && !c.proximos.length) continue
    const tabela = c.linhas
      ?.map((l) => {
        const stat = (nome: string) => Math.trunc(l.stats.find((s) => s.name === nome)?.value ?? 0)
        return {
          pos: stat('rank'),
          nome: nomeCurto(l.team),
          jogos: stat('gamesPlayed'),
          pontos: stat('points'),
          id: l.team.id,
        }
      })
      .sort((a, b) => a.pos - b.pos)
    const minha = tabela?.find((l) => l.id === meId)
    // Champions sem o meu time na tabela: ele não está nessa competição.
    if (c.tipo === 'ucl' && tabela && !minha) continue

    const jogadores = c.atletas.map(totais)
    const torneio: Torneio = {
      nome: c.nome,
      artilheiros: lideres(jogadores, 'gols'),
      assistencias: lideres(jogadores, 'assistencias'),
      tabela: tabela ?? null,
      fases: [],
      status: [],
      mata: null,
    }
    const prox = c.proximos[0]
    // Na Champions, o mata-mata é tudo o que vem depois da primeira fase.
    const eliminatorios = tabela ? c.jogos.filter((j) => c.tipo === 'ucl' && j.f !== PRIMEIRA_FASE) : c.jogos
    const proxEliminatorio = prox && !(tabela && fase(prox) === PRIMEIRA_FASE) ? prox : undefined
    if (tabela && !(c.tipo === 'ucl' && (eliminatorios.length || proxEliminatorio))) {
      // Do 25º para baixo, a primeira fase da Champions é o fim da linha.
      const fora = c.tipo === 'ucl' && !prox && c.jogos.length >= 8 && (minha?.pos ?? 0) > 24
      comp.push([c.nome, `${minha?.pos ?? '–'}º lugar`, fora ? 'Eliminado' : 'Em disputa'])
    } else {
      torneio.fases = eliminatorios.map(({ f, advId, adv, casa, pl, r, pen, data }) => ({ f, advId, adv, casa, pl, r, pen, data }))
      if (proxEliminatorio) {
        const { outro, casa } = lados(proxEliminatorio, meId)
        const q = brasilia(proxEliminatorio.date)
        torneio.fases.push({
          f: fase(proxEliminatorio),
          advId: outro.team.id,
          adv: nomeCurto(outro.team),
          pl: null,
          r: null,
          pen: null,
          data: `${q.dia} ${q.data} · ${proxEliminatorio.timeValid === false ? 'hora a definir' : q.hora}`,
          casa,
        })
      }
      torneio.status = situacao(eliminatorios.at(-1), proxEliminatorio)
      // Com tabela (Champions), a posição da primeira fase deixa de valer: o que vale é a fase.
      if (tabela) torneio.mata = torneio.status[1]
      comp.push([c.nome, torneio.status[1], torneio.status[0]])
    }
    competicoes.push(torneio)
  }

  // Sem a tabela e o elenco da liga não há o que mostrar: melhor manter o que já havia.
  const liga = lidas[0]
  const linha = liga.linhas?.find((l) => l.team.id === meId)
  if (!linha || !liga.atletas.length) throw new Error(`ESPN sem tabela ou elenco de ${liga.nome}`)
  const stat = (nome: string) => Math.trunc(linha.stats.find((s) => s.name === nome)?.value ?? 0)

  const emCasa = [0, 0, 0]
  const fora = [0, 0, 0]
  for (const j of liga.jogos) (j.casa === 'C' ? emCasa : fora)['VED'.indexOf(j.r ?? 'E')]++
  const resumo = ([v, e, d]: number[]) => `${v}V ${e}E ${d}D`

  const res = lidas
    .flatMap((c) => c.jogos.map((j) => ({ ...j, liga: c.nome, codigo: c.codigo })))
    .sort((a, b) => b.quando.localeCompare(a.quando))
    .slice(0, 4)
    .map((j) => [j.adv, j.pl ?? '', j.r ?? '', j.liga, j.data, j.casa, j.codigo, j.id, j.advId])

  const prox: ProximoConfronto[] = lidas
    .flatMap((c) => c.proximos.map((evento) => ({ evento, liga: c.nome })))
    .sort((a, b) => a.evento.date.localeCompare(b.evento.date))
    .slice(0, 3)
    .map(({ evento, liga }) => {
      const { outro, casa } = lados(evento, meId)
      const { dia, data, hora } = brasilia(evento.date)
      return {
        advId: outro.team.id,
        adv: nomeCurto(outro.team),
        casa,
        liga,
        dia,
        data,
        hora: evento.timeValid === false ? null : hora,
        est: evento.competitions[0].venue?.fullName ?? null,
      }
    })

  return {
    meId: id,
    pos: stat('rank'),
    pts: stat('points'),
    jogosLiga: stat('gamesPlayed'),
    rec: [stat('wins'), stat('ties'), stat('losses')],
    nums: [
      ['Gols marcados', String(stat('pointsFor'))],
      ['Gols sofridos', String(stat('pointsAgainst'))],
      ['Em casa', resumo(emCasa)],
      ['Fora de casa', resumo(fora)],
    ],
    comp,
    res,
    prox,
    competicoes,
    elenco: liga.atletas
      .map((a) => ({
        numero: Number(a.jersey) || null,
        nome: a.displayName,
        posicao:
          POSICOES[a.position?.abbreviation ?? ''] ??
          POSICOES_POR_NOME[a.position?.name ?? ''] ??
          a.position?.name ??
          '',
        foto: fotos[a.displayName] ?? null,
      }))
      .sort((a, b) => (a.numero ?? 999) - (b.numero ?? 999)),
  }
}


interface Resumo {
  header?: { competitions: { competitors: { id: string; homeAway: string; score?: string }[] }[] }
  keyEvents?: {
    scoringPlay?: boolean
    shootout?: boolean
    type: { type: string }
    clock?: { displayValue?: string }
    team?: { id: string }
    participants?: { athlete: { displayName: string } }[]
  }[]
}

// Quem marcou e quem deu o passe, na ordem em que os gols saíram. Disputa de pênaltis fica de fora.
export async function golsDoJogo(codigo: string, id: string): Promise<GolsDoJogo | null> {
  const resumo = await buscar<Resumo>(`${SITE}/${codigo}/summary?event=${id}`)
  const lados = resumo?.header?.competitions[0]?.competitors
  if (!resumo || !lados) return null
  const mandante = lados.find((l) => l.homeAway === 'home')
  const gols = (resumo.keyEvents ?? [])
    .filter((e) => e.scoringPlay && !e.shootout)
    .map((e) => {
      const [autor, passe] = e.participants ?? []
      const tipo = e.type.type === 'own-goal' ? 'contra' : e.type.type.startsWith('penalty') ? 'penalti' : null
      return {
        minuto: e.clock?.displayValue ?? '',
        autor: autor?.athlete.displayName ?? 'Não informado',
        assistencia: tipo ? null : (passe?.athlete.displayName ?? null),
        tipo,
        casa: e.team?.id === mandante?.id, // no gol contra, a ESPN já indica o time que se beneficiou
      } as const
    })
  const total = lados.reduce((soma, l) => soma + Number(l.score ?? 0), 0)
  return { gols, completo: gols.length === total }
}
