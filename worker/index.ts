import { Hono } from 'hono'
import { atualizar, INTERVALO, ler, ultimaColeta } from './banco'

interface Env {
  DB: D1Database
}

const app = new Hono<{ Bindings: Env }>().basePath('/api')

// Rota de teste. As rotas reais (notícias, jogos...) entram nas próximas etapas.
app.get('/health', (c) => c.json({ ok: true, app: 'nou-bridge' }))

app.get('/noticias/:time', async (c) => {
  const time = c.req.param('time')
  if (time !== 'che' && time !== 'bar') return c.json({ erro: 'time desconhecido' }, 404)
  const ultima = await ultimaColeta(c.env.DB, time)
  // Banco vazio: busca na hora. Velho: responde com o que tem e atualiza por trás.
  if (ultima === null) await atualizar(c.env.DB, time)
  else if (Date.now() - ultima > INTERVALO) c.executionCtx.waitUntil(atualizar(c.env.DB, time))
  return c.json({ noticias: await ler(c.env.DB, time) })
})

// TEMPORÁRIO: testa se a ESPN responde a pedidos feitos de dentro do Worker.
// Sai quando a camada de dados da ESPN existir.
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer'
const ESPN_V2 = 'https://site.api.espn.com/apis/v2/sports/soccer'
const testes: Record<string, string> = {
  jogos_passados: `${ESPN}/eng.1/teams/363/schedule`,
  jogos_futuros: `${ESPN}/eng.1/teams/363/schedule?fixture=true`,
  jogo_especifico: `${ESPN}/eng.league_cup/summary?event=401921842`,
  placares_do_dia: `${ESPN}/all/scoreboard`,
  elenco: `${ESPN}/esp.1/teams/83/roster`,
  tabela: `${ESPN_V2}/esp.1/standings`,
}
app.get('/teste-espn', async (c) => {
  const resultado = await Promise.all(
    Object.entries(testes).map(async ([nome, url]) => {
      const t0 = Date.now()
      try {
        const r = await fetch(url)
        const texto = await r.text()
        let json = false
        try { JSON.parse(texto); json = true } catch { /* não é JSON */ }
        return { nome, status: r.status, json, bytes: texto.length, ms: Date.now() - t0 }
      } catch (e) {
        return { nome, erro: String(e), ms: Date.now() - t0 }
      }
    }),
  )
  return c.json({ colo: (c.req.raw as Request & { cf?: { colo?: string } }).cf?.colo ?? 'local', resultado })
})

export default {
  fetch: app.fetch,
  // Chamado pelo Cron, a cada 15 minutos.
  async scheduled(_evento, env) {
    await Promise.all([atualizar(env.DB, 'che'), atualizar(env.DB, 'bar')])
  },
} satisfies ExportedHandler<Env>
