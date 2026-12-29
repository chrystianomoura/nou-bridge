// Mostra o que o filtro de notícias aceita e descarta, com as fontes de verdade.
// Uso: node scripts/testar-noticias.ts [arquivo.md]
import { readFileSync, writeFileSync } from 'node:fs'
import { coletar, filtrar, type TeamId } from '../worker/noticias.ts'

const retrato = JSON.parse(readFileSync('src/data/retrato.json', 'utf8'))
const agora = Date.now()
const quando = (ms: number) =>
  new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

let saida = '# Notícias filtradas (últimos 7 dias)\n'
for (const [time, nome] of [['che', 'Chelsea'], ['bar', 'Barcelona']] as [TeamId, string][]) {
  const { itens, falhas } = await coletar(time)
  const jogadores = retrato[time].elenco.map((j: { nome: string }) => j.nome)
  const { aceitas, descartadas } = filtrar(time, itens, jogadores, agora)
  saida += `\n## ${nome}: ${aceitas.length} entram, ${descartadas.length} ficam de fora\n\n`
  if (falhas.length) saida += `Fontes que falharam: ${falhas.join('; ')}\n\n`
  for (const n of aceitas) {
    const outros = n.tambemEm.length ? ` (também: ${n.tambemEm.join(', ')})` : ''
    saida += `- ${quando(n.publicada)} · **${n.fonte}** · [${n.titulo}](${n.link})${outros}${n.peloResumo ? ' — _pelo resumo_' : ''}\n`
  }
  saida += `\n### ${nome}: descartadas\n\n`
  for (const n of descartadas) saida += `- ${n.fonte} · ${n.titulo} — _${n.motivo}_\n`
}
if (process.argv[2]) writeFileSync(process.argv[2], saida)
console.log(saida)
