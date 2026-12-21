# Créditos das fotos de jogadores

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
- O arquivo `layouts-temporario/desktop/fotos.js` liga cada nome de jogador ao seu arquivo.

## Atualizar o elenco

Quando o elenco mudar, baixe a foto nova na página oficial, aplique o mesmo tratamento e inclua o nome em `fotos.js`. Jogador sem foto aparece com as iniciais.
