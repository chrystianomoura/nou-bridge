const q = new URLSearchParams(location.search)
const T = q.get('t') === 'bar' ? 'bar' : 'che'
const d = D[T]
Object.assign(d, REAL[T]) // dados reais da ESPN (real.js) por cima dos de exemplo
document.documentElement.dataset.team = T
const flip = () => { q.set('t', d.outro); location.search = q.toString() }
const ABAS = ['Notícias', 'Jogos', 'Temporada', 'Clube']
const $ = (h) => h

// Ponte: Barça sempre à esquerda, Chelsea à direita; só o destaque muda de lado.
const lado = (t, id, nome) => `<button class="lado${t === T ? ' on' : ''}" ${t === T ? 'aria-current="true"' : 'onclick="flip()"'} aria-label="${nome}"><img src="/escudos/${id}-dark.png" alt=""></button>`
const nav = () => `<nav class="ponte">${lado('bar', 83, 'Barcelona')}<span>Nou Bridge</span>${lado('che', 363, 'Chelsea')}</nav>`
// Convenção do futebol: o mandante fica à esquerda, o visitante à direita.
const hero = (sm = false) => {
  const meu = `<div class="cr"><img src="/escudos/${d.meId}.png" alt="${d.sigla}"></div><p>${d.nome}</p></div>`
  const adv = `<div class="cr"><img src="/escudos/${d.advId}.png" alt="${d.advS}"></div><p>${d.adv}</p></div>`
  const [casa, fora] = !d.prox || d.prox[0][3] === 'C' ? [meu, adv] : [adv, meu]
  return `<div class="hero ${sm ? 'sm' : ''}" style="--adv:${d.advCor}"><div class="vs"><div class="t a">${casa}<div class="hr"><div class="hb">${d.hora}<small>${d.dia} ${d.data}</small></div></div><div class="t b">${fora}</div><div class="hk"><span class="lb">Próximo jogo:</span> ${d.ligaProx || d.liga}<span class="est"><span class="lb">Local:</span> ${d.est}</span></div>${stats()}</div>`
}
const stats = () => `<div class="stats"><div><span>Posição</span><b>${d.pos}º</b><span>${d.pts} pts</span></div><div><span>Gols</span><b>${d.art[0][1]}</b><span>${d.art[0][0]}</span></div><div><span>Assistências</span><b>${d.ass[0][1]}</b><span>${d.ass[0][0]}</span></div></div>`
const news = (n = 10, tags = true) => d.news.slice(0, n).map((x) => `<div class="n ${x[4] ? 'lida' : ''}" onclick="this.classList.add('lida')"><span class="mut"><b class="pt">${x[1]}</b><i class="dt"></i><span class="hr2">${x[2]}</span></span><p>${x[0]}</p></div>`).join('')
const feed = (n = 10, titulo = 'Últimas') => `<div class="panel"><div class="ph sub live">${titulo}</div><div class="nl">${news(n)}</div></div>`
const tabela = () => `<div class="panel tb"><div class="ph sub">${d.liga}</div><div class="r h"><span></span><span>Time</span><span>J</span><span>Pts</span></div>${d.tab.map((r, i) => `<div class="r ${i % 2 ? 'z' : ''} ${r[1] === d.nome ? 'me' : ''}"><b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span><b>${r[4]}</b></div>`).join('')}</div>`
const lista = (titulo, arr, n = 5) => `<div class="panel pl"><div class="ph sub">${titulo}</div>${arr.slice(0, n).map((x, i) => `<div class="r"><i>${i + 1}</i><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`
const forma = () => `<div class="panel"><div class="ph">Forma<em>Últimos 5</em></div><div class="forma">${d.forma.map((f) => `<s class="${f}">${f}</s>`).join('')}</div></div>`
const resultados = (n = 5) => `<div class="panel"><div class="ph sub">Resultados recentes</div>${d.res.slice(0, n).map((r) => `<div class="jg"><p><span class="pill ${r[2]}">${r[2]}</span>${r[5] === 'C' ? d.nome + ' x ' + r[0] : r[0] + ' x ' + d.nome}</p><b>${r[1]}</b><span class="mut">${r[3]} · ${r[4]}</span></div>`).join('')}</div>`
const proximos = (n = 4) => `<div class="panel"><div class="ph sub">Próximos jogos</div>${d.prox.slice(0, n).map((r) => `<div class="jg stack"><p>${r[3] === 'C' ? d.nome + ' x ' + r[0] : r[0] + ' x ' + d.nome}</p><span class="mut">${r[1]} · ${r[2]}</span></div>`).join('')}</div>`
const foto = (n, cls = '') => { const u = typeof FOTOS !== 'undefined' && FOTOS[n]; return u ? `<img class="${/-rec\./.test(u) ? 'rec' : 'ret'}" loading="lazy" src="${u}" alt="${n}">` : `<span class="ini">${n.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>` }
const mount = (h) => { document.getElementById('app').innerHTML = h }

// ---- Painéis extras ----
const numeros = () => `<div class="panel"><div class="ph sub">Campanha<em>${d.liga} · ${d.jogosLiga} jogos</em></div><div class="rec"><div class="v"><b>${d.rec[0]}</b><span>Vitórias</span></div><div class="e"><b>${d.rec[1]}</b><span>Empates</span></div><div class="d"><b>${d.rec[2]}</b><span>Derrotas</span></div></div><div class="kv">${d.nums.map((x) => `<div class="r"><span>${x[0]}</span><b>${x[1].replace(/(\d+)V/, '<i class="vv">$1V</i>').replace(/(\d+)E/, '<i class="ve">$1E</i>').replace(/(\d+)D/, '<i class="vd">$1D</i>')}</b></div>`).join('')}</div></div>`
const competicoes = () => `<div class="panel"><div class="ph sub">Competições</div>${d.comp.map((c) => `<div class="cp"><div><p>${c[0]}</p><span class="mut">${c[1]}</span></div><i class="${c[2] === 'Em disputa' ? 'on' : c[2] === 'Eliminado' ? 'out' : ''}">${c[2]}</i></div>`).join('')}</div>`
// Ordem da camisa; quem não tem número vai para o fim.
const porCamisa = (a) => [...a].sort((x, y) => (Number(x[0]) || 999) - (Number(y[0]) || 999))
const elenco = () => `<div class="panel"><div class="ph sub eh"><span>Elenco</span><div class="ea"><button id="elp" onclick="elRolar(-1)" aria-label="Jogadores anteriores">‹</button><button id="eln" onclick="elRolar(1)" aria-label="Próximos jogadores">›</button></div></div><div class="el" tabindex="0" onscroll="elEstado()">${porCamisa(d.elencoFull || d.elenco).map((p) => `<div><div class="av ft">${foto(p[1])}</div><b>${p[0] || '–'}</b><p>${p[1]}</p><span class="pos">${p[2]}</span></div>`).join('')}</div></div>`
let elAlvo = null, elTimer
function elRolar(s) { const e = document.querySelector('.el'); const pg = e.clientWidth + 10; const base = elAlvo ?? e.scrollLeft; elAlvo = Math.max(0, Math.min(e.scrollWidth - e.clientWidth, Math.round(base / pg) * pg + s * pg)); e.scrollTo({ left: elAlvo, behavior: 'smooth' }); clearTimeout(elTimer); elTimer = setTimeout(() => { elAlvo = null }, 1500) }
function elEstado() { const e = document.querySelector('.el'); if (!e) return; document.getElementById('elp').disabled = e.scrollLeft < 4; document.getElementById('eln').disabled = e.scrollLeft + e.clientWidth >= e.scrollWidth - 4 }
window.addEventListener('load', () => { elEstado(); setTimeout(elEstado, 300) })
const CLUBE = {
  che:{nome:'Chelsea Football Club',apelido:'The Blues',fund:'10/03/1905',est:'Stamford Bridge',cap:'Londres, Inglaterra',pres:'Jason Gannon',presNota:'Boehly saiu em set/2026; dono: Clearlake',tec:'Xabi Alonso',tecNota:'desde jul/2026'},
  bar:{nome:'Futbol Club Barcelona',apelido:'Blaugrana',fund:'29/11/1899',est:'Spotify Camp Nou',cap:'Barcelona, Espanha',pres:'Joan Laporta',presNota:'desde mar/2021',tec:'Hansi Flick',tecNota:'desde jul/2024'}
}
const PASTA = {che:'chelsea',bar:'barcelona'}
const KITS = {che:[['casa','Casa'],['fora','Fora'],['terceiro','Terceiro']],bar:[['casa','Casa'],['fora','Fora'],['terceiro','Terceiro']]}
function trocarKit(i){ document.getElementById('kitimg').src=`/uniformes/${PASTA[T]}/${KITS[T][i][0]}.jpg`; document.querySelectorAll('.kb button').forEach((b,j)=>b.classList.toggle('on',j===i)) }
const infoClube = () => { const c = CLUBE[T]; const r = (k,v,n) => `<div class="ir"><span class="k">${k}</span><b>${v}</b></div>`
  return `<div class="panel info"><div class="ph sub"><span>Informações do clube</span></div><div class="ih"><div class="ie"><img src="/escudos/${d.meId}.png" alt=""></div><div class="in"><b>${c.nome}</b><span>${c.apelido}</span></div></div><div class="ik"><img id="kitimg" src="/uniformes/${PASTA[T]}/${KITS[T][0][0]}.jpg" alt="Uniforme"><div class="kb">${KITS[T].map((k,i)=>`<button class="${i?'':'on'}" onclick="trocarKit(${i})">${k[1]}</button>`).join('')}</div></div><div class="il">${r('Fundação',c.fund)}${r('Estádio',c.est)}${r('Localização',c.cap)}${r('Presidente',c.pres,c.presNota)}${r('Treinador',c.tec,c.tecNota)}</div><figure class="sf"><img src="/estadios/${PASTA[T]}.jpg" alt="${c.est}"><figcaption>${c.est}</figcaption></figure></div>` }
const estadio = infoClube

// ---- Seletor de competição: classificação + artilheiros + assistências ----
let ci = 0
const linhasTab = (t) => `<div class="r h"><span></span><span>Time</span><span>J</span><span>Pts</span></div>${t.map((r, i) => `<div class="r ${i % 2 ? 'z' : ''} ${r[1] === d.nome ? 'meh' : ''}"><b>${r[0]}</b><span class="tm"><img loading="lazy" src="/escudos/${r[5]}-dark.png" alt="">${r[1]}</span><span>${r[2]}</span><b>${r[4]}</b></div>`).join('')}`
const linhasPl = (a, vazio) => a.length ? a.slice(0, 3).map((x) => `<div class="r"><i class="ft">${foto(x[0])}</i><span>${x[0]}</span><b>${x[1]}</b></div>`).join('') : `<div class="vz">${vazio}</div>`
const crest = (id) => `<img class="cs-img" loading="lazy" src="/escudos/${id}-dark.png" alt="">`
const bracket = (c) => c.fases.map((f) => { const m = f.casa === 'C', ids = m ? [d.meId, f.advId] : [f.advId, d.meId]; return `<div class="fs"><small>${f.f}</small><div class="fm">${crest(ids[0])}<b>${f.pl || 'x'}</b>${crest(ids[1])}</div><p class="nomes">${m ? d.nome + ' x ' + f.adv : f.adv + ' x ' + d.nome}</p>${f.pen ? `<span class="mut pen">${f.pen}</span>` : f.r ? '' : `<span class="mut">${f.data}</span>`}</div>` }).join('')
const cmpInner = () => {
  const c = d.torn[ci]
  const miolo = c.tab ? linhasTab(c.tab) : `<div class="brk">${bracket(c)}<div class="st ${c.status[0] === 'Eliminado' ? 'out' : c.status[0] === 'Em disputa' ? 'on' : ''}">${c.status[0] === 'Eliminado' ? 'Eliminado nas ' + c.status[1].toLowerCase() : c.status[0] === 'Em disputa' ? 'Em disputa' : c.status[0]}</div></div>`
  return `<div class="cmph"><button onclick="trocar(-1)" aria-label="Competição anterior">‹</button><div class="cmpt"><div class="nm">${c.n}</div><div class="dots">${d.torn.map((_, i) => `<i class="${i === ci ? 'on' : ''}"></i>`).join('')}</div></div><button onclick="trocar(1)" aria-label="Próxima competição">›</button></div>`
    + `<div class="cs tb"><div class="ph sub">${c.tab ? 'Classificação' : 'Chaveamento'}</div><div class="tbw">${miolo}</div></div>`
    + `<div class="cs pl"><div class="ph sub">Artilheiros</div>${linhasPl(c.art, 'Ainda sem gols')}</div>`
    + `<div class="cs pl"><div class="ph sub">Assistências</div>${linhasPl(c.ass, 'Ainda sem assistências')}</div>`
}
const centrar = () => { const w = document.querySelector('#cmp .tbw'), me = w && w.querySelector('.meh'); if (me) w.scrollTop = me.offsetTop - w.clientHeight / 2 + me.clientHeight / 2 }
const trocar = (n) => { ci = (ci + n + d.torn.length) % d.torn.length; document.getElementById('cmp').innerHTML = cmpInner(); centrar() }
const competicaoPainel = () => `<div class="panel cmp" id="cmp">${cmpInner()}</div>`
