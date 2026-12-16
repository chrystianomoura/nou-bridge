# AGENTS.md — Nou Bridge

Guia para qualquer agente (ou pessoa) que for trabalhar neste projeto. Leia inteiro antes de começar. O [README.md](README.md) explica o produto; este arquivo explica **como trabalhar nele** e **o que já se sabe**, para ninguém redescobrir do zero.

## Em 30 segundos

- **O que é:** site para acompanhar tudo sobre o Chelsea e o Barcelona.
- **Nome oficial:** `Nou Bridge`. `noubridge` é só o nome da pasta.
- **Estado em 16/12/2026:** planejamento e design prontos. Nenhum código do app escrito.
- **Idioma:** interface, documentação e conversa em português do Brasil.

## Como trabalhar com o dono do projeto

- **Uma coisa de cada vez.** Faça a etapa pedida, mostre e pare. Não emende a próxima por conta própria.
- **Explique de forma didática** e justifique as decisões.
- Em mudanças visuais, **mostre funcionando** no Mac e no iPhone.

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
3. Quando um jogo termina, o Worker processa **só aquele jogo** e grava gols e assistências. Artilheiros da temporada são uma soma no D1. Não recalcule a temporada inteira a cada execução.
4. **O lido/não lido do dono é protegido.** O site será público (portfólio): só o dono escreve esse estado no D1, com uma chave. Visitante guarda o dele no próprio navegador.
5. **Nenhuma chave de API no front.**
6. Se uma fonte cair, manter o último dado bom em vez de mostrar tela vazia.
7. Dados que mudam cerca de uma vez por ano (troféus, uniformes) podem ser JSON no repositório.

## Design

Referência: `layouts-temporario/d2.html` (abra `layouts-temporario/index.html` para ver em Mac + iPhone). É um protótipo estático com dados inventados: **referência visual, não base de código**.

- Fontes: Barlow (texto) e Barlow Condensed (títulos e números, muitas vezes itálico 800)
- Chelsea: `--c:#1f5bff` `--c2:#00e1ff` `--bg:#050914` `--p:#0d1424`
- Barça: `--c:#c8105a` `--c2:#3b6dff` `--bg:#0c0510` `--p:#1a0d1f`
- Quatro abas: Notícias, Jogos, Temporada, Clube
- Trocar de time muda o tema inteiro, em um toque
- Breakpoint do protótipo: 760px
- **Atenção no iPhone:** as abas do protótipo ficam fixas embaixo, e o Safari tem a própria barra ali. Ajustar e testar para as duas não brigarem.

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
- **Não testado ainda: se responde a requisições vindas de um Cloudflare Worker.** Validar cedo. Plano B: o navegador chama a ESPN direto para o placar ao vivo.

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

## Problemas em aberto

- **Qualidade do feed** é o ponto mais importante do produto: a mesma notícia publicada por vários veículos deve aparecer uma vez só, e matéria que só cita o time de passagem não deve entrar. Ainda não há solução desenhada.
- Fotos dos jogadores que faltam.
- Uniformes da temporada atual (provável cadastro manual, uma vez por ano).
