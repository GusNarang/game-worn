/* Player mode, more of a life: next man up, special teams, streaks, offers that follow big games, rival payoffs,
   off-field choices that come back around, the Hall of Fame, league history and award races.
   Hooks into the other files by wrapping their functions. */

/* ---- pop-ups waiting for the next time the hub draws: S.pops = [{t,b,fx} | {ev}] ---- */
const popQ=p=>{(S.pops=S.pops||[]).push(p)};
/* popups only open over the main tabbed page, never over a recap, show or game screen (closing one redraws the page) */
const onHub=()=>!!document.querySelector("#app nav")&&!document.getElementById("arn");
let popBusy=0;
async function showPop(){if(popBusy||!S||!S.pops||!S.pops.length||!onHub())return;popBusy=1;const p=S.pops.shift();save();
 if(p.ev!=null)await lifeEvent(p.ev);else{if(p.fx)apply(p.fx);save();await ask(p.t,p.b+(p.fx?`<p class="mut">${fxText(p.fx)}</p>`:''),[p.ok||'Okay'])}
 popBusy=0;hub()}
const _hub=hub;
hub=function(){_hub();if(S&&!S.retired&&S.mode!=='coach'&&tab==='week'&&S.pops&&S.pops.length&&!busy)setTimeout(showPop,60)};

/* ---- form: the last three games ---- */
const formV=()=>{const g=(S.sea&&S.sea.grades||[]).slice(-3);if(g.length<3)return 0;const a=g.reduce((s,x)=>s+x,0)/3;return a>=78?1:a<=52?-1:0};
const formB=()=>formV()*1.5;
const formTag=()=>{const f=formV();return f>0?'<p class="own">On a heater. Three big games in a row, and your coach has noticed.</p>':f<0?'<p class="no">In a slump. Three rough games in a row. Your spot is in danger.</p>':''};

/* ---- next man up, special teams, life events and old choices, every week ---- */
const STP=['RB','WR','TE','LB','CB','S'];
const _lifeWeek=lifeWeek;
lifeWeek=function(){_lifeWeek();if(!isCar()||S.retired)return;
 if(!S.sea.post&&(S.role==='Bench'||S.role==='Rotation')&&Math.random()<(S.role==='Bench'?.12:.1)){S.nmu=1;popQ({t:'Next man up',b:`<p>The starter tweaked something in practice. ${S.role==='Bench'?'You’re suiting up this week, and':'This week'} the second half is yours.</p><p class="mut">Play well and your coach won’t forget it.</p>`,ok:'Get ready'})}
 (S.later||[]).forEach(l=>l.w--);const due=(S.later||[]).filter(l=>l.w<=0);S.later=(S.later||[]).filter(l=>l.w>0);due.forEach(l=>popQ({t:l.t,b:'<p>'+esc(l.b)+'</p>',fx:l.fx}));
 if(!S.sea.post&&!S.nmu&&Math.random()<.11){const l=LEVT.map((_,i)=>i).filter(i=>!(LEVT[i].no||[]).includes(S.stage)&&!(S.levS||[]).includes(i));if(l.length){const k=pickOf(l);(S.levS=S.levS||[]).push(k);if(S.levS.length>=LEVT.length-1)S.levS=[];popQ({ev:k})}}};
const _camp=camp;
camp=function(){const b=S.role==='Bench'&&S.mode!=='coach'&&STP.includes(S.pos);_camp();if(b){S.mor=cl(S.mor+2.5,10,99);S.coach=cl(S.coach+1,0,99)}};

/* the starter is out: you get the second half */
const _newGame=newGame;
newGame=function(){_newGame();if(S.nmu&&S.mode!=='coach'){G.bench=0;G.out=0;G.rot=1;G.nmu=1;const mine=G.plan.map((p,i)=>i).filter(i=>G.side==='K'?G.plan[i]==='us':G.plan[i]===(G.side==='O'?'us':'them'));G.live=mine.filter(i=>i>=8)}};
const _finishGame=finishGame;
finishGame=function(){const nmu=G&&G.nmu,riv=G&&G.riv,bn=G&&G.bench,inj0=S.inj>0,n0=(S.sea.grades||[]).length,r=_finishGame();if(S.mode==='coach')return r;const played=!inj0&&!bn&&S.sea.grades.length>n0,gr=played?S.sea.grades.at(-1):null;
 if(nmu){delete S.nmu;if(played&&gr!=null){S.coach=cl(S.coach+(gr-58)*.07,0,99);feed('Depth Chart Daily',S.name+(gr>=75?' came off the bench and took over.':' got the second half and held it together.'))}}
 if(played&&gr!=null){
  if(gr>=88){S.potw=(S.potw||0)+1;feed('Weekly Honors',S.name+' is the '+({hs:'WPIAL',col:TEAMS[S.team].conf,pro:TEAMS[S.team].conf.slice(0,3)}[S.stage])+' player of the week.');toast('Player of the week')}
  if(S.stage==='hs'&&S.year>=2&&(gr>=86||riv&&gr>=78)&&Math.random()<.5){const n0=S.offers.length,id=scout();if(id&&S.offers.length>n0)toast(team(id).name+' offered after that game.')}}
 return r};

/* ---- rival payoffs ---- */
const _nemSeason=nemSeason;
nemSeason=function(){_nemSeason();const n=S.nem;if(n&&S.stage==='pro'&&S.year>=2&&n.team!==S.team&&!n.mate&&Math.random()<.1){n.team=S.team;n.mate=1;feed('Transactions',n.n+' signs with the '+team(S.team).name+'. Yes, really.');popQ({t:'Teammates',b:nemG`<p>${esc(n.n)} just signed with the ${esc(team(S.team).name)}. Same locker room. Same meetings. Same film.</p><p class="mut">After all of it, you’re on the same side.</p>`})}};
const _closeWeek=closeWeek;
closeWeek=function(mine){_closeWeek(mine);if(S.mode==='coach')return;const s=S.sea,p=s.post;
 if(!p)raceWeek();
 const g=curGame(),n=S.nem;if(p&&n&&g&&g.opp===n.team&&S.nemT!==S.season){const last=S.stage==='hs'?p.r===3:S.stage==='col'?p.r===4:p.r===3;if(last){S.nemT=S.season;popQ({t:nemG('It had to be him'),b:nemG`<p>For the title, it’s ${esc(team(n.team).name)}. Which means it’s ${esc(n.n)}.</p><p class="mut">You’re ${n.w}-${n.l} against him. One more.</p>`,ok:'Let’s go'})}}
 if(p&&p.champ&&!s.lh)logLH()};

/* ---- off-field choices. o: [label, fx now, later {w weeks, t, b, fx}] ---- */
const LEVT=[
 {t:'The party',b:'Friday night after the game. Half the team is going. Film is at 8 tomorrow.',o:[['Go, and stay late',{chem:4,mor:3},{w:1,t:'Film at 8',b:'You walked in at 8:20. Coach didn’t say a word. He didn’t have to.',fx:{coach:-5}}],['Show up, leave early',{chem:2}],['Stay in',{iq:1,coach:2}]]},
 {t:'A teammate in trouble',b:'{m} got caught somewhere he shouldn’t have been. He wants you to say he was with you.',o:[['Cover for him',{chem:6},{w:3,t:'It came out',b:'The story didn’t hold up, and now your name is in it.',fx:{coach:-8,fame:-3}}],['Tell him to own it',{coach:3,chem:-3}],['Stay out of it',{}]]},
 {t:'Your coach might leave',b:'Word is your position coach is interviewing somewhere else.',o:[['Ask him straight',{coach:4}],['Start looking out for yourself',{fame:2,mor:-2},{w:2,t:'He stayed',b:'He stayed. He also heard you were shopping yourself around.',fx:{coach:-6}}],['Keep your head down',{skl:1}]]},
 {t:'A brand wants you',b:'A local car dealer wants you in a commercial. They film on a practice day.',o:[['Skip practice for it',{money:4000,fame:4},{w:1,t:'You missed practice',b:'Your coach doesn’t care how good the commercial came out.',fx:{coach:-6}}],['Film it on your day off',{money:2500,fame:2,mor:-2}],['Pass',{coach:1}]]},
 {t:'Family first',b:'Your little brother has his biggest game the same night as your team banquet.',o:[['Go to his game',{mor:6}],['Go to the banquet',{coach:2,fame:1}]]},
 {t:'The late-night lift',b:'A trainer says he’s open at 11 p.m. if anybody wants extra work.',o:[['Every night this week',{str:1.2,spd:.8,mor:-3},{w:2,t:'Your legs are gone',b:'You overdid it, and your body is telling you about it.',fx:{spd:-.6,mor:-2}}],['Once',{str:.6}],['Sleep',{mor:3}]]},
 {t:'The question',b:'A reporter asks if you think you should be starting.',o:[['“I should be.”',{fame:4,coach:-4}],['“I’ll earn it.”',{coach:3}],['“No comment.”',{}]]},
 {t:'An envelope',b:'A man in a team polo hands you an envelope after practice. “For the effort.”',o:[['Take it',{money:5000},{w:4,t:'Somebody talked',b:'The envelope made the paper. You lose trust, and people look at you differently.',fx:{coach:-10,fame:-5,mor:-6}}],['Hand it back',{coach:2}],['Tell your coach',{coach:5,chem:-2}]],no:['pro']}];
async function lifeEvent(k){const e=LEVT[k],m=(crew()[0]||{n:'A teammate'}).n,i=await ask(e.t,'<p>'+esc(e.b.replace('{m}',m))+'</p>',e.o.map(o=>o[0])),o=e.o[i];apply(o[1]);if(o[2])(S.later=S.later||[]).push({...o[2]});save();hub();const ft=fxText(o[1]);if(ft)toast(ft)}

/* ---- award races: player of the year, Heisman, MVP ---- */
const RACE={hs:'Player of the Year race',col:'Heisman watch',pro:'MVP race'};
function raceInit(){const s=S.sea;if(s.race&&s.race.st===S.stage)return s.race;const ids=(S.stage==='hs'?[...HS_IDS,...PIAA_IDS]:S.stage==='col'?COL_IDS:PRO_IDS).filter(i=>i!==S.team),P=['QB','QB','RB','WR','QB','RB','DL','LB'];
 s.race={st:S.stage,c:[...Array(6)].map(()=>({n:newName(),t:pickOf(ids),p:pickOf(P),b:R0(-3,6),g:[]}))};return s.race}
function raceWeek(){const r=raceInit();r.c.forEach(c=>c.g.push(cl(76+c.b+gs()*8,40,99)))}
function raceHTML(){if(!S.sea||S.retired)return'';const r=raceInit(),wk=Math.max(1,S.sea.wk),av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,me=S.sea.grades,mine=me.length?av(me)*Math.min(1,me.length/(wk*.8)):0;
 const rows=[...r.c.map(c=>({n:c.n,d:short(team(c.t))+', '+POS[c.p].n.toLowerCase(),v:av(c.g)})),{n:S.name,d:short(team(S.team))+', '+POS[S.pos].n.toLowerCase(),v:mine,me:1}].sort((a,b)=>b.v-a.v);const k=rows.findIndex(x=>x.me);
 return`<section class="sec"><h2>${RACE[S.stage]}</h2><p class="mut">${k===0?'You’re the favorite. Don’t let up.':k<3?'You’re in it.':me.length?'You need more big games, and more snaps.':S.sea.wk?'You can’t win it from the sideline.':'Nobody has played a down yet.'}</p><div class="list">${rows.slice(0,Math.max(5,k+1)).map((x,i)=>`<div class="${x.me?'me_':''}"><span><b>${i+1}. ${esc(x.n)}</b> <span class="mut">${esc(x.d)}</span></span><b class="end num">${x.v?Math.round(x.v):'–'}</b></div>`).join('')}</div></section>`}
const _vSeason=vSeason;
vSeason=function(v){_vSeason(v);const p=v.querySelector('.pad');if(p)p.insertAdjacentHTML('beforeend',raceHTML())};

/* ---- league history, both modes ---- */
function logLH(){const s=S.sea,p=s.post;if(!p||!p.champ||s.lh)return;s.lh=1;(S.lh=S.lh||[]).unshift({s:S.season,st:S.stage,c:p.champ,me:S.team,aw:S.tro.filter(t=>t[1]===S.season).map(t=>t[0])});S.lh.length=Math.min(60,S.lh.length)}
function lhHTML(){const L=S.lh||[];if(!L.length)return'';return`<section class="sec"><h2>League history</h2><div class="scroll"><table><tr><th>Season</th><th>Champion</th><th>You</th></tr>${L.map(h=>`<tr><td>${h.s}, ${LV[h.st]||''}</td><td>${helmet(TEAMS[h.c],22)} ${esc(TEAMS[h.c].name)}</td><td>${h.c===h.me?'<b class="own">Champions</b>':esc(TEAMS[h.me].name)}${h.aw.length?'. '+esc(h.aw.join(', ')):''}</td></tr>`).join('')}</table></div></section>`}
const _vLegacy=vLegacy;
vLegacy=function(v){_vLegacy(v);const p=v.querySelector('.pad');if(p)p.insertAdjacentHTML('beforeend',lhHTML())};
const _vCareer=vCareer;
vCareer=function(){return _vCareer()+lhHTML()};
const _gradeYear2=gradeYear;
gradeYear=function(){logLH();return _gradeYear2()};

/* ---- the Hall of Fame ---- */
function hofHead(){if(S.hof<50)return'';const t=team(S.team),tr=S.tro.filter(x=>x[0]!=='Hall of Fame');return`<div class="row" style="flex-wrap:nowrap;gap:18px;margin-bottom:14px">${jers(t,S.num,110,{me:1})}<div><div class="huge num">${esc(String(S.num))}</div><p>Class of ${S.season+5}. Retired at ${esc(t.name)}.</p></div></div>${tr.length?`<p><b>${tr.length} troph${tr.length===1?"y":"ies"}.</b> ${esc([...new Set(tr.map(x=>x[0]))].slice(0,6).join(', '))}.</p>`:''}`}

/* ---- your agent: picked once you go pro, paid on every deal after ---- */
const AGT=[['sh','A shark','Squeezes every dollar out of a deal. Front offices hate him',1.12,{coach:-3}],['bg','A big agency','Solid deals and good connections',1.05,{fame:3}],['fr','Your uncle','Cheap and loyal. You leave money on the table',.94,{mor:6}]];
const agM=()=>(AGT.find(a=>a[0]===S.agent)||[0,0,0,1])[3];
async function pickAgent(){if(S.agent)return;const i=await ask('Pick an agent','<p>You’re a pro now. Somebody has to sit across the table from the front office.</p>',AGT.map(a=>({t:a[1],d:a[2]+'. '+fxText(a[4])})));S.agent=AGT[i][0];apply(AGT[i][4]);feed('Transactions',S.name+' signs with '+AGT[i][1].replace(/^A /,'a ').replace(/^Your/,'his')+' for representation.');save()}
const _freeAgency=freeAgency;
freeAgency=async function(){await pickAgent();const c0=S.con;await _freeAgency();if(S.con&&S.con!==c0&&agM()!==1){S.con.sal=+(S.con.sal*agM()).toFixed(1);S.cash+=Math.round(S.con.sal*3e5*(agM()-1));save();hub()}};
const _showPop=showPop;
showPop=async function(){if(!popBusy&&onHub()&&S&&S.stage==='pro'&&!S.agent&&!S.retired){popBusy=1;await pickAgent();popBusy=0;hub();return}return _showPop()};
const _hub2=hub;
hub=function(){_hub2();if(S&&!S.retired&&S.mode!=='coach'&&tab==='week'&&S.stage==='pro'&&!S.agent&&!busy&&!popBusy)setTimeout(showPop,60)};

/* ---- form shows on the Player tab and moves the depth chart ---- */
const _vPlayer=vPlayer;
vPlayer=function(v){_vPlayer(v);const p=v.querySelector('.pad');if(p&&formTag())p.insertAdjacentHTML('afterbegin',formTag())};
