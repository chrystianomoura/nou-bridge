const D={
 che:{id:'che',nome:'Chelsea',sigla:'CHE',liga:'Premier League',adv:'Aston Villa',advS:'AVL',dia:'SEG',data:'21 DEZ',hora:'17:00',dias:5,est:'Stamford Bridge',pos:5,pts:28,
  ult:{a:'Chelsea',b:'Man City',p:'2 – 2'},art:{n:'Morgan Rogers',v:7,num:10},ass:{n:'Pedro Neto',v:5},forma:['V','V','D','V','E'],
  tab:[[3,'Brighton',31],[4,'Liverpool',29],[5,'Chelsea',28],[6,'Aston Villa',27]],
  news:[['Chelsea mira zagueiro do Como para a janela de janeiro','ge','12 min',0],['Palmer volta a treinar e pode pegar o Villa na segunda','BBC','1 h',0],['O que o empate com o City diz sobre este time','Guardian','3 h',0],['Ingressos para o clássico da FA Cup esgotam','ESPN','ontem',1],['Rogers vive o melhor início de temporada da carreira','UOL','ontem',1]]},
 bar:{id:'bar',nome:'Barcelona',sigla:'BAR',liga:'La Liga',adv:'Real Sociedad',advS:'RSO',dia:'SÁB',data:'19 DEZ',hora:'17:00',dias:3,est:'Camp Nou',pos:1,pts:43,
  ult:{a:'Zaragoza',b:'Barça',p:'0 – 3'},art:{n:'Raphinha',v:27,num:11},ass:{n:'Lamine Yamal',v:15},forma:['V','V','V','E','V'],
  tab:[[1,'Barcelona',43],[2,'Real Madrid',40],[3,'Atlético',35],[4,'Villarreal',33]],
  news:[['Flick elogia Raphinha antes de duelo com a Real Sociedad','ge','8 min',0],['Balde fala sobre o interesse da Premier League','ESPN','2 h',0],['Gabriel Jesus faz dois na estreia pela Copa del Rey','UOL','5 h',0],['Cancelo pede desculpas após expulsão','BBC','ontem',1],['Lamine chega a 15 assistências na temporada','Guardian','ontem',1]]}};
let T=new URLSearchParams(location.search).get('t')||'che';
function setTeam(t,quiet){T=t;document.documentElement.dataset.team=t;document.getElementById('app').innerHTML=render(D[t]);if(!quiet)parent.postMessage({team:t},'*')}
function flip(){setTeam(T=='che'?'bar':'che')}
addEventListener('message',e=>{if(e.data&&e.data.set&&e.data.set!=T)setTeam(e.data.set,1)});
addEventListener('DOMContentLoaded',()=>setTeam(T,1));
function read(el){el.classList.add('lida')}
const TABS=['Notícias','Jogos','Temporada','Clube'];
