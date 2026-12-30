import { Hono } from 'hono'
import { secureHeaders } from 'hono/secure-headers'
import { atualizar, atualizarDados, INTERVALO, jogoDoSite, ler, lerDados, lerGols, podeTentar, ultimaColeta } from './banco'

interface Env {
  DB: D1Database
}

const app = new Hono<{ Bindings: Env }>().basePath('/api')

// Os arquivos do site recebem os cabeçalhos de public/_headers; a API, estes.
app.use(secureHeaders())

app.get('/health', (c) => c.json({ ok: true, app: 'nou-bridge' }))

app.get('/noticias/:time', async (c) => {
  const time = c.req.param('time')
  if (time !== 'che' && time !== 'bar') return c.json({ erro: 'time desconhecido' }, 404)
  const ultima = await ultimaColeta(c.env.DB, time)
  // Banco vazio: busca na hora. Velho: responde com o que tem e atualiza por trás.
  const velho = ultima === null || Date.now() - ultima > INTERVALO
  if (velho && (await podeTentar(c.env.DB, `noticias:${time}`))) {
    if (ultima === null) await atualizar(c.env.DB, time)
    else c.executionCtx.waitUntil(atualizar(c.env.DB, time))
  }
  const noticias = await ler(c.env.DB, time)
  // Banco ainda sem nenhuma coleta (outra visita pode estar fazendo): não é "nenhuma notícia".
  // Com erro, a tela tenta de novo sozinha em poucos segundos.
  if (!noticias.length && (await ultimaColeta(c.env.DB, time)) === null) return c.json({ erro: 'ainda sem notícias' }, 503)
  return c.json({ noticias })
})

// Jogos, tabelas e elenco.
app.get('/dados/:time', async (c) => {
  const time = c.req.param('time')
  if (time !== 'che' && time !== 'bar') return c.json({ erro: 'time desconhecido' }, 404)
  const guardado = await lerDados(c.env.DB, time)
  // Mesma regra das notícias: responde com o que tem e atualiza por trás.
  if (guardado) {
    if (Date.now() - guardado.quando > INTERVALO && (await podeTentar(c.env.DB, `dados:${time}`)))
      c.executionCtx.waitUntil(atualizarDados(c.env.DB, time))
    return c.json(guardado.retrato)
  }
  if (!(await podeTentar(c.env.DB, `dados:${time}`))) return c.json({ erro: 'ESPN indisponível' }, 503)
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
  // Os dois entram no endereço da ESPN: só passam os jogos que o próprio site listou.
  if (!(await jogoDoSite(c.env.DB, liga, id))) return c.json({ erro: 'jogo desconhecido' }, 404)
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
