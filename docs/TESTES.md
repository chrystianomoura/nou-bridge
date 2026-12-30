# Testes da primeira versão

Rodada de 30/12/2026, no Mac. A tabela abaixo foi feita sobre o PR 8; o que mudou depois está no fim. O iPhone foi **simulado** no navegador. Nada foi publicado.

## O que passou

| Área | Como foi testado | Resultado |
|---|---|---|
| Build e lint | `npm run build` e `npm run lint` | Sem erros. JavaScript com 88 kB comprimido |
| Telas | Versão de produção (`vite preview`) nas larguras 320, 375, 759, 760, 1024, 1280 e 1440, com os dois times | Sem rolagem lateral, imagem quebrada ou erro no console |
| iPhone simulado | As quatro abas e a troca de competição na Temporada | Passou |
| Mac | Altura das três colunas em 1280 e 1440 | Terminam juntas. Abaixo de 1280 a da direita desce, como previsto |
| Gols | Os 4 resultados recentes de cada time | Todos completos, com a tabela dentro do cartão |
| Dados | Escudos, fotos e campanha | Nenhum escudo ou foto faltando; vitórias + empates + derrotas = jogos |
| API | Rotas válidas e inválidas | 200 nas válidas, 404 nas inválidas. A rota de teste antiga não existe mais |
| Notícias | Abrir, fechar (X e Esc), selo "Lida" | Passou. O selo continua depois de recarregar |
| Time escolhido | Recarregar a página | Continua o mesmo |
| Uniforme e elenco | Setas | Passou |
| ESPN falhando | Falha simulada no Worker (500, 503 e 404) | Com 500 ou 503, ou sem a tabela da liga, nada é gravado pela metade. Um 404 numa copa conta como "sem dados" e a coleta segue. As notícias continuam saindo |
| Sem nenhum dado | API respondendo 503 no navegador | Aparece "Não foi possível carregar os dados" com "Tentar de novo", que recupera. As notícias continuam |

## Contagem de pedidos externos

Por time: 14 para os dados e 7 para as notícias, sem redirecionamentos. O Cron faz **42** para os dois times; o plano grátis permite 50.

## Ainda não testado

**Pode ser feito antes de publicar**

- iPhone de verdade (Safari, com a barra dele junto da barra de abas).
- Um jogo novo aparecer sozinho nos resultados, com os gols. O primeiro possível é Chelsea x Ipswich, 30/12 às 17:15.
- Qualidade do filtro de notícias, com uso por uma ou duas semanas.

**Só dá para testar publicado**

- O Cron rodando sozinho.
- O tempo de processamento da coleta no plano grátis.
- Trivela e Sky Sports respondendo a partir da Cloudflare.
- O D1 de produção.

## Segurança

Revisão do código em 30/12/2026 (não é um teste de invasão). Sem chaves ou senhas no código e no histórico; `npm audit` sem vulnerabilidades conhecidas.

| Proteção | Como foi testada | Resultado |
|---|---|---|
| Gols só dos jogos que o site lista | Jogo de fora e competição trocada | 404, sem pedido à ESPN |
| Espera de 2 minutos entre tentativas com a fonte fora | Fonte simulada em falha, 20 visitas juntas | Uma coleta só; nenhuma nas visitas seguintes |
| Cabeçalhos em `public/_headers` e na API | Versão de produção no navegador | Sem bloqueio indevido: fontes, escudos, gols e notícias funcionam |

Depois de publicar, conferir os cabeçalhos no endereço real.

## Auditoria e correções (PR 9)

A rodada acima não pegou estes problemas; a auditoria do mesmo dia pegou.

| Correção | Como foi testada |
|---|---|
| Girar o aparelho com uma notícia aberta não trava mais a página | Tamanhos de iPhone emulados |
| Horário não confirmado aparece como "a definir" | Dados simulados; os próximos jogos reais já têm hora |
| Sem os dados dos jogos, as notícias continuam no Mac | Falha simulada |
| Sem competições ou com o armazenamento bloqueado, o site abre | Simulado no navegador |
| Banco vazio não mostra "nenhuma notícia" | Worker com banco em memória |
| Status das copas e da Champions | 13 casos com jogos reais de temporadas passadas |
| Mata-mata da Champions na tela | Dados simulados, tamanho de iPhone |

O que continua em aberto está em "Problemas em aberto" no [AGENTS.md](../AGENTS.md).
