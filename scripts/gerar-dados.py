# Gera layouts-temporario/desktop/real.js com dados reais da ESPN (leva ~45 s).
# Uso: python3 scripts/gerar-dados.py
import json,os,urllib.request,sys
from zoneinfo import ZoneInfo
from datetime import datetime
B='https://site.api.espn.com/apis/site/v2/sports/soccer/'
S='https://site.api.espn.com/apis/v2/sports/soccer/'
def get(u):
    for _ in range(3):
        try: return json.load(urllib.request.urlopen(u,timeout=30))
        except Exception as e:
            err=e
            if '404' in str(e): return {}
    raise err
BR=ZoneInfo('America/Sao_Paulo')
MES=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ']
DIA=['SEG','TER','QUA','QUI','SEX','SÁB','DOM']
FASE={'Second Round':'2ª fase','Third Round':'3ª fase','Fourth Round':'Oitavas de final','Round of 32':'16 avos de final','Round of 16':'Oitavas de final','Quarterfinals':'Quartas de final','Semifinals':'Semifinal','Final':'Final','Fifth Round':'Quartas de final','Knockout Round Playoffs':'Repescagem'}
def loc(iso):
    return datetime.fromisoformat(iso.replace('Z','+00:00')).astimezone(BR)
TEAMS={
 'che':dict(id=363,nome='Chelsea',comps=[('Premier League','eng.1','liga'),('Champions League','uefa.champions','ucl'),('FA Cup','eng.fa','copa'),('EFL Cup','eng.league_cup','copa')]),
 'bar':dict(id=83,nome='Barcelona',comps=[('La Liga','esp.1','liga'),('Champions League','uefa.champions','ucl'),('Copa del Rey','esp.copa_del_rey','copa'),('Supercopa','esp.super_cup','copa')]),
}
def placar(t):
    s=t.get('score'); 
    return int(float(s['value'])) if isinstance(s,dict) else int(float(s))
def shoot(t):
    s=t.get('score')
    return int(s['shootoutScore']) if isinstance(s,dict) and s.get('shootoutScore') is not None else None
out={}
PID={}
for key,T in TEAMS.items():
    tid=T['id']; nome=T['nome']
    R={'torn':[],'allp':[]}
    allgoals={}; allass={}
    resultados=[]; proximos=[]
    for cn,code,tipo in T['comps']:
        past=get(f'{B}{code}/teams/{tid}/schedule').get('events',[])
        fut=get(f'{B}{code}/teams/{tid}/schedule?fixture=true').get('events',[])
        if not past and not fut: continue
        # standings
        tab=None; rowme=None
        if tipo in('liga','ucl'):
            try:
                ent=get(f'{S}{code}/standings')['children'][0]['standings']['entries']
                tab=[]
                for e in ent:
                    st={s['name']:s.get('value') for s in e['stats']}
                    tab.append([int(st['rank']),e['team'].get('shortDisplayName') or e['team']['displayName'],int(st['gamesPlayed']),int(st['pointDifferential']),int(st['points']),e['team']['id']])
                    if e['team']['displayName']==nome: rowme=(st,int(st['rank']))
                tab.sort(key=lambda r:r[0])
                if rowme is None and tipo=='ucl': continue
            except Exception as ex:
                tab=None
        goals={};ass={}
        jogos=[]
        for ev in past:
            c=ev['competitions'][0]
            comp=c['competitors']
            me=[t for t in comp if t['team']['displayName']==nome][0]
            ad=[t for t in comp if t['team']['displayName']!=nome][0]
            done=c['status']['type']['completed']
            if not done: continue
            s=get(f'{B}{code}/summary?event={ev["id"]}')
            for r in s.get('rosters',[]):
                if r['team']['displayName']==nome:
                    for p in r['roster']:
                        st={x['name']:x['value'] for x in p.get('stats',[])}
                        n=p['athlete']['displayName']; PID[n]=p['athlete']['id']
                        g=int(st.get('totalGoals') or 0); a=int(st.get('goalAssists') or 0)
                        if g: goals[n]=goals.get(n,0)+g; allgoals[n]=allgoals.get(n,0)+g
                        if a: ass[n]=ass.get(n,0)+a; allass[n]=allass.get(n,0)+a
            gm,ga=placar(me),placar(ad)
            pm,pa=shoot(me),shoot(ad)
            if gm>ga or (gm==ga and pm is not None and pm>pa): r_='V'
            elif gm<ga or (gm==ga and pm is not None and pm<pa): r_='D'
            else: r_='E'
            casa='C' if me.get('homeAway')=='home' else 'F'
            d=loc(ev['date'])
            fase=FASE.get(ev.get('seasonType',{}).get('name'),ev.get('seasonType',{}).get('name'))
            sc=f'{gm} – {ga}' if casa=='C' else f'{ga} – {gm}'
            jogos.append(dict(f=fase,advId=ad['team']['id'],adv=ad['team'].get('shortDisplayName') or ad['team']['displayName'],pl=sc,r=r_,pen=((f'Pênaltis {pm} – {pa}' if casa=='C' else f'Pênaltis {pa} – {pm}') if pm is not None else None),data=f'{d.day} {MES[d.month-1]}',casa=casa,_d=ev['date'],_won=(r_=='V')))
            resultados.append([ad['team'].get('shortDisplayName') or ad['team']['displayName'],sc,r_,cn,f'{d.day} {MES[d.month-1]}',casa,ev['date']])
        jogos.sort(key=lambda j:j['_d'])
        prox=None
        for ev in fut:
            c=ev['competitions'][0]
            comp=c['competitors']
            me=[t for t in comp if t['team']['displayName']==nome][0]
            ad=[t for t in comp if t['team']['displayName']!=nome][0]
            d=loc(ev['date'])
            fase=FASE.get(ev.get('seasonType',{}).get('name'),ev.get('seasonType',{}).get('name'))
            nm=ad['team'].get('shortDisplayName') or ad['team']['displayName']
            casa='C' if me.get('homeAway')=='home' else 'F'
            item=dict(f=fase,advId=ad['team']['id'],adv=nm,pl=None,r=None,pen=None,data=f'{DIA[d.weekday()]} {d.day} {MES[d.month-1]} · {d.strftime("%H:%M")}',casa=casa,_d=ev['date'])
            if prox is None: prox=item
            proximos.append([nm,cn,item['data'],casa,ev['date'],ad['team'].get('abbreviation'),ad['team'].get('color'),c.get('venue',{}).get('fullName'),ad['team']['id']])
        top=lambda m:[[n,v,PID.get(n)] for n,v in sorted(m.items(),key=lambda kv:(-kv[1],kv[0]))[:3]]
        item=dict(n=cn,art=top(goals),ass=top(ass))
        if tab is not None:
            item['tab']=tab
            item['_st']=rowme[0] if rowme else None
            item['_pos']=rowme[1] if rowme else None
            # Champions no mata-mata: a tabela da primeira fase deixa de valer para o próximo jogo.
            if tipo=='ucl' and prox and prox['f']!='League Phase': item['mata']=prox['f']
        else:
            fases=[{k:v for k,v in j.items() if not k.startswith('_')} for j in jogos]
            if prox: fases.append({k:v for k,v in prox.items() if not k.startswith('_')})
            if prox: stt=['Em disputa',prox['f']]
            elif jogos and jogos[-1]['r']=='D': stt=['Eliminado',jogos[-1]['f']]
            elif jogos: stt=['Encerrada',jogos[-1]['f']]
            else: stt=['Em disputa','A definir']
            item['fases']=fases; item['status']=stt
        R['torn'].append(item)
    # liga info
    liga=R['torn'][0]
    st=liga['_st']
    R['tab']=liga['tab']; R['pos']=liga['_pos']; R['pts']=int(st['points']); R['jogosLiga']=int(st['gamesPlayed'])
    R['rec']=[int(st['wins']),int(st['ties']),int(st['losses'])]
    # casa/fora na liga
    code=T['comps'][0][1]
    h=[0,0,0];a=[0,0,0]
    for ev in get(f'{B}{code}/teams/{tid}/schedule').get('events',[]):
        c=ev['competitions'][0]
        if not c['status']['type']['completed']: continue
        me=[t for t in c['competitors'] if t['team']['displayName']==nome][0]
        ad=[t for t in c['competitors'] if t['team']['displayName']!=nome][0]
        gm,ga=placar(me),placar(ad)
        i=0 if gm>ga else (2 if gm<ga else 1)
        (h if me.get('homeAway')=='home' else a)[i]+=1
    R['nums']=[['Gols marcados',str(int(st['pointsFor']))],['Gols sofridos',str(int(st['pointsAgainst']))],['Em casa',f'{h[0]}V {h[1]}E {h[2]}D'],['Fora de casa',f'{a[0]}V {a[1]}E {a[2]}D']]
    # artilheiros gerais (temporada) para o cartão
    tk=lambda m:[[n,v,'Todas'] for n,v in sorted(m.items(),key=lambda kv:(-kv[1],kv[0]))[:5]]
    R['art']=tk(allgoals); R['ass']=[[n,v,PID.get(n)] for n,v in sorted(allass.items(),key=lambda kv:(-kv[1],kv[0]))[:5]]
    # elenco em destaque: 5 maiores participações em gols (gols + assistências), com camisa e posição do elenco da ESPN
    liga_code=T['comps'][0][1]
    ros=get(f'{B}{liga_code}/teams/{tid}/roster').get('athletes',[])
    POS={'G':'Goleiro','CD':'Zagueiro','CD-L':'Zagueiro','CD-R':'Zagueiro','D':'Defensor','LB':'Lateral','RB':'Lateral','LWB':'Lateral','RWB':'Lateral','DM':'Volante','CM':'Meia','M':'Meia','AM':'Meia','LM':'Meia','RM':'Meia','CAM':'Meia','F':'Atacante','CF':'Atacante','LF':'Atacante','RF':'Atacante','ST':'Atacante','LW':'Atacante','RW':'Atacante','SS':'Atacante'}
    PN={'Goalkeeper':'Goleiro','Defender':'Zagueiro','Midfielder':'Meia','Forward':'Atacante'}
    # estatística OFICIAL da liga (endpoint de temporada da ESPN, por jogador)
    CORE='https://sports.core.api.espn.com/v2/sports/soccer/leagues/'
    def oficial(a):
        j=get(f'{CORE}{liga_code}/seasons/2026/types/1/athletes/{a["id"]}/statistics/0')
        try:
            st={x['name']:x['value'] for c in j['splits']['categories'] for x in c['stats']}
            return a['displayName'],a['id'],int(st.get('totalGoals') or 0),int(st.get('goalAssists') or 0),int(st.get('appearances') or 0)
        except Exception: return a['displayName'],a['id'],0,0,0
    import concurrent.futures as cf
    with cf.ThreadPoolExecutor(8) as ex: of=list(ex.map(oficial,ros))
    ofg=sorted([o for o in of if o[2]>0],key=lambda o:(-o[2],-o[4],o[0]))
    ofa=sorted([o for o in of if o[3]>0],key=lambda o:(-o[3],-o[4],o[0]))
    R['art']=[[o[0],o[2],'Liga'] for o in ofg[:5]]
    R['ass']=[[o[0],o[3],o[1]] for o in ofa[:5]]
    R['torn'][0]['art']=[[o[0],o[2],o[1]] for o in ofg[:3]]
    R['torn'][0]['ass']=[[o[0],o[3],o[1]] for o in ofa[:3]]
    allgoals={o[0]:o[2] for o in of if o[2]}; allass={o[0]:o[3] for o in of if o[3]}
    pes={}
    for n in set(allgoals)|set(allass): pes[n]=allgoals.get(n,0)+allass.get(n,0)
    el=[]
    for n,v in sorted(pes.items(),key=lambda kv:(-kv[1],kv[0])):
        a=[x for x in ros if x['displayName']==n]
        if not a: continue
        a=a[0]; ab=a.get('position',{}).get('abbreviation'); pn=a.get('position',{}).get('name')
        el.append([int(a['jersey']) if a.get('jersey','').isdigit() else 0,n,POS.get(ab) or PN.get(pn) or pn,allgoals.get(n,0),allass.get(n,0)])
        if len(el)==5: break
    R['elenco']=el
    ordem={'Goleiro':0,'Defensor':1,'Zagueiro':1,'Lateral':2,'Volante':3,'Meia':4,'Atacante':5}
    full=[]
    for x in ros:
        ab=x.get('position',{}).get('abbreviation'); pn=x.get('position',{}).get('name')
        p=POS.get(ab) or PN.get(pn) or pn or ''
        n=x['displayName']
        full.append([int(x['jersey']) if str(x.get('jersey','')).isdigit() else 0,n,p,allgoals.get(n,0),allass.get(n,0)])
    full.sort(key=lambda r:(ordem.get(r[2],9),r[0] or 999,r[1]))
    R['elencoFull']=full
    R['roster']=[a['displayName'] for a in ros]
    R['rosterFull']=[a.get('fullName') or a['displayName'] for a in ros]
    # comp panel
    comp=[]
    for t in R['torn']:
        if 'tab' in t:
            comp.append([t['n'],f'{t["_pos"]}º lugar','Em disputa'])
        else:
            comp.append([t['n'],t['status'][1],t['status'][0]])
    R['comp']=comp
    resultados.sort(key=lambda r:r[6],reverse=True)
    R['res']=[r[:6] for r in resultados[:5]]
    proximos.sort(key=lambda r:r[4])
    R['prox']=[r[:4] for r in proximos[:4]]
    if proximos:
        p=proximos[0]; d=loc(p[4])
        R['adv']=p[0]; R['advS']=p[5]; R['advCor']='#'+p[6] if p[6] else '#444'
        R['dia']=DIA[d.weekday()]; R['data']=f'{d.day} {MES[d.month-1]}'; R['hora']=d.strftime('%H:%M')
        R['dias']=(d.date()-datetime.now(BR).date()).days; R['est']=p[7]; R['ligaProx']=p[1]; R['advId']=p[8]; R['meId']=tid
    # limpa campos internos
    for t in R['torn']:
        t.pop('_st',None); t.pop('_pos',None)
    R.pop('allp',None)
    out[key]=R
import concurrent.futures
def tem(i):
    try:
        r=urllib.request.urlopen(urllib.request.Request(f'https://a.espncdn.com/i/headshots/soccer/players/full/{i}.png',method='HEAD'),timeout=15)
        return r.status==200
    except Exception: return False
ids=set()
def coleta(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in('art','ass'):
                for x in v:
                    if len(x)>2 and x[2]: ids.add(x[2])
            else: coleta(v)
    elif isinstance(o,list):
        for x in o: coleta(x)
coleta(out)
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    ok={i:r for i,r in zip(ids,ex.map(tem,ids))}
def limpa(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in('art','ass'):
                for x in v:
                    if len(x)>2 and not ok.get(x[2]): x[2]=None
            else: limpa(v)
    elif isinstance(o,list):
        for x in o: limpa(x)
limpa(out)
print('fotos',sum(ok.values()),'de',len(ok))
js='// Dados reais da ESPN (gerado em '+datetime.now(BR).strftime('%d/%m/%Y %H:%M')+', horário de Brasília)\nconst REAL = '+json.dumps(out,ensure_ascii=False,indent=1)+'\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','layouts-temporario','desktop','real.js'),'w',encoding='utf-8').write(js)
for k,R in out.items():
    print(k,R['pos'],R['pts'],R['jogosLiga'],R['rec'],R['nums'],R['adv'],R['hora'],R['dia'],R['data'],R['est'],R['ligaProx'])
    for t in R['torn']: print('  ',t['n'],len(t.get('tab',[])) ,t['art'],t['ass'],t.get('status'),[ (f['f'],f['adv'],f['pl']) for f in t.get('fases',[])])
