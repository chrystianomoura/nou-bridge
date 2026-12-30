// Guarda no D1 tudo o que as fontes publicaram. O filtro roda na leitura,
// então mudar uma regra vale também para o que já foi guardado.
import type { GolsDoJogo, Retrato } from '../src/data/tipos'
import { golsDoJogo, montar } from './espn'
import fotos from './fotos.json'
import { coletar, DIAS, DIAS_MAXIMO, filtrar, MINIMO, porPreferencia, TRECHO, type Noticia, type TeamId } from './noticias'

const DIA = 86400_000
export const INTERVALO = 15 * 60_000
// Depois de uma tentativa, a API só volta à fonte passado este tempo.
const ESPERA = 2 * 60_000

async function preparar(db: D1Database) {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS noticias (
         time TEXT NOT NULL, link TEXT NOT NULL, titulo TEXT NOT NULL, fonte TEXT NOT NULL,
         publicada INTEGER NOT NULL, corpo TEXT NOT NULL, PRIMARY KEY (time, link))`,
    ),
    db.prepare('CREATE TABLE IF NOT EXISTS coletas (time TEXT PRIMARY KEY, quando INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS dados (time TEXT PRIMARY KEY, quando INTEGER NOT NULL, json TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS gols (jogo TEXT PRIMARY KEY, json TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS tentativas (chave TEXT PRIMARY KEY, quando INTEGER NOT NULL)'),
  ])
}

// Com a fonte fora do ar, o dado continua velho; sem este freio, cada visita tentaria de novo.
// Marca e responde numa só instrução, então visitas ao mesmo tempo também não repetem a coleta.
export async function podeTentar(db: D1Database, chave: string) {
  await preparar(db)
  const agora = Date.now()
  const { meta } = await db
    .prepare(
      `INSERT INTO tentativas (chave, quando) VALUES (?1, ?2)
       ON CONFLICT (chave) DO UPDATE SET quando = ?2 WHERE quando <= ?3`,
    )
    .bind(chave, agora, agora - ESPERA)
    .run()
  return meta.changes > 0
}

export async function atualizar(db: D1Database, time: TeamId) {
  await preparar(db)
  const { itens, falhas } = await coletar(time)
  if (falhas.length) console.warn(`notícias ${time}:`, falhas.join('; '))
  const agora = Date.now()
  const limite = agora - DIAS_MAXIMO * DIA
  // Só grava o que é novo ou mudou, para poupar a cota de escrita do plano grátis.
  const gravar = db.prepare(
    `INSERT INTO noticias (time, link, titulo, fonte, publicada, corpo) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     ON CONFLICT (time, link) DO UPDATE SET titulo = ?3, corpo = ?6 WHERE titulo <> ?3 OR corpo <> ?6`,
  )
  await db.batch([
    ...itens
      .filter((n) => n.link && n.titulo && n.publicada > limite)
      .map((n) => gravar.bind(time, n.link, n.titulo, n.fonte, n.publicada, n.corpo.slice(0, TRECHO))),
    db.prepare('DELETE FROM noticias WHERE publicada < ?').bind(limite),
    // Se todas as fontes falharem, não marca a coleta: tenta de novo no próximo pedido.
    ...(itens.length
      ? [db.prepare('INSERT OR REPLACE INTO coletas (time, quando) VALUES (?, ?)').bind(time, agora)]
      : []),
  ])
}

export async function ultimaColeta(db: D1Database, time: TeamId): Promise<number | null> {
  await preparar(db)
  return db.prepare('SELECT quando FROM coletas WHERE time = ?').bind(time).first<number>('quando')
}

export async function ler(db: D1Database, time: TeamId) {
  const { results } = await db
    .prepare('SELECT titulo, fonte, link, publicada, corpo FROM noticias WHERE time = ?')
    .bind(time)
    .all<Omit<Noticia, 'tambemEm'>>()
  const itens = results.map((n) => ({ ...n, tambemEm: [] }))
  // Os nomes do elenco ajudam o filtro a reconhecer notícias sobre o time.
  const jogadores = (await lerDados(db, time))?.retrato.elenco.map((j) => j.nome) ?? []
  const agora = Date.now()
  const { aceitas } = filtrar(time, porPreferencia(time, itens), jogadores, agora, DIAS_MAXIMO)
  // aceitas vem da mais nova para a mais velha: entram todas as recentes e, se forem poucas, as anteriores.
  const recentes = aceitas.filter((n) => n.publicada > agora - DIAS * DIA).length
  return aceitas.slice(0, Math.max(recentes, MINIMO)).map(({ titulo, fonte, link, publicada, corpo }) => ({
    titulo,
    fonte,
    link,
    publicada,
    // Se foi cortado, termina numa palavra inteira.
    trecho: corpo.length < TRECHO ? corpo : `${corpo.slice(0, corpo.lastIndexOf(' '))}…`,
  }))
}

export async function lerDados(db: D1Database, time: TeamId): Promise<{ retrato: Retrato; quando: number } | null> {
  await preparar(db)
  const linha = await db.prepare('SELECT quando, json FROM dados WHERE time = ?').bind(time).first<{ quando: number; json: string }>()
  return linha && { quando: linha.quando, retrato: JSON.parse(linha.json) as Retrato }
}

// Só grava se a ESPN respondeu tudo: numa falha, fica o último dado bom.
export async function atualizarDados(db: D1Database, time: TeamId): Promise<Retrato> {
  await preparar(db)
  const retrato = await montar(time, fotos)
  await db
    .prepare('INSERT OR REPLACE INTO dados (time, quando, json) VALUES (?, ?, ?)')
    .bind(time, Date.now(), JSON.stringify(retrato))
    .run()
  return retrato
}

// Só os jogos que o site mostra: sem isto, qualquer número viraria um pedido à ESPN.
export async function jogoDoSite(db: D1Database, codigo: string, id: string) {
  for (const time of ['che', 'bar'] as const) {
    const res = (await lerDados(db, time))?.retrato.res ?? []
    if (res.some((r) => r[6] === codigo && r[7] === id)) return true
  }
  return false
}

// Jogo encerrado não muda: guarda na primeira consulta, desde que a lista esteja completa.
export async function lerGols(db: D1Database, codigo: string, id: string): Promise<GolsDoJogo | null> {
  await preparar(db)
  const guardado = await db.prepare('SELECT json FROM gols WHERE jogo = ?').bind(id).first<string>('json')
  if (guardado) return JSON.parse(guardado) as GolsDoJogo
  const gols = await golsDoJogo(codigo, id)
  if (gols?.completo) {
    await db.prepare('INSERT OR REPLACE INTO gols (jogo, json) VALUES (?, ?)').bind(id, JSON.stringify(gols)).run()
  }
  return gols
}
