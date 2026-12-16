# Nou Bridge

Tudo sobre o **Chelsea** e o **Barcelona** num site só.

O nome junta os dois estádios, **Camp Nou** e **Stamford Bridge**. E *nou* significa "novo" em catalão, então também se lê como "ponte nova": uma ponte entre os dois times.

> **Estado atual (16/12/2026):** planejamento concluído e design escolhido. Nenhum código do app foi escrito ainda.

## Por que este projeto existe

Para acompanhar dois times, eu precisava entrar todo dia no ge, na ESPN e no UOL Esportes, clicar demais e filtrar o que não me interessava. O Sofascore resolve parte disso, mas enche de notificação.

A ideia é simples: abrir **um** site, todo dia, e saber tudo sobre o Chelsea ou o Barça. Sem push. Eu entro quando quero.

É um projeto de uso pessoal e também uma peça de portfólio.

## O que ele vai ter

O site tem quatro abas, e um botão que troca Chelsea ↔ Barça em um toque.

| Aba | Conteúdo |
|---|---|
| **Notícias** (home) | Próximo jogo no topo e o feed de notícias dos últimos dias, marcando o que já foi lido |
| **Jogos** | Placar ao vivo, próximos jogos, jogos anteriores, quem fez gol e quem deu assistência |
| **Temporada** | Competições em disputa, tabelas, artilheiros por competição e da temporada, assistências, elenco com número e posição |
| **Clube** | Emblema, fundação, presidente, história, troféus por competição, estádio com fotos, uniformes e hall da fama (quando existe um oficial) |

## As decisões, e o porquê de cada uma

### Produto

- **Notícias são a home.** O motivo de abrir o site todo dia são as notícias. Se elas ficassem numa aba secundária, o site não substituiria o ge.
- **É uma página no navegador, não um PWA.** Nada para instalar. Abre no Safari ou no Chrome e pronto.
- **Sem notificações.** O excesso de push é um dos problemas que o projeto quer resolver.
- **Sem calendário assinável.** Foi considerado, mas é desnecessário: o site será aberto diariamente de qualquer forma.
- **Sem escalações.** Não encontramos uma forma confiável e gratuita de ter esse dado.
- **Custo zero.** Toda escolha de API e de infraestrutura precisa caber em plano gratuito.
- **Mac e iPhone têm o mesmo peso.** A experiência precisa ser excelente nos dois.

### Design

Foram desenhadas duas rodadas de layouts. O escolhido foi o **Broadcast**, inspirado nos grafismos de transmissão de futebol na TV.

Ganhou porque é **rápido de entender e funciona**: em um segundo dá para ver quem joga, quando joga e o que tem de notícia nova.

- Fundo escuro, com a cor do time no destaque (azul e ciano no Chelsea, magenta e azul no Barça)
- Tipografia [Barlow e Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed)
- Próximo jogo em formato de "placar de TV", com as notícias em "Últimas"

Para ver o protótipo, abra `layouts-temporario/index.html` no navegador. Os dados nele são inventados.

### De onde vêm os dados

Nenhuma API gratuita entrega tudo sozinha, então a gente cruza fontes. Cada uma entra onde é boa.

| Dado | Fonte | Por quê |
|---|---|---|
| Jogos, placar ao vivo, tabelas, elenco, gols, escudos | **ESPN** (API pública, não oficial) | Nos testes, cobriu as competições dos dois times, inclusive as copas, sem chave |
| Notícias | **RSS** do Google Notícias (pt-BR), BBC e The Guardian | Gratuitos e funcionaram nos testes |
| Fotos de jogadores e uniformes | **TheSportsDB**, **Wikimedia Commons** e cadastro manual | A ESPN quase não tem fotos de jogadores |
| Fundação, presidente, estádio | **Wikidata** e **Wikimedia Commons** | Dados abertos |
| História | **Wikipedia** e sites oficiais | Disponível em português |
| Troféus e hall da fama | **Sites oficiais dos clubes** | É a fonte de verdade, e muda pouco |
| Reserva | **OpenFootAPI** e **football-data.org** | A ESPN não é oficial e pode mudar sem aviso |

### Stack

| Camada | Escolha | Por que ela | O que foi descartado |
|---|---|---|---|
| Front | React + Vite + TypeScript + Tailwind | Produtivo, e React tem peso num portfólio | **Next.js**: SSR e complexidade que um app de 4 abas não usa. **SvelteKit**: seria bom, mas React vale mais no portfólio |
| Dados no front | TanStack Query | Já resolve polling do placar, cache e atualização ao voltar para a aba | **WebSocket**: a ESPN não envia eventos, seria polling do mesmo jeito |
| API | Hono em um Cloudflare Worker | Leve, gratuito, e o mesmo Worker serve o site | Front e back separados: dois deploys e CORS sem necessidade |
| Banco | Cloudflare D1 | Guarda notícias, gols e o lido/não lido num lugar só | **KV**: 1.000 escritas/dia no grátis e propagação lenta. **Supabase/Neon**: um serviço a mais sem ganho |
| Tarefas agendadas | Cron Trigger do Worker | Busca notícias e processa cada jogo que termina | **GitHub Actions**: desnecessário, já que só o jogo novo é processado e somado ao que está no banco |

## Como funciona

```
         iPhone / Mac
              │
       React + Vite + Tailwind
              │
     ┌────────▼─────────┐
     │ Cloudflare Worker│   serve o site + API (Hono)
     └──┬────────────┬──┘
        │            │
       D1         ESPN + RSS
  notícias, gols,
   lido/não lido
        ▲
        └── Cron do Worker
            · a cada 15 min: busca notícias
            · jogo acabou: soma gols e assistências
```

## Limitações conhecidas

- A API da ESPN **não é oficial** e pode mudar ou sair do ar.
- Artilheiros e assistências são **calculados por nós**, somando jogo a jogo. Podem ter pequenas diferenças em relação aos números oficiais.
- Alguns jogadores vão ficar **sem foto**.
- Não encontramos um **hall da fama oficial do Chelsea** (o do Barça existe).

## Próximos passos

Um de cada vez, nesta ordem:

- [x] Definir o produto e testar se os dados existem de graça
- [x] Escolher o design
- [x] Escolher a stack e o nome
- [x] Criar o repositório e a documentação
- [ ] Criar a estrutura do projeto com o design Broadcast e as 4 abas
- [ ] Confirmar que a ESPN responde a partir de um Cloudflare Worker
- [ ] Notícias reais, com lido/não lido
- [ ] Placar ao vivo, artilheiros e tabelas
- [ ] Aba Clube

---

Vai trabalhar no código, sendo pessoa ou agente? Leia o [AGENTS.md](AGENTS.md).
