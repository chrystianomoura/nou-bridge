# AGENTS.md — Nou Bridge

Guia para qualquer agente (ou pessoa) que for trabalhar neste projeto. Leia inteiro antes de começar. O [README.md](README.md) explica o produto; este arquivo explica **como trabalhar nele** e **o que já se sabe**, para ninguém redescobrir do zero.

## Em 30 segundos

- **O que é:** site para acompanhar tudo sobre o Chelsea e o Barcelona.
- **Nome oficial:** `Nou Bridge`. `noubridge` é só o nome da pasta.
- **Estado em 29/12/2026:** app em React com a tela de desktop e as abas do iPhone. As **notícias são reais** (coleta no Worker, banco D1 local); jogos, tabelas e elenco ainda são um retrato da ESPN que não se atualiza sozinho. Nada publicado. Veja "Estado do projeto".
- **Idioma:** interface, documentação e conversa em português do Brasil.

## Como trabalhar com o dono do projeto

- **Uma coisa de cada vez.** Faça a etapa pedida, mostre e pare. Não emende a próxima por conta própria.
- **Explique de forma didática** e justifique as decisões.
- Em mudanças visuais, **mostre funcionando** no Mac e no iPhone.

## Estado do projeto

| Parte | Estado |
|---|---|
| `src/` | App em React. Lê `src/data/retrato.json` (**gerado**, não edite à mão) junto com os dados fixos dos clubes (`src/data/mock.ts`). As notícias vêm da API (`src/data/useNoticias.ts`) |
| `worker/` | `noticias.ts` (fontes e filtro, sem dependências), `banco.ts` (D1), `index.ts` (API `/api/noticias/:time`, Cron e a rota **temporária** `/api/teste-espn`) |
| `layouts-temporario/desktop/` | Protótipo desktop com dados reais gerados por script. Já portado para o app; **o app é a referência visual agora**, e o `real.js` daqui ainda alimenta o retrato |
| `public/` | Escudos, 65 fotos de jogadores, uniformes e fotos de estádio, todos locais, cada pasta com seu arquivo de créditos |
| `scripts/` | `gerar-dados.py` (gera o `real.js` com a ESPN), `gerar-retrato.mjs` (recorta o `real.js` para o app) e `recortar-fundo.swift` (tira fundo de fotos no macOS) |
| Notícias | Funcionando no computador: D1 local e Cron a cada 15 min em `cloudflare.config.ts`. Não publicadas |
| Placar ao vivo, ESPN no Worker, lido/não lido | Não começados |

Comandos: `npm run dev` (porta 5173), `npm run build` (faz o type-check), `npm run lint`.
O app abre em `http://localhost:5173`. Para atualizar os dados dele: `python3 scripts/gerar-dados.py && node scripts/gerar-retrato.mjs`.
`node scripts/testar-noticias.ts` mostra o que o filtro aceita e descarta, com o motivo. No computador o Cron não dispara sozinho; para forçar a coleta: `curl http://localhost:5173/cdn-cgi/local/scheduled`.
O protótipo abre em `http://localhost:5173/layouts-temporario/desktop/index.html?t=che` (ou `?t=bar`).

## Onde paramos (29/12/2026)

A `main` tem tudo, e nada foi publicado.

**Feito na última rodada:**

- Notícias reais, filtradas, com leitura dentro do site ([PR 5](https://github.com/chrystianomoura/nou-bridge/pull/5)). Na lista, todas com a mesma altura; com poucas recentes, completa até 12.
- iPhone ([PR 6](https://github.com/chrystianomoura/nou-bridge/pull/6)): abas reorganizadas, barra de vidro com o escudo do time, uniforme por setas, textos maiores que acompanham a largura da tela, elenco alinhado (duas cartas por vez abaixo de 360px) e dados do clube centralizados.
- O iPhone foi ajustado e medido em 320, 375 e 390px **simulados**. Falta a confirmação do dono no Safari de um aparelho real, principalmente da barra de vidro e da barra do próprio Safari.

**Para onde vamos** (ordem sugerida, o dono ainda não decidiu):

1. Conferir o app no iPhone de verdade e ajustar o que aparecer.
2. Marcar o que já foi lido (notícia aberta fica apagada; primeiro no navegador, depois sincronizado com a chave do dono no D1).
3. Publicar na Cloudflare (só com autorização). Antes: créditos visíveis das fotos de estádio e remover a rota `/api/teste-espn`. Depois: medir o tempo da coleta no plano grátis e testar Trivela e Sky a partir do Worker.
4. Trocar o `retrato.json` pela ESPN no Worker, para jogos, tabelas e elenco se atualizarem sozinhos.
5. Placar ao vivo (o cartão volta à aba Jogos quando existir).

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
| **Placar ao vivo está no escopo** | Decidido desde o início |
| **Notícias são a home** | É o motivo do acesso diário |
| **100% gratuito** | Orçamento zero. Não adicione serviço pago |
| Design **Broadcast** (layout 2) | Escolhido entre várias opções: "rápido para entender e funciona" |
| **Fotos oficiais dos clubes, com direitos reservados, no site** | O dono autorizou e assumiu o risco (site público de portfólio). Registrado em `public/jogadores/CREDITOS.md`. Não vale para outros tipos de download |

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
3. Quando um jogo termina, o Worker processa **só aquele jogo** e grava gols e assistências. Artilheiros da temporada são uma soma no D1. Não recalcule a temporada inteira a cada execução. (Os totais por competição também vêm prontos no `roster` da ESPN, ver "O que já foi testado"; avaliar antes de construir a soma.)
4. **O lido/não lido do dono é protegido.** O site será público (portfólio): só o dono escreve esse estado no D1, com uma chave. Visitante guarda o dele no próprio navegador.
5. **Nenhuma chave de API no front.**
6. Se uma fonte cair, manter o último dado bom em vez de mostrar tela vazia.
7. Dados que mudam cerca de uma vez por ano (troféus, uniformes) podem ser JSON no repositório.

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
- Fotos de jogadores: a ESPN quase não tem, então usamos as **páginas oficiais dos clubes**: fcbarcelona.com (`/en/football/first-team/players` e `/barca-b/players`; as imagens exigem `?width=600&height=600` e cabeçalhos de navegador) e chelseafc.com (`/en/teams/mens-profiles`, imagens em `img.chelseafc.com`, já sem fundo). Tratamento: `scripts/recortar-fundo.swift` e corte 240×240. Detalhes em `public/jogadores/CREDITOS.md`.
- Uniformes 2026/27: Nike e loja oficial do Barça, ver `public/uniformes/LEIA-ME.md`. Estádios: Wikimedia Commons (CC BY-SA), ver `public/estadios/CREDITOS.md`. **O nome do autor ainda precisa aparecer no site.**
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
- Ao vivo: o relógio avançou normalmente num jogo acompanhado por 4 minutos. **Atraso na atualização do placar após um gol não foi medido.**
- Responde com `Access-Control-Allow-Origin: *`.
- **Responde a um Cloudflare Worker** (testado em 28/12/2026, datacenter GRU): jogos passados e futuros, placares do dia, `summary` com os lances de gol, elenco e tabelas de `eng.1` e `esp.1`. Não testado: copas, Champions e placar durante um jogo ao vivo.
- **`sports.core.api.espn.com` é bloqueado no Worker** (403, mesmo com User-Agent de navegador), embora responda no Mac. Não use esse endereço no app.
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
- Créditos visíveis no site (autores das fotos de estádio, CC BY-SA).
- Testar no Safari do iPhone de verdade (só foi conferido em largura simulada).
- O estado lido/não lido ainda não existe no app.
- A campanha na aba Jogos (e no Mac) é sempre a da liga, mesmo quando o próximo jogo é de copa ou Champions.
- A tradução de "Knockout Round Playoffs" (repescagem da Champions) no `gerar-dados.py` não foi confirmada com a ESPN.
- Na primeira publicação, medir se a coleta cabe no tempo de processamento do plano grátis; se não, dividir por time.
- Trocar o `retrato.json` pela camada da ESPN no Worker.
- Uniformes são cadastro manual, uma vez por temporada.
