# AGENTS.md — Nou Bridge

Guia para qualquer agente (ou pessoa) que for trabalhar neste projeto. Leia inteiro antes de começar. O [README.md](README.md) explica o produto; este arquivo explica **como trabalhar nele** e **o que já se sabe**, para ninguém redescobrir do zero.

## Em 30 segundos

- **O que é:** site para acompanhar tudo sobre o Chelsea e o Barcelona.
- **Nome oficial:** `Nou Bridge`. `noubridge` é só o nome da pasta.
- **Estado em 30/12/2026:** app em React com a tela de desktop e as abas do iPhone, visual aprovado. Notícias, jogos, tabelas e elenco são reais e se atualizam (Worker e banco D1, ainda só no computador). Nada publicado. Veja "Estado do projeto".
- **Idioma:** interface, documentação e conversa em português do Brasil.

## Como trabalhar com o dono do projeto

- **Uma coisa de cada vez.** Faça a etapa pedida, mostre e pare. Não emende a próxima por conta própria.
- **Explique de forma didática** e justifique as decisões.
- Em mudanças visuais, **mostre funcionando** no Mac e no iPhone.

## Estado do projeto

| Parte | Estado |
|---|---|
| `src/` | App em React. Jogos, tabelas e elenco vêm de `src/data/useDados.ts`; notícias, de `useNoticias.ts`; dados fixos dos clubes em `mock.ts`; o formato em `tipos.ts` |
| `worker/` | `espn.ts` (monta jogos, tabelas e elenco) e `noticias.ts` (fontes e filtro), ambos sem dependências; `banco.ts` (D1), `index.ts` (API `/api/dados/:time`, `/api/noticias/:time`, `/api/jogo/:liga/:id` e `/api/health`, Cron), `fotos.json` (jogador → foto) |
| `layouts-temporario/desktop/` | Protótipo desktop com dados gerados por script. **O app é a referência visual**; o app não usa mais nada daqui |
| `public/` | Escudos, 65 fotos de jogadores, uniformes, fotos de estádio e favicons, todos locais (créditos em `docs/CREDITOS.md`), e `_headers` (cabeçalhos de proteção) |
| `scripts/` | `gerar-dados.py` (só para o protótipo), `testar-noticias.ts` e `recortar-fundo.swift` (tira fundo de fotos no macOS) |
| Atualização | Cron a cada 15 min em `cloudflare.config.ts`; a API também renova dado com mais de 15 min quando alguém pede. Não publicado |
| Lidas | Selo "Nova" ou "Lida" na lista; abrir a notícia marca. Guardado no navegador (`src/data/useLidas.ts`), sem sincronizar entre aparelhos |

Comandos: `npm run dev` (porta 5173), `npm run build` (faz o type-check), `npm run lint`.
O app abre em `http://localhost:5173`. Os dados se atualizam sozinhos; o D1 local guarda o último dado bom.
`node scripts/testar-noticias.ts` mostra o que o filtro aceita e descarta, com o motivo. No computador o Cron não dispara sozinho; para forçar a coleta: `curl http://localhost:5173/cdn-cgi/local/scheduled`.
O protótipo abre em `http://localhost:5173/layouts-temporario/desktop/index.html?t=che` (ou `?t=bar`).

## Onde paramos (30/12/2026)

Nada foi publicado. O dono **aprovou o visual**. Tudo até o PR 9 está na `main`.

**Feito:**

- Jogos, tabelas, artilheiros e elenco vêm da ESPN pelo Worker e se atualizam sozinhos.
- Créditos das imagens em [docs/CREDITOS.md](docs/CREDITOS.md). O site não exibe créditos.
- Proteções da API e favicons (opção 1 de `layouts-temporario/favicon/`: ponte de um arco sobre as duas cores).
- Auditoria: corrigidos a trava ao girar o iPhone, os horários não confirmados, as telas em branco ou sem notícias e os status das copas e da Champions.

**Testes:** o que passou e o que não foi testado em [docs/TESTES.md](docs/TESTES.md).

**Falta:** o dono testar tudo. Só depois se decide se publica.

**Resultados recentes:** competição e data entre dois fios, escudos dos lados com o nome embaixo, placar no meio com "Vitória", "Empate" ou "Derrota" sob ele, e uma seta; tocar no jogo abre os gols. Escolhido após várias rodadas (`layouts-temporario/placar/`, `linha/`, `linha2/`): o dono não gostou de quadrado do V nem de + soltos.

**Gols e assistências:** tocar num resultado recente abre quem marcou e quem deu o passe (`/api/jogo/:liga/:id`, do `summary` da ESPN, só quando alguém abre; jogo completo fica guardado no D1). Em forma de tabela (minuto, escudo, gol, assistência), escolhida pelo dono entre seis opções (`layouts-temporario/gols/`) e aprovada. No Mac, o cartão de resultados mantém a altura e rola por dentro, para as notícias ao lado não se mexerem (o dono viu as alternativas e gostou assim).

**Lidas:** o dono escolheu os selos "Nova" e "Lida" entre seis opções (`layouts-temporario/lidas/`). Falta ele aprovar no app.

**Ainda sem decisão sobre entrar na primeira versão:** sincronizar as lidas entre aparelhos (chave do dono no D1); história, troféus e hall da fama na aba Clube.

O filtro de notícias fica como está por uma ou duas semanas de uso; o dono anota o que incomodar.

**Para testar no iPhone:** `npm run dev -- --host`, com o aparelho no mesmo Wi-Fi, abrindo `http://<IP do Mac>:5173` (`ipconfig getifaddr en0` mostra o IP).

## Decisões fechadas

Não reabra sem um motivo novo ou sem o dono pedir.

| Decisão | Motivo |
|---|---|
| Página web comum, **sem PWA** | Pedido explícito. Sem manifest, sem service worker |
| **Sem push** | É uma das dores que o projeto resolve |
| **Sem calendário assinável (.ics)** | Foi sugerido e recusado: o site será aberto todo dia |
| **Sem escalações** | Não há fonte gratuita confiável |
| **Notícias são a home** | É o motivo do acesso diário |
| **100% gratuito** | Orçamento zero. Não adicione serviço pago |
| Design **Broadcast** (layout 2) | Escolhido entre várias opções: "rápido para entender e funciona" |
| **Fotos oficiais dos clubes, com direitos reservados, no site** | O dono autorizou e assumiu o risco (site público de portfólio). Registrado em `docs/CREDITOS.md`. Não vale para outros tipos de download |

## Stack

- React + Vite + TypeScript + Tailwind
- TanStack Query no front
- Hono num Cloudflare Worker, que serve o site e a API
- Cloudflare D1 para persistência
- Cron Triggers do Worker para tarefas agendadas
- **Não usar:** Next.js, KV, GitHub Actions para dados, Supabase/Neon. As justificativas estão no README.

## Arquitetura pretendida

1. O front fala com a API do Worker. O Worker fala com as fontes externas, com cache.
2. Um Cron busca os RSS (por volta de cada 15 min) e grava as notícias no D1.
3. Jogos, tabelas e elenco são montados em `worker/espn.ts` e guardados prontos no D1. Os totais de gols e assistências vêm do `roster` da ESPN, sem processar jogo por jogo.
4. **Lido e não lido** fica no navegador de cada um. Ideia ainda sem decisão: sincronizar o do dono no D1, gravável só com uma chave.
5. **Nenhuma chave de API no front.**
6. Se uma fonte cair, manter o último dado bom em vez de mostrar tela vazia.
7. Dados que mudam cerca de uma vez por ano (troféus, uniformes) podem ser JSON no repositório.
8. **Proteções da API:** `/api/jogo` só responde jogos que o site lista; depois de uma tentativa, a API espera 2 minutos para voltar à fonte (`podeTentar`). Os cabeçalhos estão em `public/_headers`: **endereço externo novo precisa entrar na Content-Security-Policy**, senão o navegador bloqueia.

## Design

Referências, ambas **protótipos estáticos, não base de código**:

- `layouts-temporario/index.html` (usa `d2.html`): Mac + iPhone, dados inventados.
- `layouts-temporario/desktop/`: versão desktop "Foco em notícias", com dados reais. Arquivos: `index.html`, `lib.js`, `base.css` (blocos de ajuste só acrescentados no fim), `dados.js` (notícias inventadas), `real.js` (**gerado**, não edite à mão), `fotos.js` (nome do jogador → foto local).
- As três colunas do protótipo precisam terminar na mesma altura. Para conferir: `[...document.querySelectorAll('.g > *')].map(c=>Math.round(c.getBoundingClientRect().bottom+scrollY))`.

- Fontes: Barlow (texto) e Barlow Condensed (títulos e números, muitas vezes itálico 800)
- Chelsea: `--c:#1f5bff` `--c2:#00e1ff` `--bg:#050914` `--p:#0d1424`
- Barça: `--c:#c8105a` `--c2:#3b6dff` `--bg:#0c0510` `--p:#1a0d1f`
- **Mac:** tudo numa tela só, **sem abas** (pedido do dono). Três colunas que terminam na mesma altura; abaixo de 1280px a da direita desce
- **iPhone:** quatro abas embaixo (Notícias, Jogos, Temporada, Clube)
  - Notícias: só notícias. Jogos: próximo jogo, campanha na liga, próximos e resultados. Temporada: competições e tabela. Clube: elenco e informações (uniforme trocado por setas)
  - A barra é de vidro (`BarraAbas.tsx`): só ícones, a ativa abre com o nome, e a do Clube é o escudo do time escolhido
- Trocar de time: pelos escudos oficiais no cabeçalho (Barça à esquerda, Chelsea à direita), que mudam o tema inteiro
- **Em qualquer confronto, o mandante fica à esquerda** (o cabeçalho não é confronto)
- Cartão do próximo jogo: os números são da competição daquele jogo; em copa e mata-mata, "Fase" no lugar de "Posição"
- Tabelas: o time do usuário com a cor cheia, preso ao rolar, sem borda de outra cor
- Elenco: carrossel por número da camisa. As fotos dele não usam sombra no contorno, porque travava a rolagem
- Breakpoint: 760px
- **Atenção no iPhone:** as abas ficam fixas embaixo, e o Safari tem a própria barra ali. Ajustar e testar para as duas não brigarem.

## Dados e fotos (como foi feito)

- `python3 scripts/gerar-dados.py` leva uns 45 s e reescreve `real.js` (jogos, tabelas, artilheiros, elenco completo). Os totais de gols e assistências por jogador vêm do endpoint `sports.core.api.espn.com/v2/sports/soccer/leagues/{liga}/seasons/2026/types/1/athletes/{id}/statistics/0` (só funciona fora do Worker; no app, use o `roster`, ver abaixo).
- Fotos de jogadores: a ESPN quase não tem, então usamos as **páginas oficiais dos clubes**: fcbarcelona.com (`/en/football/first-team/players` e `/barca-b/players`; as imagens exigem `?width=600&height=600` e cabeçalhos de navegador) e chelseafc.com (`/en/teams/mens-profiles`, imagens em `img.chelseafc.com`, já sem fundo). Tratamento: `scripts/recortar-fundo.swift` e corte 240×240. Detalhes em `docs/CREDITOS.md`.
- Uniformes 2026/27: Nike e loja oficial do Barça. Estádios: Wikimedia Commons (CC BY-SA). Origem e autores em [docs/CREDITOS.md](docs/CREDITOS.md). Por decisão do dono, **o site não exibe créditos**.
- Dados do clube conferidos em 21/12/2026: Chelsea, presidente **Jason Gannon** ("President of Chelsea FC" no site oficial; o cargo de chairman está vago), técnico Xabi Alonso. Barça: presidente Joan Laporta, técnico Hansi Flick.
- Outras APIs de esporte gratuitas foram varridas à procura de fotos oficiais: nenhuma entrega (ESPN 3/30 Chelsea e 0/35 Barça; TheSportsDB só recortes de comunidade; Sofascore bloqueia; API-Football tem 100 req/dia).

## Regras do ambiente de trabalho

- Depois de cada ajuste visual, **recarregue a guia do Chrome que já está aberta**; nunca abra guia nova.
- Não publique nada fora (deploy, push, serviços) sem o dono autorizar.

## O que já foi testado (16/12/2026)

### ESPN (não oficial, sem chave)

IDs: **Chelsea `363`**, **Barcelona `83`**.

```
Base: https://site.api.espn.com/apis/site/v2/sports/soccer

Jogos passados    {base}/{liga}/teams/{id}/schedule
Jogos futuros     {base}/{liga}/teams/{id}/schedule?fixture=true
Jogo específico   {base}/{liga}/summary?event={eventId}
Placares do dia   {base}/all/scoreboard
Elenco            {base}/{liga}/teams/{id}/roster
Notícias (inglês) {base}/{liga}/news?team={id}
Tabela            https://site.api.espn.com/apis/v2/sports/soccer/{liga}/standings
Escudo            https://a.espncdn.com/i/teamlogos/soccer/500/{id}.png   (escuro: /500-dark/)
```

Ligas: `eng.1`, `eng.fa`, `eng.league_cup`, `eng.charity`, `esp.1`, `esp.copa_del_rey`, `esp.super_cup`, `uefa.champions`. Existe também `all`.

O que se sabe:

- `all` inclui amistosos. Para estatística oficial, consulte liga por liga.
- Gols e assistências por jogador: no `summary`, em `rosters[].roster[].stats` (`totalGoals`, `goalAssists`). Minuto e autores de cada gol: em `keyEvents` com `scoringPlay`.
- Gol contra não é atribuído a jogador do time, então a soma dos artilheiros pode ser menor que o total de gols.
- Tabela existe para `eng.1`, `esp.1` e `uefa.champions`. Copas (mata-mata) voltaram sem tabela.
- Elenco vem com número e posição. **Foto quase nunca vem** (3 de 30 no Chelsea, 0 de 35 no Barça).
- Responde com `Access-Control-Allow-Origin: *`.
- **Responde a um Cloudflare Worker** (testado em 28/12/2026, datacenter GRU): jogos passados e futuros, placares do dia, `summary` com os lances de gol, elenco e tabelas de `eng.1` e `esp.1`.
- **`sports.core.api.espn.com` é bloqueado no Worker** (403, mesmo com User-Agent de navegador), embora responda no Mac. Não use esse endereço no app.
- **`worker/espn.ts` faz cerca de 14 pedidos por time** (28 no Cron, mais 14 das notícias; o plano grátis permite 50 por execução). Ao acrescentar fonte ou competição, refaça a conta.
- **Totais de gols e assistências por jogador: use o `roster`** (`athletes[].statistics.splits.categories[].stats[]`, campos `totalGoals` e `goalAssists`), uma chamada por time e competição. Em 28/12/2026 bateu com o `sports.core` em todos os jogadores de `eng.1` (Chelsea) e de `esp.1` e `uefa.champions` (Barça). Nas copas não foi comparado. Alguns jogadores vêm sem estatística.

### Outras fontes

| Fonte | Situação |
|---|---|
| RSS BBC, The Guardian, Google Notícias pt-BR | Funcionaram. Não testados a partir de um Worker |
| Wikidata | Trouxe fundação (`P571`), presidente (`P488`), estádio (`P115`). IDs: Chelsea `Q9616`, Barça `Q7156` |
| Wikimedia Commons | Tem fotos do Stamford Bridge; o Wikidata aponta uma foto do Camp Nou. Dar crédito conforme a licença. Fotos de jogadores não testadas |
| TheSportsDB (chave pública `123`) | Tem uniformes, mas incompletos e de temporadas antigas. Grátis é bem limitado (30 req/min) |
| OpenFootAPI | Reserva. Sem EFL Cup, Supercopa e Community Shield. Ao vivo ruim. 5.000 req/mês no grátis. IDs do mesmo time mudam por campeonato |
| football-data.org | Reserva. Só a documentação foi lida. Sem FA Cup e Copa del Rey no grátis, ao vivo é pago |
| API-Football | Nunca testada. Saiu do plano porque a ESPN cobriu o ao vivo |

### Sites oficiais

- Palmarés do Barça: https://www.fcbarcelona.com/en/football/first-team/honours
- Lendas do Barça: https://www.fcbarcelona.com/en/club/history/legendary-players
- História do Chelsea (com link para o *Trophy Cabinet*): https://www.chelseafc.com/en/history
- Não foi encontrado hall da fama oficial **do clube** Chelsea. O da Premier League é da liga; não apresentar como se fosse do clube.

## Notícias: como funciona e o que já se sabe

- **Fontes:** ge, Gazeta Esportiva, ESPN Brasil, Trivela, Sky Sports, BBC e Guardian. Trivela e Sky **não foram testadas a partir de um Worker**.
- **Google Notícias recusa o Worker** (503, testado em 28/12/2026), embora responda no Mac. BBC, Guardian, ge, Gazeta, ESPN e Bing responderam.
- Descartadas pelo dono ou por ruído: Mundo Deportivo (publica demais e mistura modalidades), Placar, UOL, Jovem Pan.
- **Filtro:** título cita o time, o treinador ou um jogador, ou o começo do resumo cita duas vezes; junta repetidas; tira vídeos, futebol feminino, outras modalidades e guias de jogo. Funciona por palavras: deixa passar menção de passagem e não junta a mesma notícia em idiomas diferentes.
- O banco guarda 30 dias. A tela mostra as dos últimos 7 e, se forem menos de 12, completa com as anteriores.
- **Leitura:** painel dentro do site com até 1.500 letras do que a fonte envia no feed, e botão para o original. **Não copiar a matéria inteira** das páginas (direito autoral).
- Lista: todas as notícias com a mesma altura.

## Problemas em aberto

- **Qualidade do feed** é o ponto mais importante do produto. Há um primeiro filtro (acima); o dono vai usar por uma ou duas semanas antes de refinar.
- As lidas não sincronizam entre aparelhos: cada navegador guarda as suas.
- A campanha na aba Jogos (e no Mac) é sempre a da liga, mesmo quando o próximo jogo é de copa ou Champions.
- A tradução de "Knockout Round Playoffs" (repescagem da Champions) no `gerar-dados.py` não foi confirmada com a ESPN.
- **Processamento no plano grátis:** o limite é de 10 ms por execução (pedido ou Cron), e a coleta dos dois times mediu cerca de 40 ms no Mac, sem contar o banco. Medir na primeira publicação; provavelmente será preciso dividir o trabalho.
- Jogo adiado ou cancelado pode aparecer como próximo: falta ver como a ESPN o informa.
- Da auditoria, itens leves: "1 jogos" na primeira rodada; o iPhone baixa as imagens da tela do Mac, que fica escondida; o negrito 700 da Barlow não é carregado; acessibilidade (o time de cada gol só aparece no escudo, falta `h1`, a animação ignora "reduzir movimento", as abas não têm `tabpanel`); `/api/noticias` refiltra tudo a cada visita.
- Sem uso no código: `sigla` em `mock.ts`, `pos` e `pts` no `Retrato`. Repetições: dados dos times em três lugares, `TeamId` em dois, mandante e visitante em três componentes.
- Uniformes são cadastro manual, uma vez por temporada.
