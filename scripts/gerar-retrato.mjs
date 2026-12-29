// Recorta o real.js do protótipo para o app (src/data/retrato.json).
// Uso: python3 scripts/gerar-dados.py && node scripts/gerar-retrato.mjs
// Provisório: sai quando o Worker passar a buscar a ESPN.
import { readFileSync, writeFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const ler = (arquivo, nome) => runInNewContext(`${readFileSync(`layouts-temporario/desktop/${arquivo}`, 'utf8')};${nome}`)
const REAL = ler('real.js', 'REAL')
const FOTOS = ler('fotos.js', 'FOTOS')

const comFoto = ([nome, total]) => ({ nome, total, foto: FOTOS[nome] ?? null })
const campos = ['meId', 'advId', 'adv', 'dia', 'data', 'hora', 'est', 'ligaProx', 'pos', 'pts', 'jogosLiga', 'rec', 'nums', 'comp']

const saida = {}
for (const [time, d] of Object.entries(REAL)) {
  saida[time] = {
    ...Object.fromEntries(campos.map((c) => [c, d[c]])),
    artilheiro: d.art[0],
    assistente: d.ass[0],
    res: d.res.slice(0, 4),
    prox: d.prox.slice(0, 3),
    competicoes: d.torn.map((c) => ({
      nome: c.n,
      artilheiros: c.art.slice(0, 3).map(comFoto),
      assistencias: c.ass.slice(0, 3).map(comFoto),
      tabela: c.tab?.map(([pos, nome, jogos, , pontos, id]) => ({ pos, nome, jogos, pontos, id })) ?? null,
      fases: c.fases ?? [],
      status: c.status ?? [],
      mata: c.mata ?? null,
    })),
    elenco: [...d.elencoFull]
      .sort((a, b) => (Number(a[0]) || 999) - (Number(b[0]) || 999))
      .map(([numero, nome, posicao]) => ({ numero: Number(numero) || null, nome, posicao, foto: FOTOS[nome] ?? null })),
  }
}
writeFileSync('src/data/retrato.json', JSON.stringify(saida, null, 1))
