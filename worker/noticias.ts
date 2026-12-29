// Coleta e filtro das notícias. Sem dependências: roda no Worker e no Node.

export type TeamId = 'che' | 'bar'

export interface Noticia {
  titulo: string
  fonte: string
  link: string
  publicada: number // milissegundos
  tambemEm: string[] // outros veículos que deram a mesma notícia
  corpo: string // resumo ou texto que a fonte manda; serve só para filtrar, não é exibido
  peloResumo?: boolean // entrou sem o título citar o time
}

export interface Descartada extends Noticia {
  motivo: string
}

export const DIAS = 7
// Com poucas notícias recentes, completa até MINIMO buscando mais para trás.
export const MINIMO = 12
export const DIAS_MAXIMO = 30
const DIA = 86400_000
// Só o começo do texto conta: num texto longo, citar o time duas vezes não diz nada.
export const INICIO_DO_CORPO = 600
// O painel de leitura mostra só um trecho: a matéria inteira fica no site de quem escreveu.
export const TRECHO = 1500

// A ordem é a preferência: entre repetidas, fica a da fonte que vem primeiro.
const FONTES: Record<TeamId, [fonte: string, url: string][]> = {
  che: [
    ['ge', 'https://ge.globo.com/rss/ge/futebol/futebol-internacional/futebol-ingles/'],
    ['Gazeta', 'https://www.gazetaesportiva.com/tag/chelsea/feed/'],
    ['ESPN', 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news?team=363&lang=pt&region=br'],
    ['Trivela', 'https://trivela.com.br/feed/'],
    ['Sky Sports', 'https://www.skysports.com/rss/11668'],
    ['BBC', 'https://feeds.bbci.co.uk/sport/football/teams/chelsea/rss.xml'],
    ['Guardian', 'https://www.theguardian.com/football/chelsea/rss'],
  ],
  bar: [
    ['ge', 'https://ge.globo.com/rss/ge/futebol/futebol-internacional/futebol-espanhol/'],
    ['Gazeta', 'https://www.gazetaesportiva.com/tag/barcelona/feed/'],
    ['ESPN', 'https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/news?team=83&lang=pt&region=br'],
    ['Trivela', 'https://trivela.com.br/feed/'],
    ['Sky Sports', 'https://www.skysports.com/rss/12040'],
    ['BBC', 'https://feeds.bbci.co.uk/sport/football/teams/barcelona/rss.xml'],
    ['Guardian', 'https://www.theguardian.com/football/barcelona/rss'],
  ],
}

// Palavras que, no título, mostram que a matéria é sobre o time (sem acentos).
const DO_TIME: Record<TeamId, string[]> = {
  che: [
    'chelsea', 'blues', 'stamford bridge', 'xabi alonso',
    // Sobrenomes escolhidos a dedo: só os que dificilmente são de outra pessoa ou palavra comum.
    'palmer', 'rogers', 'caicedo', 'colwill', 'gittens', 'welbeck', 'lavia', 'acheampong', 'emegha', 'quenda',
  ],
  bar: [
    'barcelona', 'barca', 'blaugrana', 'camp nou', 'flick', 'laporta', 'la masia',
    // "Balde" fica de fora de propósito: é palavra comum em português.
    'yamal', 'gavi', 'cubarsi', 'kounde', 'olmo', 'cancelo', 'adeyemi', 'szczesny', 'bernal', 'bardghji',
    'fermin', 'christensen',
  ],
}

const FORA: [motivo: string, padrao: RegExp][] = [
  ['outro clube ou modalidade', /barcelona (de guayaquil|sc\b)|basquete|basket|baloncesto|balonmano|hockey|futsal|futbol.sala|handebol|santa coloma|\bpalau\b/],
  ['futebol feminino', /femenin|feminin|\bwomen|\bwsl\b|putellas|bonmati|jogadora|goleira|zagueira|\ba atacante\b|\bsam kerr\b|pajor|rolfo|aleixandri|paralluelo|graham hansen|brugts/],
  ['serviço de jogo', /onde assistir|que horas|palpite|escalac|ao vivo|as it happened|how to watch|predictions|donde ver|alineacion|en directo/],
]

// Vídeos não têm o que ler; o endereço os denuncia (/video/clip/, /sport/videos/).
const VIDEO = /\/videos?\//

const COMUNS = new Set(
  ('a o as os um uma de do da dos das em no na nos nas por para com sem que e se ao mais sobre contra apos entre veja ' +
    'the of to in on for and with at as is are how why what from after v vs ' +
    'chelsea barcelona barca jogo time clube ' +
    'el la los las un una del en con por que al lo su sus es mas ya como liga mejor melhor premio').split(' '),
)

const semAcento = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// Quantas vezes o texto cita o time, o treinador ou um jogador.
function citacoes(texto: string, termos: string[]): number {
  const padrao = new RegExp(`(?<![a-z0-9])(${termos.join('|')})(?![a-z0-9])`, 'g')
  return texto.match(padrao)?.length ?? 0
}

// Palavras que identificam o assunto, cortadas para juntar "renova" e "renovação".
function assunto(titulo: string): Set<string> {
  const palavras = semAcento(titulo).split(/[^a-z0-9]+/)
  return new Set(palavras.filter((p) => p.length > 1 && !/^\d+$/.test(p) && !COMUNS.has(p)).map((p) => p.slice(0, 5)))
}

function mesmaNoticia(a: Noticia, b: Noticia): boolean {
  if (Math.abs(a.publicada - b.publicada) > 48 * 3600_000) return false
  const x = assunto(a.titulo)
  const y = assunto(b.titulo)
  const comuns = [...x].filter((p) => y.has(p)).length
  return comuns >= 3 && comuns / Math.min(x.size, y.size) >= 0.5
}

// Nomes que o HTML dá a sinais; as letras acentuadas são montadas em porNome().
const SINAIS: Record<string, string> = {
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', shy: '',
  lsquo: '‘', rsquo: '’', sbquo: '‚', ldquo: '“', rdquo: '”', bdquo: '„', laquo: '«', raquo: '»',
  ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·', ordf: 'ª', ordm: 'º', deg: '°',
  euro: '€', pound: '£', iexcl: '¡', iquest: '¿', szlig: 'ß', oslash: 'ø', Oslash: 'Ø', aelig: 'æ',
  frac12: '½', times: '×', trade: '™', copy: '©', reg: '®',
}
const ACENTOS: Record<string, string> = {
  acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308',
  cedil: '\u0327', ring: '\u030a', caron: '\u030c',
}

// "atilde" vira "ã", "Ccedil" vira "Ç".
function porNome(nome: string): string | undefined {
  const [, letra, acento] = nome.match(/^([a-zA-Z])(acute|grave|circ|tilde|uml|cedil|ring|caron)$/) ?? []
  return letra ? (letra + ACENTOS[acento]).normalize('NFC') : SINAIS[nome]
}

function texto(bruto: string): string {
  return bruto
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
    .replace(/&(\w+);/g, (tudo, n) => porNome(n) ?? tudo)
    .replace(/\s+-\s+globoesporte\.com$/i, '')
    .trim()
}

// Tira o HTML e mantém um parágrafo por linha.
function emParagrafos(html: string): string {
  // Estilo, script e legendas somem com o conteúdo, não só as marcações.
  const semBlocos = html.replace(/<(style|script|noscript|figure|figcaption|iframe)\b[\s\S]*?<\/\1>/gi, ' ')
  const comQuebras = semBlocos.replace(/<\/(p|h\d|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, ' ')
  return texto(comQuebras)
    .replace(/<[^>]*>/g, ' ')
    .split('\n')
    .map((linha) => linha.replace(/\s+/g, ' ').trim())
    // Rodapés que os feeds acrescentam.
    .filter((linha) => linha && !/apareceu primeiro em|^continue reading/i.test(linha))
    // Legendas de foto e de vídeo: linhas curtas, sem pontuação no fim.
    .filter((linha, _, todas) => todas.length === 1 || linha.length >= 100 || /[.!?:"”')…]$/.test(linha))
    .join('\n')
    .replace(/\s*Continue reading\.\.\.$/i, '')
}

async function ler(fonte: string, url: string): Promise<Noticia[]> {
  const resposta = await fetch(url, {
    headers: { 'User-Agent': 'FeedReader/1.0' },
    signal: AbortSignal.timeout(15_000),
  })
  if (!resposta.ok) throw new Error(`${fonte}: HTTP ${resposta.status}`)
  if (fonte === 'ESPN') {
    const { articles = [] } = (await resposta.json()) as {
      articles?: { headline: string; description?: string; published: string; links?: { web?: { href?: string } } }[]
    }
    return articles.map((a) => ({
      titulo: a.headline.trim(),
      fonte,
      link: a.links?.web?.href ?? '',
      publicada: Date.parse(a.published),
      tambemEm: [],
      corpo: a.description ?? '',
    }))
  }
  const xml = await resposta.text()
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []).map((item) => {
    const campo = (nome: string) => texto(item.match(new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`))?.[1] ?? '')
    // Fica o mais completo entre resumo e texto.
    const [resumo, completo] = [emParagrafos(campo('description')), emParagrafos(campo('content:encoded'))]
    return {
      titulo: campo('title'),
      fonte,
      link: campo('link'),
      publicada: Date.parse(campo('pubDate')),
      tambemEm: [],
      corpo: completo.length > resumo.length ? completo : resumo,
    }
  })
}

export function filtrar(time: TeamId, itens: Noticia[], jogadores: string[], agora: number, dias = DIAS) {
  const termos = [...DO_TIME[time], ...jogadores.map(semAcento)]
  const aceitas: Noticia[] = []
  const descartadas: Descartada[] = []
  for (const item of itens) {
    if (!item.titulo || !/^https?:\/\//.test(item.link) || !(item.publicada > agora - dias * DIA)) continue
    const titulo = semAcento(item.titulo)
    // O endereço também denuncia a seção (ex.: /baloncesto/).
    const caminho = new URL(item.link).pathname.toLowerCase()
    const fora = FORA.find(([, padrao]) => padrao.test(titulo) || padrao.test(caminho))
    const noTitulo = citacoes(titulo, termos) > 0
    const peloResumo = !noTitulo && citacoes(semAcento(item.corpo.slice(0, INICIO_DO_CORPO)), termos) >= 2
    const motivo = VIDEO.test(caminho) ? 'vídeo' : (fora?.[0] ?? (noTitulo || peloResumo ? null : 'não fala do time'))
    if (motivo) {
      descartadas.push({ ...item, motivo })
      continue
    }
    const igual = aceitas.find((a) => mesmaNoticia(a, item))
    if (igual) {
      if (igual.fonte !== item.fonte && !igual.tambemEm.includes(item.fonte)) igual.tambemEm.push(item.fonte)
      descartadas.push({ ...item, motivo: `repetida de "${igual.titulo}"` })
    } else aceitas.push({ ...item, tambemEm: [], peloResumo })
  }
  aceitas.sort((a, b) => b.publicada - a.publicada)
  return { aceitas, descartadas }
}

// Põe na ordem de preferência das fontes, para o filtro decidir qual repetida fica.
export function porPreferencia(time: TeamId, itens: Noticia[]): Noticia[] {
  const ordem = FONTES[time].map(([fonte]) => fonte)
  return [...itens].sort((a, b) => ordem.indexOf(a.fonte) - ordem.indexOf(b.fonte) || b.publicada - a.publicada)
}

// Uma fonte fora do ar não derruba as outras.
export async function coletar(time: TeamId) {
  const respostas = await Promise.allSettled(FONTES[time].map(([fonte, url]) => ler(fonte, url)))
  return {
    itens: respostas.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])),
    falhas: respostas.flatMap((r) => (r.status === 'rejected' ? [String(r.reason)] : [])),
  }
}
