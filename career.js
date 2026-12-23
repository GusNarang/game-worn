/* Career state (S) and season simulation. Everything in S is plain JSON and autosaves. */
const KEY='friday-to-sunday-save';let S=null;
const R0=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R0(a,b+1)),gs=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return(u-3)/.707},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),pickOf=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=RI(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const CKEY='friday-to-sunday-coach';
const save=()=>{if(!S)return;try{localStorage.setItem(S.mode==='coach'?CKEY:KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const money=n=>(n<0?'-':'')+'$'+(Math.abs(n)>=1e6?(Math.abs(n)/1e6).toFixed(1)+'M':Math.abs(Math.round(n)).toLocaleString('en-US'));
const team=id=>{const t=TEAMS[id],c=S&&S.colors&&S.colors[id];return c?{...t,p:c[0],s:c[1]}:t};
const rat=id=>(S&&S.rats&&S.rats[id])||TEAMS[id].rat;
const absR=id=>{const r=rat(id),s=TEAMS[id].stage;return s==='hs'?36+r*.3:s==='col'?46+r*.36:52+r*.4};
const AK=['spd','str','skl','agi','iq'];
const ovr=(p=S)=>{const w=POS[p.pos].w,t=w.reduce((a,b)=>a+b,0);return Math.round(AK.reduce((s,k,i)=>s+p.at[k]*w[i],0)/t)};
const effAt=()=>{const m=(S.mor-60)*.04,o={};AK.forEach(k=>o[k]=cl(S.at[k]+m,30,99));return o};
const CAP={hs:80,col:93,pro:99},REF={hs:61,col:74,pro:85};
const grow=(k,v)=>{const cap=CAP[S.stage],x=S.at[k];S.at[k]=cl(x+(v>0?v*cl((cap-x)/20,.08,1.1)*(S.stage==='pro'?.55:1)*(S.prom&&S.prom.hon&&S.prom.k==='pro'&&S.prom.team===S.team?1.15:1):v),30,99)};
const YR=['Freshman','Sophomore','Junior','Senior','Fifth-year senior'];
const yrName=()=>S.stage==='pro'?(S.year===1?'Rookie':'Year '+S.year):(S.rs&&S.stage==='col'?'Redshirt ':'')+YR[S.year-1].toLowerCase();
const cap1=s=>s[0].toUpperCase()+s.slice(1);

function newCareer(d){const base=d.build==='speed'?{spd:5,agi:3,str:-4}:d.build==='power'?{str:7,spd:-3,agi:-2,skl:1}:{skl:4,iq:4,spd:-2};const at={};AK.forEach((k,i)=>at[k]=47+POS[d.pos].w[i]*1.5+(base[k]||0)+R0(-1,1));
 S={v:1,name:d.name.trim()||'Jay Rivers',num:+d.num||POS[d.pos].num,pos:d.pos,skin:d.skin,build:d.build,bulk:{speed:.93,power:1.12,tech:1}[d.build]*(d.pos==='DL'?1.14:d.pos==='LB'||d.pos==='TE'?1.06:1),at,stage:'hs',team:d.team,year:1,season:d.season||2026,age:14,fame:3,chem:50,coach:50,mor:70,gpa:3.1,cash:200,own:[],inj:0,feed:[],rats:{},colors:{},career:{hs:{},col:{},pro:{}},hist:[],tro:[],offers:[],deals:[],games:0,hof:0};
 newSeason();feed('Friday Night Wire',S.name+' makes varsity at '+team(S.team).name+' as a '+YR[0].toLowerCase()+'.');save()}
const look=()=>{const g={};['visor','cleats','sleeves','towel','chain','goldmask'].forEach(k=>g[k]=S.own.includes(k)&&!(S.off_gear||[]).includes(k));return{num:S.num,skin:S.skin,gear:g,bulk:S.bulk}};
function feed(w,h){S.feed.unshift({w,h,l:Math.round((S.fame+4)*R0(30,240)),d:S.season+', '+(S.sea?weekName():'preseason')});S.feed.length=Math.min(S.feed.length,40)}

/* ---- schedule ---- */
function rr(ids){const a=shuf(ids);if(a.length%2)a.push(null);const n=a.length,out=[];for(let r=0;r<n-1;r++){const w=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];w.push((r+i)%2?[x,y]:[y,x])}out.push(w);a.splice(1,0,a.pop())}return out}
function pairUp(ids,bad){for(let t=0;t<30;t++){const p=shuf(ids),o=[];let ok=true;while(p.length>1){const a=p.shift();let i=p.findIndex(b=>!bad(a,b));if(i<0){if(t<29){ok=false;break}i=0}o.push([a,p.splice(i,1)[0]])}if(ok)return o}return[]}
function newSeason(){const st=S.stage,W=[];
 if(st==='hs')W.push(...rr(HS_IDS));
 else if(st==='col'){const seen=new Set(),kk=(a,b)=>a<b?a+b:b+a,cf=id=>TEAMS[id].conf;for(let w=0;w<4;w++){const p=pairUp(COL_IDS,(a,b)=>cf(a)===cf(b)||seen.has(kk(a,b)));p.forEach(([a,b])=>seen.add(kk(a,b)));W.push(p)}
  const cs={};for(const c in COLLEGE_RAW)if(c!=='Independent')cs[c]=rr(COLLEGE_RAW[c].map(r=>r[0]));for(let w=0;w<8;w++){const wk=[],left=['nd'];for(const c in cs)for(const g of cs[c][w%cs[c].length]){if(g[0]&&g[1])wk.push(g);else left.push(g[0]||g[1])}while(left.length>1)wk.push([left.shift(),left.shift()]);W.push(wk)}}
 else{const dv=Object.values(PRO_RAW).map(d=>rr(d.map(r=>r[0]))),seen=new Set(),kk=(a,b)=>a<b?a+b:b+a;for(let w=0;w<6;w++)W.push(dv.flatMap(d=>d[w%3].map(g=>w<3?g:[g[1],g[0]])));for(let w=0;w<11;w++){const p=pairUp(PRO_IDS,(a,b)=>TEAMS[a].conf===TEAMS[b].conf||seen.has(kk(a,b)));p.forEach(([a,b])=>seen.add(kk(a,b)));W.push(p)}const last=W.splice(5,1)[0],sh=shuf(W);sh.push(last);W.length=0;W.push(...sh)}
 const ids=st==='hs'?HS_IDS:st==='col'?COL_IDS:PRO_IDS,rec={};ids.forEach(i=>rec[i]=[0,0,0,0,0,0]);
 S.sea={wk:0,weeks:W,rec,post:null,stats:{},games:[],grades:[],offerWk:[]};if(st==='hs')S.sea.state=drawState();S.act=0;S.done=[];S.off=null;if(S.mode!=='coach')lifeSeason();setRole();wx()}
const maxAct=()=>(S.gpa<2&&S.stage!=='pro'?2:3)+(S.own.includes('jet')?1:0);
function setRole(){const o=S.role;if(S.mode!=='coach'&&!S.retired){if(!S.dc||S.rosT!==S.team)setComp();const r=dRank(),k=slots();S.role=r<=k?'Starter':r<=k+1?'Rotation':'Bench';linkComp()}else{const need=S.stage==='hs'?49:S.stage==='col'?57+(rat(S.team)-55)*.28-(S.year-1)*1.5:75+(rat(S.team)-70)*.18-Math.min(4,S.year-1);S.role=ovr()+(S.coach-50)*.08>=need?'Starter':'Rotation'}return o&&o!==S.role?S.role:null}
/* depth chart moves, for the news feed and the toast */
function roleNews(r,o){const t=team(S.team).name,c=compP().n,p=POS[S.pos].n.toLowerCase();return r==='Starter'?S.name+' wins a starting '+p+' job at '+t+'.':r==='Rotation'?(o==='Starter'?c+' takes the starting job from '+S.name+' at '+t+'.':S.name+' moves up into the '+p+' rotation at '+t+'.'):S.stage==='pro'?c+' moves ahead of '+S.name+', who will be inactive on game day for the '+t+'.':S.name+' falls to the scout team at '+t+'. '+c+' moves ahead.'}
const roleToast=(r,o)=>r==='Starter'?'You won a starting job.':r==='Rotation'?(o==='Starter'?'You lost the starting job. You’re in the rotation now.':'You moved up into the rotation.'):S.stage==='pro'?'You’ll be inactive on game day.':'You’ve been moved to the scout team.';
function wx(){S.wx=Math.random()<.13?'rain':S.sea.wk>7&&Math.random()<.2||S.sea.post&&S.stage!=='col'&&Math.random()<.3?'snow':'clear'}
/* ---- results of games the player is not in ---- */
function simGame(h,a,neu){const st=TEAMS[h].stage,m=(rat(h)-rat(a))*(st==='pro'?.42:.62)+(neu?0:2.2)+gs()*(st==='pro'?10.5:12),tot=cl(47+gs()*11,17,88);let x=Math.max(0,Math.round((tot+m)/2)),y=Math.max(0,Math.round((tot-m)/2));const fix=v=>v===1?0:v===2?3:v===4||v===5?6:v===8?7:v===11?10:v;x=fix(x);y=fix(y);if(x===y)m>0?x+=3:y+=3;return[x,y]}
function record(h,a,x,y,post){const r=S.sea.rec;if(post||!r[h]||!r[a])return;const cf=TEAMS[h].conf===TEAMS[a].conf,H=r[h],A=r[a];H[2]+=x;H[3]+=y;A[2]+=y;A[3]+=x;if(x>y){H[0]++;A[1]++;if(cf){H[4]++;A[5]++}}else{A[0]++;H[1]++;if(cf){A[4]++;H[5]++}}}
const tbl=ids=>ids.slice().sort((a,b)=>{const r=S.sea.rec,p=i=>{const q=r[i],c=q[4]+q[5];return S.stage==='pro'?q[0]*100+q[4]+(q[2]-q[3])/1000:(c?q[4]/c:0)*100+q[0]+(q[2]-q[3])/1000};return p(b)-p(a)});
const confAvg={};Object.keys(COLLEGE_RAW).forEach(c=>confAvg[c]=COLLEGE_RAW[c].reduce((s,r)=>s+r[5],0)/COLLEGE_RAW[c].length);
const poll=()=>COL_IDS.slice().sort((a,b)=>pollS(b)-pollS(a));
const pollS=i=>{const r=S.sea.rec[i];return r[0]*6-r[1]*7.5+rat(i)*.55+confAvg[TEAMS[i].conf]*.5+((S.sea.champs||[]).includes(i)?6:0)};
const confIds=id=>(TEAMS[id].stage==='hs'?HS_IDS:TEAMS[id].stage==='col'?COLLEGE_RAW[TEAMS[id].conf].map(r=>r[0]):PRO_RAW[TEAMS[id].conf].map(r=>r[0]));
/* ---- postseason ---- */
/* this season's PIAA field from outside the WPIAL: [semifinal opponent, final opponent]. Saves from before it was drawn keep McDevitt and the Prep */
const SO=k=>(S.sea&&S.sea.state||['mcd','sjp'])[k];
function drawState(){return shuf(PIAA_IDS.slice()).slice(0,2).sort((a,b)=>rat(a)-rat(b))}
/* difficulty for both modes: player rivals, coach team rating (program.js) */
const DIFS=[['easy','Easy','Softer competition'],['normal','Normal','The way it’s meant to be'],['hard','Hard','Everyone is coming for your spot'],['extreme','Extreme','Nothing is given. One bad year ends you']];
const DVL={easy:-1,normal:0,hard:1.5,extreme:2.6},dvOf=()=>DVL[typeof S!=='undefined'&&S&&S.diff]||0;
const POSTN={hs:['WPIAL semifinal','WPIAL championship','PIAA semifinal','PIAA state championship'],col:['Conference championship','Playoff first round','Playoff quarterfinal','Playoff semifinal','National championship'],pro:['Wild card round','Divisional round','Conference championship','Super Bowl']};
function groupPairs(){const p=S.sea.post,out=[],bye=[];if(p.g.every(g=>g.length===1)&&p.g.length===2)return{out:[[p.g[0][0],p.g[1][0]]],bye};p.g.forEach(g=>{const n=g.length;if(n<2)return;const size=2**Math.ceil(Math.log2(n)),by=size-n;bye.push(...g.slice(0,by));const q=g.slice(by);for(let i=0;i<q.length/2;i++)out.push([q[i],q[q.length-1-i]])});return{out,bye}}
function startPost(){const st=S.stage,p=S.sea.post={r:0,g:[],log:[]};
 if(st==='col'){p.pairs=[];for(const c in COLLEGE_RAW)if(c!=='Independent'){const t=tbl(COLLEGE_RAW[c].map(r=>r[0]));p.pairs.push([t[0],t[1]])}p.conf=1}
 else{p.g=seedGroups();p.seeds=p.g.map(g=>g.slice())}
 setPairs()}
function setPairs(){const p=S.sea.post;if(p.conf&&p.r===0){p.bye=[];return}if(S.stage==='col'&&p.r===1&&!p.g.length){p.g=seedGroups();p.seeds=p.g.map(g=>g.slice());const me=S.team;if(!p.g[0].includes(me)&&S.sea.rec[me][0]>=6){const o=poll().filter(i=>!p.g[0].includes(i)&&S.sea.rec[i][0]>=6&&i!==me&&TEAMS[i].conf!==TEAMS[me].conf);const my=pollS(me);o.sort((a,b)=>Math.abs(pollS(a)-my)-Math.abs(pollS(b)-my));if(o.length)p.bowl=[me,o[RI(0,Math.min(4,o.length-1))]]}}
 const{out,bye}=S.stage==='col'&&p.seeds?colRound():groupPairs();p.pairs=out;p.bye=bye;if(p.bowl&&p.r===1)p.pairs=[...out,p.bowl]}
function advPost(res){const p=S.sea.post,st=S.stage,win=new Map(res.map(([a,b,x,y])=>[a+b,x>y?a:b]));res.forEach(r=>p.log.push([p.r,...r]));const w=res.map(([a,b,x,y])=>x>y?a:b);
 if(st==='col'&&p.r===0){S.sea.champs=w;p.r=1;if(w.includes(S.team))trophy(TEAMS[S.team].conf+' champion');p.g=[];setPairs();return}
 if(p.bowl&&p.r===1&&w.includes(S.team))trophy((typeof bowlNm==='function'?bowlNm():'Bowl game')+' winner');
 if(st==='hs'&&p.r>=1){if(p.r===1&&w[0]===S.team)trophy('WPIAL champion');if(p.r===3||(p.r===2&&w[0]===SO(0))||false){if(p.r===3){p.champ=w[0];if(w[0]===S.team)trophy('PIAA state champion')}else{const f=simGame(SO(0),SO(1),1);p.log.push([3,SO(0),SO(1),...f]);p.champ=f[0]>f[1]?SO(0):SO(1)}return}p.r++;p.g=[[w[0],p.r===2?SO(0):SO(1)]];setPairs();return}
 if(p.g.every(g=>g.length===1)&&p.g.length===2||(p.g.length===1&&p.g[0].length===2)){if(st!=='hs'){p.champ=w[0];if(w[0]===S.team)trophy(st==='pro'?'Super Bowl champion':'National champion');return}}
 p.g=p.g.map(g=>g.filter(i=>p.bye.includes(i)||w.includes(i)));if(st==='pro'&&p.r===2&&w.includes(S.team))trophy(TEAMS[S.team].conf.slice(0,3)+' champion');p.r++;setPairs()}
function postName(){const p=S.sea.post;if(p.bowl&&p.r===1&&p.bowl.includes(S.team))return typeof bowlNm==='function'?bowlNm():'Bowl game';if(S.stage==='col'&&p.r===0)return TEAMS[S.team].conf+' championship';if(S.stage==='pro'&&p.r===2)return TEAMS[S.team].conf.slice(0,3)+' championship';return POSTN[S.stage][p.r]+(typeof cfpNm==='function'?cfpNm(p.r):'')}
const weekName=()=>S.sea.post?postName():'Week '+(S.sea.wk+1);
/* current game: {h,a,opp,home,neu} or null when the player has none */
function curGame(){const s=S.sea,p=s.post;const l=p?(p.champ?[]:p.pairs):s.weeks[s.wk]||[];const g=l.find(x=>x.includes(S.team));if(!g)return null;const neu=!!p&&(S.stage==='hs'?p.r>0:S.stage==='col'?p.r!==1||!!p.bowl:p.r===3);return{h:g[0],a:g[1],opp:g[0]===S.team?g[1]:g[0],home:g[0]===S.team,neu}}
/* play out every other game this week and move the calendar on. mine=[h,a,x,y] */
function closeWeek(mine){const s=S.sea,p=s.post;s.last=[];if(p){const res=p.pairs.map(g=>mine&&g[0]===mine[0]&&g[1]===mine[1]?mine:[...g,...simGame(g[0],g[1],p.r!==0&&S.stage!=='hs')]);s.last=res.slice(0,16);advPost(res);if(p.champ){s.over=1}else if(!alive())simOutPost()}
 else{s.weeks[s.wk].forEach(g=>{const m=mine&&g[0]===mine[0]&&g[1]===mine[1];const[x,y]=m?[mine[2],mine[3]]:simGame(g[0],g[1]);record(g[0],g[1],x,y);if(g.some(i=>TEAMS[i].conf===TEAMS[S.team].conf))s.last.push([g[0],g[1],x,y])});s.wk++;if(s.wk>=s.weeks.length){startPost();if(!alive())simOutPost()}}
 weekly()}
const alive=()=>{const p=S.sea.post;return p.pairs.some(g=>g.includes(S.team))||(p.bye||[]).includes(S.team)||(S.stage==='col'&&p.r===0&&(S.sea.rec[S.team][0]>=6))};
function simOutPost(){const p=S.sea.post;let n=0;while(!p.champ&&n++<9){advPost(p.pairs.map(g=>[...g,...simGame(g[0],g[1],1)]))}S.sea.over=1}
function weekly(){S.act=0;S.done=[];if(S.inj>0)S.inj=Math.max(0,S.inj-(S.own.includes('chef')?2:1));S.mor=cl(S.mor+2,10,99);if(S.own.includes('chain'))S.fame+=.25;
 if(S.stage==='pro'&&S.con&&!S.sea.post)S.cash+=S.con.sal*1e6/17*.55;if(S.stage==='col')S.cash+=Math.round(S.fame*55);S.deals.forEach(d=>{S.cash+=d.pay;d.wk--});S.deals=S.deals.filter(d=>d.wk>0);S.fame=cl(S.fame,0,100);lifeWeek();const o0=S.role,r=setRole();if(r&&S.mode!=='coach')feed('Depth Chart Daily',roleNews(r,o0));wx()}

/* ---- recruiting ---- */
const avgG=()=>S.sea.grades.length?S.sea.grades.reduce((a,b)=>a+b,0)/S.sea.grades.length:60;
const recScore=()=>ovr()+(avgG()-60)*.12+S.fame*.07+(S.hsBoost||0);
const stars=()=>{const v=recScore();return v>=77?5:v>=70?4:v>=63?3:v>=56?2:1};
const colNeed=id=>47+(rat(id)-55)*.66-(['pitt','psu','wvu','tem'].includes(id)?2.5:0);
function scout(){if(S.stage!=='hs'||S.year<2)return null;const v=recScore(),c=COL_IDS.filter(i=>!S.offers.includes(i)&&colNeed(i)<=v+R0(-2,1.5));if(!c.length||Math.random()<.35)return null;c.sort((a,b)=>rat(b)-rat(a));const id=c[Math.floor(R0()**1.4*c.length)];S.offers.push(id);feed('Recruiting Desk',team(id).name+' has offered '+S.name+' ('+stars()+'-star '+S.pos+', '+team(S.team).name+').');return id}
/* ---- awards ---- */
function trophy(n){S.tro.push([n,S.season,S.team])}
function awards(){const RS=[];S.showR=RS;const g=avgG(),r=S.sea.rec[S.team],n=S.sea.grades.length,st=S.stage,score=g-(st==='pro'?3:0)+(r[0]/(r[0]+r[1]||1)-.5)*14+S.fame*.05+gs()*3,out=[];const low=n<5;const A=(t,c,h)=>{RS.push({t,win:!low&&score>=c,near:!low&&score>=c-9});if(!low&&score>=c){out.push(t);trophy(t);S.hof+=h*.6}};
 if(st==='hs'){A('All-Conference',70,0);A('All-State',79,.5);A('WPIAL Player of the Year',85,1);if(S.year===4)A('Mr. Pennsylvania Football',88,1)}
 else if(st==='col'){A('All-Conference',72,.5);A('All-American',80,1.5);A('Conference Player of the Year',84,1.5);if(!['K'].includes(S.pos))A('Heisman Trophy',['QB','RB','WR'].includes(S.pos)?88:93,5)}
 else{if(S.year===1)A('Rookie of the Year',77,4);A('Pro Bowl',72,2.5);A('All-Pro',80,5);if(S.pos!=='K')A(POS[S.pos].side==='D'?'Defensive Player of the Year':'Offensive Player of the Year',86,6);if(S.pos!=='K')A('League MVP',S.pos==='QB'?86:92,8)}
 return out}
const addStats=(t,s)=>{for(const k in s)t[k]=k==='long'?Math.max(t[k]||0,s[k]):(t[k]||0)+s[k];return t};
const FIELDS={QB:[['yds','Pass yards'],['td','Pass TDs'],['int','Picks'],['pct','Completion %'],['ry','Rush yards'],['rtd','Rush TDs']],RB:[['att','Carries'],['ry','Rush yards'],['rtd','Rush TDs'],['ypc','Yards a carry'],['rec','Catches']],WR:[['rec','Catches'],['yds','Yards'],['td','TDs'],['avg','Yards a catch']],TE:[['rec','Catches'],['yds','Yards'],['td','TDs'],['avg','Yards a catch']],DL:[['tkl','Tackles'],['sk','Sacks'],['ff','Forced fumbles']],LB:[['tkl','Tackles'],['sk','Sacks'],['int','Picks'],['ff','Forced fumbles']],CB:[['int','Picks'],['pbu','Breakups'],['tkl','Tackles'],['dtd','Return TDs']],S:[['int','Picks'],['pbu','Breakups'],['tkl','Tackles'],['dtd','Return TDs']],K:[['fgm','FG made'],['fga','FG tried'],['long','Long'],['xp','Extra points']]};
const statV=(s,k)=>k==='pct'?(s.att?Math.round(s.cmp/s.att*100):0):k==='ypc'?(s.att?(s.ry/s.att).toFixed(1):'0.0'):k==='avg'?(s.rec?(s.yds/s.rec).toFixed(1):'0.0'):(s[k]||0).toLocaleString('en-US');
function grade(s,share=1){const p=S.pos,g=k=>s[k]||0;let v=p==='QB'?48+g('yds')*.075+g('td')*8-g('int')*9+g('ry')*.12+g('rtd')*8:p==='RB'?45+g('ry')*.26+g('rtd')*9+g('rec')*2:p==='WR'?45+g('rec')*2+g('yds')*.22+g('td')*9:p==='TE'?48+g('rec')*3+g('yds')*.25+g('td')*10:p==='DL'?50+g('tkl')*4+g('sk')*13+g('ff')*9:p==='LB'?44+g('tkl')*3.6+g('sk')*9+g('int')*14+g('ff')*9:p==='K'?50+g('fgm')*11-(g('fga')-g('fgm'))*11+g('xp')*1.5+(g('long')>=50?8:0):50+g('tkl')*2.6+g('int')*16+g('pbu')*7+g('dtd')*12;if(share<1&&p!=='K')v=48+(v-48)*1.35;v-={QB:10,RB:11,WR:12,TE:13,DL:12,LB:17,CB:9,S:8,K:-4}[p];v-=(typeof LVD==='function'?LVD().gr:0);if(v>78)v=78+(v-78)*.45;return Math.round(cl(v,20,99))}
