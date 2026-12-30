import { Hono } from 'hono'
import { atualizar, atualizarDados, INTERVALO, ler, lerDados, lerGols, ultimaColeta } from './banco'
import { LIGAS } from './espn'

interface Env {
  DB: D1Database
}

const app = new Hono<{ Bindings: Env }>().basePath('/api')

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

// Jogos, tabelas e elenco.
app.get('/dados/:time', async (c) => {
  const time = c.req.param('time')
  if (time !== 'che' && time !== 'bar') return c.json({ erro: 'time desconhecido' }, 404)
  const guardado = await lerDados(c.env.DB, time)
  // Mesma regra das notícias: responde com o que tem e atualiza por trás.
  if (guardado) {
    if (Date.now() - guardado.quando > INTERVALO) c.executionCtx.waitUntil(atualizarDados(c.env.DB, time))
    return c.json(guardado.retrato)
  }
  try {
    return c.json(await atualizarDados(c.env.DB, time))
  } catch (e) {
    console.error(`dados ${time}:`, e)
    return c.json({ erro: 'ESPN indisponível' }, 503)
  }
})

// Gols e assistências de um jogo encerrado, pedido só quando alguém abre o resultado.
app.get('/jogo/:liga/:id', async (c) => {
  const { liga, id } = c.req.param()
  // Só competições conhecidas e id numérico: os dois entram no endereço da ESPN.
  if (!LIGAS.has(liga) || !/^\d{1,12}$/.test(id)) return c.json({ erro: 'jogo desconhecido' }, 404)
  try {
    const gols = await lerGols(c.env.DB, liga, id)
    return gols ? c.json(gols) : c.json({ erro: 'jogo desconhecido' }, 404)
  } catch (e) {
    console.error(`gols ${liga}/${id}:`, e)
    return c.json({ erro: 'ESPN indisponível' }, 503)
  }
})

export default {
  fetch: app.fetch,
  // Chamado pelo Cron, a cada 15 minutos. Uma falha não impede as outras tarefas.
  async scheduled(_evento, env) {
    const resultados = await Promise.allSettled(
      (['che', 'bar'] as const).flatMap((time) => [atualizar(env.DB, time), atualizarDados(env.DB, time)]),
    )
    for (const r of resultados) if (r.status === 'rejected') console.error('cron:', r.reason)
  },
} satisfies ExportedHandler<Env>
