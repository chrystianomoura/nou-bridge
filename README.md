# Nou Bridge

Tudo sobre o **Chelsea** e o **Barcelona** num site só.

O nome junta os dois estádios, **Camp Nou** e **Stamford Bridge**. E *nou* significa "novo" em catalão, então também se lê como "ponte nova": uma ponte entre os dois times.

> **Estado atual (30/12/2026):** o app tem a tela de desktop e as abas do iPhone, com **notícias, jogos, tabelas e elenco reais** e atualização automática, por enquanto só no computador. Nada publicado ainda.

## Por que este projeto existe

Para acompanhar dois times, eu precisava entrar todo dia no ge, na ESPN e no UOL Esportes, clicar demais e filtrar o que não me interessava. O Sofascore resolve parte disso, mas enche de notificação.

A ideia é simples: abrir **um** site, todo dia, e saber tudo sobre o Chelsea ou o Barça. Sem push. Eu entro quando quero.

É um projeto de uso pessoal e também uma peça de portfólio.

## O que ele vai ter

Os escudos no topo trocam Chelsea ↔ Barça em um toque. No **Mac** tudo cabe numa tela só, sem abas. No **iPhone** o conteúdo se divide em quatro abas.

| Aba | Conteúdo |
|---|---|
| **Notícias** (home) | O feed de notícias dos últimos dias, marcando o que já foi lido |
| **Jogos** | Próximo jogo, campanha na liga, próximos jogos, resultados, quem fez gol e quem deu assistência |
| **Temporada** | Competições em disputa, tabelas, artilheiros por competição e da temporada, assistências |
| **Clube** | Elenco com número e posição, emblema, fundação, presidente, história, troféus por competição, estádio com fotos, uniformes e hall da fama (quando existe um oficial) |

No iPhone, a barra de abas é de vidro, e o ícone do Clube é o escudo do time escolhido. Cada notícia mostra "Nova" ou "Lida" (guardado no navegador). Tocar num resultado mostra quem fez os gols e quem deu as assistências. História, troféus e hall da fama ainda não existem.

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
- Próximo jogo em formato de "placar de TV", com o mandante à esquerda e os números da competição daquele jogo
- O seu time aparece destacado nas tabelas e continua à vista quando você rola

Para ver o app: `npm run dev` e abra `http://localhost:5173`.

Para ver os protótipos:

- `layouts-temporario/index.html` abre direto no navegador (Mac + iPhone, dados inventados).
- A versão desktop com dados reais roda com `npm run dev`, em `http://localhost:5173/layouts-temporario/desktop/index.html?t=che` (troque por `?t=bar` para o Barça).

### De onde vêm os dados

Nenhuma API gratuita entrega tudo sozinha, então a gente cruza fontes. Cada uma entra onde é boa.

| Dado | Fonte | Por quê |
|---|---|---|
| Jogos, tabelas, elenco, gols, escudos | **ESPN** (API pública, não oficial) | Nos testes, cobriu as competições dos dois times, inclusive as copas, sem chave |
| Notícias | **RSS** do ge, Gazeta Esportiva, Trivela, Sky Sports, BBC e The Guardian, e a API da ESPN em português | Responderam nos testes; o Google Notícias recusa pedidos vindos da Cloudflare |
| Fotos de jogadores | **Páginas oficiais dos clubes** (chelseafc.com e fcbarcelona.com) | A ESPN quase não tem fotos, e nenhuma API gratuita entrega as oficiais |
| Uniformes | Fotos de produto da Nike e da loja do Barça, cadastro manual | Muda uma vez por temporada |
| Fundação, presidente, treinador, estádio | **Sites oficiais**, cadastro manual em `src/data/mock.ts` | Muda pouco |
| Fotos dos estádios | **Wikimedia Commons** | Licença livre |
| História, troféus e hall da fama (ainda não feitos) | **Sites oficiais dos clubes** são o candidato | É a fonte de verdade, e muda pouco |
| Reserva (não usada) | **OpenFootAPI** e **football-data.org** | A ESPN não é oficial e pode mudar sem aviso |

### Stack

| Camada | Escolha | Por que ela | O que foi descartado |
|---|---|---|---|
| Front | React + Vite + TypeScript + Tailwind | Produtivo, e React tem peso num portfólio | **Next.js**: SSR e complexidade que um app de 4 abas não usa. **SvelteKit**: seria bom, mas React vale mais no portfólio |
| Dados no front | TanStack Query | Já resolve consulta periódica, cache e atualização ao voltar para a aba | **WebSocket**: a ESPN não envia eventos, seria consulta periódica do mesmo jeito |
| API | Hono em um Cloudflare Worker | Leve, gratuito, e o mesmo Worker serve o site | Front e back separados: dois deploys e CORS sem necessidade |
| Banco | Cloudflare D1 | Guarda notícias, jogos, tabelas e gols. O lido e não lido fica no navegador | **KV**: 1.000 escritas/dia no grátis e propagação lenta. **Supabase/Neon**: um serviço a mais sem ganho |
| Tarefas agendadas | Cron Trigger do Worker | Busca notícias, jogos, tabelas e elenco | **GitHub Actions**: desnecessário, o Cron do próprio Worker basta |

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
  notícias, jogos,
   tabelas, gols
        ▲
        └── Cron do Worker
            · a cada 15 min: busca notícias
            · a cada 15 min: busca jogos, tabelas e elenco
```

## Limitações conhecidas

- O plano grátis da Cloudflare dá pouco tempo de processamento por execução, e a atualização automática provavelmente precisa de ajuste. Só dá para medir publicando.
- A API da ESPN **não é oficial** e pode mudar ou sair do ar.
- A ESPN bloqueia na Cloudflare o endereço de estatísticas por jogador (`sports.core`). Os totais de gols e assistências vêm da lista do elenco, que funciona.
- As fotos dos jogadores são **oficiais dos clubes, com direitos reservados**. O uso é por conta do dono do projeto, e as fotos saem se um clube pedir. Jogadores que chegarem depois precisam de foto nova (sem foto, aparecem as iniciais).
- Não encontramos um **hall da fama oficial do Chelsea** (o do Barça existe).

## Créditos

Origem e autores das imagens em [docs/CREDITOS.md](docs/CREDITOS.md).

## Próximos passos

Um de cada vez, nesta ordem:

- [x] Definir o produto e testar se os dados existem de graça
- [x] Escolher o design
- [x] Escolher a stack e o nome
- [x] Criar o repositório e a documentação
- [x] Criar a estrutura do projeto com o design Broadcast e as 4 abas
- [x] Protótipo desktop "Foco em notícias" com dados reais, fotos oficiais, uniformes e estádios
- [x] Confirmar que a ESPN responde a partir de um Cloudflare Worker
- [x] Levar o protótipo para React, no desktop e no iPhone
- [x] Notícias reais, filtradas, com leitura dentro do site
- [x] Ajustar a tela do iPhone
- [x] Conferir o visual e aprovar
- [x] Marcar o que já foi lido
- [ ] Testar tudo e decidir sobre publicar na Cloudflare
- [x] Jogos, tabelas e elenco atualizados sozinhos pela ESPN
- [ ] Completar a aba Clube (história, troféus, hall da fama)

---

Vai trabalhar no código, sendo pessoa ou agente? Leia o [AGENTS.md](AGENTS.md), que traz o estado do projeto e o que já se sabe.
