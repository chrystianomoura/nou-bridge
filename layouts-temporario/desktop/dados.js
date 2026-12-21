// DADOS INVENTADOS, só para comparar disposições. Nada aqui é real.
const D = {
  che: {
    id: 'che', nome: 'Chelsea', sigla: 'CHE', outro: 'bar', irPara: 'IR PRO BARÇA',
    liga: 'Premier League', adv: 'Aston Villa', advS: 'AVL', advCor: '#7a1f3d', dia: 'SEG', data: '21 DEZ', hora: '17:00', dias: 5,
    est: 'Stamford Bridge', pos: 5, pts: 28,
    forma: ['V', 'V', 'D', 'V', 'E'],
    news: [
      ['Chelsea mira zagueiro do Como para a janela de janeiro', 'ge', '12 min', 'Mercado', 0],
      ['Palmer volta a treinar e pode pegar o Villa na segunda', 'BBC', '1 h', 'Elenco', 0],
      ['O que o empate com o City diz sobre este time', 'Guardian', '3 h', 'Análise', 0],
      ['Alonso confirma time com três mudanças para receber o Villa', 'ESPN', '4 h', 'Pré-jogo', 0],
      ['Chelsea sonda lateral do Benfica por empréstimo', 'UOL', '6 h', 'Mercado', 0],
      ['Ingressos para o clássico da FA Cup esgotam', 'ESPN', 'ontem', 'Copa', 1],
      ['Rogers vive o melhor início de temporada da carreira', 'UOL', 'ontem', 'Destaque', 1],
      ['Base do Chelsea vence e avança na Youth League', 'BBC', 'ontem', 'Base', 1],
      ['Estádio ganha nova iluminação para jogos de inverno', 'Guardian', '2 dias', 'Clube', 1],
      ['Veja os gols da rodada que embolou a briga pelo G4', 'ge', '2 dias', 'Rodada', 1],
    ],
    res: [['Man City', '2 – 2', 'E', 'Premier League', '14 DEZ', 'C'], ['Arsenal', '0 – 1', 'V', 'Premier League', '7 DEZ', 'F'], ['Brentford', '3 – 1', 'V', 'Premier League', '3 DEZ', 'C'], ['Leeds', '1 – 2', 'D', 'EFL Cup', '29 NOV', 'F'], ['Everton', '2 – 0', 'V', 'Premier League', '24 NOV', 'C']],
    prox: [['Aston Villa', 'Premier League', 'SEG 21 DEZ · 17:00', 'C'], ['Newcastle', 'Premier League', 'SÁB 27 DEZ · 12:30', 'F'], ['Fulham', 'Premier League', 'SEG 29 DEZ · 17:00', 'C'], ['Palace', 'FA Cup', 'SÁB 3 JAN · 15:00', 'F']],
    tab: [[1, 'Arsenal', 17, 18, 41], [2, 'Man City', 17, 14, 36], [3, 'Brighton', 17, 6, 31], [4, 'Liverpool', 17, 5, 29], [5, 'Chelsea', 17, 4, 28], [6, 'Aston Villa', 17, 3, 27], [7, 'Newcastle', 17, 1, 25], [8, 'Tottenham', 17, 0, 24]],
    art: [['Morgan Rogers', 7, 'Premier League'], ['Cole Palmer', 6, 'Premier League'], ['Nico Jackson', 5, 'Todas'], ['Pedro Neto', 4, 'Premier League'], ['João Pedro', 3, 'Todas']],
    ass: [['Pedro Neto', 5], ['Cole Palmer', 4], ['Enzo Fernández', 4], ['Malo Gusto', 3], ['Morgan Rogers', 3]],
    clube: [['Fundação', '1905'], ['Estádio', 'Stamford Bridge'], ['Capacidade', '40 mil']],
  },
  bar: {
    id: 'bar', nome: 'Barcelona', sigla: 'BAR', outro: 'che', irPara: 'IR PRO CHELSEA',
    liga: 'La Liga', adv: 'Real Sociedad', advS: 'RSO', advCor: '#0b5ea8', dia: 'SÁB', data: '19 DEZ', hora: '17:00', dias: 3,
    est: 'Camp Nou', pos: 1, pts: 43,
    forma: ['V', 'V', 'V', 'E', 'V'],
    news: [
      ['Flick elogia Raphinha antes de duelo com a Real Sociedad', 'ge', '8 min', 'Pré-jogo', 0],
      ['Balde fala sobre o interesse da Premier League', 'ESPN', '2 h', 'Mercado', 0],
      ['Gabriel Jesus faz dois na estreia pela Copa del Rey', 'UOL', '5 h', 'Copa', 0],
      ['Barça confirma data da apresentação do novo setor do Camp Nou', 'Guardian', '6 h', 'Clube', 0],
      ['Pedri treina com o grupo e deve voltar contra a Sociedad', 'BBC', '8 h', 'Elenco', 0],
      ['Cancelo pede desculpas após expulsão', 'BBC', 'ontem', 'Disciplina', 1],
      ['Lamine chega a 15 assistências na temporada', 'Guardian', 'ontem', 'Destaque', 1],
      ['La Masia: promessa de 16 anos assina primeiro contrato', 'ge', 'ontem', 'Base', 1],
      ['Real Madrid tropeça e Barça abre três pontos na ponta', 'UOL', '2 dias', 'Rodada', 1],
      ['Análise: como o pressing alto mudou o meio-campo', 'ESPN', '2 dias', 'Análise', 1],
    ],
    res: [['Zaragoza', '0 – 3', 'V', 'Copa del Rey', '14 DEZ', 'F'], ['Girona', '2 – 1', 'V', 'La Liga', '7 DEZ', 'C'], ['Betis', '1 – 1', 'E', 'La Liga', '3 DEZ', 'F'], ['Chelsea', '3 – 0', 'V', 'Champions', '26 NOV', 'C'], ['Sevilla', '4 – 1', 'V', 'La Liga', '22 NOV', 'C']],
    prox: [['Real Sociedad', 'La Liga', 'SÁB 19 DEZ · 17:00', 'C'], ['Athletic', 'La Liga', 'DOM 28 DEZ · 16:15', 'F'], ['Valencia', 'La Liga', 'SÁB 3 JAN · 14:00', 'C'], ['Osasuna', 'Copa del Rey', 'QUA 7 JAN · 17:00', 'C']],
    tab: [[1, 'Barcelona', 17, 25, 43], [2, 'Real Madrid', 17, 19, 40], [3, 'Atlético', 17, 12, 35], [4, 'Villarreal', 17, 9, 33], [5, 'Athletic', 17, 6, 30], [6, 'Betis', 17, 3, 28], [7, 'Real Sociedad', 17, 1, 26], [8, 'Girona', 17, -2, 24]],
    art: [['Raphinha', 27, 'Todas'], ['Lewandowski', 14, 'La Liga'], ['Gabriel Jesus', 9, 'Todas'], ['Lamine Yamal', 8, 'La Liga'], ['Ferran Torres', 6, 'Todas']],
    ass: [['Lamine Yamal', 15], ['Raphinha', 11], ['Pedri', 8], ['Balde', 7], ['Fermín', 5]],
    clube: [['Fundação', '1899'], ['Estádio', 'Camp Nou'], ['Capacidade', '99 mil']],
  },
}

// ---- Dados extras (também inventados) ----
Object.assign(D.che, {
  comp: [['Premier League', '5º lugar', 'Em disputa'], ['FA Cup', '3ª fase', 'Em disputa'], ['Champions League', '12º lugar', 'Em disputa'], ['EFL Cup', 'Oitavas de final', 'Eliminado']],
  rec: [8, 4, 5], jogosLiga: 17,
  nums: [['Gols marcados', '28'], ['Gols sofridos', '24'], ['Em casa', '5V 2E 1D'], ['Fora de casa', '3V 2E 4D']],
  elenco: [[10, 'Cole Palmer', 'MEI'], [7, 'Pedro Neto', 'ATA'], [8, 'Enzo Fernández', 'MEI'], [11, 'Morgan Rogers', 'ATA'], [27, 'Malo Gusto', 'LAT']],
  estadio: { nome: 'Stamford Bridge', cidade: 'Londres', cap: '40 mil', ano: '1877' },
})
Object.assign(D.bar, {
  comp: [['La Liga', '1º lugar', 'Em disputa'], ['Copa del Rey', '16 avos de final', 'Em disputa'], ['Champions League', '3º lugar', 'Em disputa'], ['Supercopa', 'Campeão', 'Encerrada']],
  rec: [14, 1, 2], jogosLiga: 17,
  nums: [['Gols marcados', '43'], ['Gols sofridos', '18'], ['Em casa', '8V 1E 0D'], ['Fora de casa', '6V 0E 2D']],
  elenco: [[11, 'Raphinha', 'ATA'], [19, 'Lamine Yamal', 'ATA'], [8, 'Pedri', 'MEI'], [9, 'Lewandowski', 'ATA'], [3, 'Balde', 'LAT']],
  estadio: { nome: 'Camp Nou', cidade: 'Barcelona', cap: '99 mil', ano: '1957' },
})
D.che.news.push(
  ['Alonso elogia a reação da base e promete rodízio no fim do ano', 'ESPN', '3 dias', 'Treino', 1],
  ['Chelsea abre venda de ingressos para o jogo contra o Fulham', 'BBC', '3 dias', 'Clube', 1],
  ['Gusto volta a treinar e deve ser opção para a lateral', 'UOL', '3 dias', 'Elenco', 1],
  ['Torcida organiza mosaico para o clássico de janeiro', 'ge', '4 dias', 'Torcida', 1])
D.bar.news.push(
  ['Flick promete rodízio no calendário apertado de janeiro', 'ESPN', '3 dias', 'Treino', 1],
  ['Barça abre venda de ingressos para o duelo com o Athletic', 'BBC', '3 dias', 'Clube', 1],
  ['Eric García volta a treinar e deve ser opção na defesa', 'UOL', '3 dias', 'Elenco', 1],
  ['Torcida prepara coreografia para a volta ao Camp Nou', 'ge', '4 dias', 'Torcida', 1])
