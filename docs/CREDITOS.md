# Créditos das imagens

Os créditos ficam aqui, no repositório. O site não os exibe.

## Fotos dos estádios (Wikimedia Commons, licença livre)

- `chelsea.jpg` — "Chelsea Football Club, Stamford Bridge 11", Ank kumar, 10/02/2013, CC BY-SA 4.0
  https://commons.wikimedia.org/wiki/File:Chelsea_Football_Club,_Stamford_Bridge_11.jpg
- `barcelona.jpg` — "Estádio Camp Nou, Barcelona 2022 (47113)", Boaventuravinicius, 2022, CC BY-SA 3.0
  https://commons.wikimedia.org/wiki/File:Est%C3%A1dio_Camp_Nou,_Barcelona_2022_(47113).jpg

Redimensionadas para 1000 px de largura. Aviso: a do Barça é de antes da reforma de 2023–2026 (o Commons ainda não tem foto boa do estádio reformado). Trocar quando houver.

## Créditos das fotos de jogadores

São 65 fotos (30 do Chelsea e 35 do Barcelona), todas **oficiais dos clubes**, com direitos reservados a eles.
O uso neste site pessoal foi autorizado pelo dono do projeto, que assumiu o risco por ser um site público de portfólio.
Se um clube pedir a retirada, basta apagar os arquivos.

| Time | Jogadores | Origem |
|---|---|---|
| Barcelona | 27 do elenco principal | https://www.fcbarcelona.com/en/football/first-team/players |
| Barcelona | 8 do Barça Atlètic | https://www.fcbarcelona.com/en/football/barca-b/players |
| Chelsea | 30 do elenco masculino, temporada 2026/27 | https://www.chelseafc.com/en/teams/mens-profiles (imagens de img.chelseafc.com) |

Baixadas em 21/12/2026.

## Tratamento

- Barcelona: fundo removido com o recurso de isolar sujeito do macOS (Vision). Ferramenta: `scripts/recortar-fundo.swift`.
- Chelsea: as imagens já vêm sem fundo.
- Todas cortadas da cabeça ao peito e reduzidas para 240×240, com o nome `{nome-do-jogador}-rec.png`.
- O arquivo `worker/fotos.json` liga cada nome de jogador ao seu arquivo (o protótipo usa `layouts-temporario/desktop/fotos.js`).

## Atualizar o elenco

Quando o elenco mudar, baixe a foto nova na página oficial, aplique o mesmo tratamento e inclua o nome em `worker/fotos.json`. Jogador sem foto aparece com as iniciais.

## Uniformes 2026/27

Fotos oficiais de produto, baixadas em 21/12/2026: cinco da Nike (nike.com) e a reserva do Barça da loja oficial do clube. As do Barça titular e terceiro são recortes do corpo inteiro.
A temporada foi conferida pelo nome do produto na página de origem ("2026-27") e pelo desenho da camisa.

| Arquivo | Uniforme | Página de origem |
|---|---|---|
| chelsea/casa.jpg | Chelsea 2026/27 titular (azul) | nike.com, Chelsea FC 2026/27 Stadium Home |
| chelsea/fora.jpg | Chelsea 2026/27 reserva (preta e dourada) | nike.com, Chelsea FC 2026/27 Stadium Away |
| chelsea/terceiro.jpg | Chelsea 2026/27 terceiro (branca) | nike.com, Chelsea FC 2026/27 Match Third |
| barcelona/casa.jpg | Barcelona 2026/27 titular (grená e azul) | nike.com, FC Barcelona 2026/27 Stadium Home |
| barcelona/fora.jpg | Barcelona 2026/27 reserva (parceria Kobe, preta e roxa) | store.fcbarcelona.com/products/fc-barcelona-away-fullshirt-26-27-player-edition-ucl-away-2627 (foto de corpo inteiro vem da página mens-away-shorts-fc-barcelona-26-27-player-edition) |
| barcelona/terceiro.jpg | Barcelona 2026/27 terceiro (verde-água) | nike.com, FC Barcelona 2026/27 Match Third |

Direitos: imagens de marca de Nike e dos clubes. Usar como referência e dar crédito.

Todas as imagens estão recortadas no mesmo enquadramento (4:5, da cabeça ao quadril), a partir das fotos de corpo inteiro de frente.
