/* Coach mode, the program around you: coordinators, facilities and money, the hot seat, recruiting battles and the locker room.
   Facilities and money belong to the school or club (S.prog[team]); your coordinators follow you from job to job (S.hc.co).
   Hooks into staff.js and coach.js by wrapping their functions, so those files keep working on their own. */

/* ---- coordinators ---- */
const OC_STY={air:['Air raid','Throws early and often. Passes hit harder'],grd:['Ground and pound','Leans on the run. Runs hit harder'],pro:['Pro style','Play action, and quarterbacks grow faster'],spr:['Spread option','Quick throws and outside runs work better']};
const DC_STY={blz:['Blitz heavy','Gets home on the quarterback'],c2:['Two-deep shell','Takes away the deep ball'],swm:['Swarm','Stops the run cold'],bnd:['Bend, don’t break','Stiffens in the red zone']};
const CO_SB={hs:1200,col:1.6e5,pro:4e5};
const coSal=(c,st=S.stage)=>Math.round(CO_SB[st]*c.lv**1.5*(c.pm||1)/100)*100;
const stars5=v=>'<span class="stz" aria-label="'+Math.round(v)+' of 5">'+'★'.repeat(Math.round(v))+'<span class="off">'+'★'.repeat(5-Math.round(v))+'</span></span>';
function newCo(k,lv){const sty=Object.keys(k==='oc'?OC_STY:DC_STY);return{k,n:newName(),sty:pickOf(sty),lv:cl(lv,1,5),age:RI(31,58)}}
const coName=c=>(c.k==='oc'?OC_STY:DC_STY)[c.sty][0];
const coWhat=c=>(c.k==='oc'?OC_STY:DC_STY)[c.sty][1];
const coRole=k=>k==='oc'?'Offensive coordinator':'Defensive coordinator';

/* style bonus on one snap. us = your offense on the field. Same units as cplay's adj */
function coAdj(us,oc,dc,left){const H=B&&B.hc;if(!H||!H.co||B.me!==S.team)return 0;const O=H.co.oc,D=H.co.dc;let a=0;
 if(us&&O){const run=OFFC[oc].k==='run';a+=O.sty==='air'&&!run?.05:O.sty==='grd'&&run?.05:O.sty==='pro'&&oc===4?.07:O.sty==='spr'&&(oc===1||oc===2||oc===3)?.045:0}
 if(!us&&D){const run=OFFC[oc].k==='run';a-=D.sty==='swm'&&run?.06:D.sty==='c2'&&(oc===5||oc===4)?.07:D.sty==='blz'&&!run?.04:D.sty==='bnd'&&left<=20?.09:0}
 return a}

/* ---- facilities and money ---- */
const FACS=[['wr','Weight room','Every player grows a little faster'],['med','Training room','Injuries heal faster'],['stad','Stadium and locker room','Recruits come, fans come, money comes'],['film','Film room','Sharper game plans every week']];
const FAC_C={hs:15000,col:1.4e6,pro:4e6},REV={hs:40000,col:7e6,pro:30e6};
const facCost=(lv,st=S.stage)=>FAC_C[st]*(lv+1);
function prog(id=S.team){S.prog=S.prog||{};let p=S.prog[id];if(!p){const t=TEAMS[id],st=t.stage,b=st==='hs'?50:st==='col'?55:70,s=st==='hs'?10:st==='col'?10:7,lv=k=>cl(Math.round(1+(t.rat-b)/s+((hsh(id+k)%7)-3)*.2),1,5);p=S.prog[id]={fac:{wr:lv('wr'),med:lv('med'),stad:lv('stad'),film:lv('film')},bank:Math.round(REV[st]*.45),bld:{},rev:0}}return p}
const fac=k=>prog().fac[k];
const diffB=()=>({easy:1.5,hard:-1.5}[S.diff]||0)-({hs:0,col:.8,pro:1.4}[S.stage]||0);
/* what your staff and buildings add to the team rating, in every game, coached or simmed */
function staffB(){const H=S.hc;if(!H||!H.co)return 0;const c=H.co;return((c.oc?c.oc.lv-3:-1.2)+(c.dc?c.dc.lv-3:-1.2))*.45+(fac('film')-3)*.2+diffB()}

/* ---- setup and upgrades of old saves ---- */
const _upgradeCoach=upgradeCoach;
upgradeCoach=function(){_upgradeCoach();const H=S.hc;if(!H.co){const r=cl(2+(H.rep-30)/30,1.5,4);H.co={oc:newCo('oc',r+gs()*.4),dc:newCo('dc',r+gs()*.4)}}prog();S.ros&&S.ros.forEach(p=>{if(p.hp==null)p.hp=60})};
const _reRate=reRate;
reRate=function(){_reRate();if(S&&S.hc&&S.hc.co&&S.rats&&S.rats[S.team]!=null)S.rats[S.team]=Math.round(cl(S.rats[S.team]+staffB(),42,99)*10)/10};

/* ---- every week: buildings and coordinators pay off, the locker room talks ---- */
function progWeek(){const H=S.hc,c=H.co||{},w=fac('wr'),m=fac('med'),OFF=['QB','RB','WR','TE','OL'];
 S.ros.forEach(p=>{if(p.hp==null)p.hp=60;const off=OFF.includes(p.p),co=off?c.oc:c.dc;p.o=cl(p.o+(.012*(w-1)+(co?.01*(co.lv-2):0)+(off&&p.p==='QB'&&c.oc&&c.oc.sty==='pro'?.03:0))*p.dv*Math.random(),38,99);
  if(p.inj>0&&Math.random()<.12*(m-1))p.inj=Math.max(0,p.inj-1);
  const L=line(S.ros,p.p),st=L.includes(p),floor=L.length?Math.min(...L.map(q=>q.o)):0;p.hp=cl(p.hp+(st?3:p.pr?-6:p.o>=floor-4?-3:(55-p.hp)*.1),5,95);if(st&&p.pr)delete p.pr});S.talks=0}
const _teamWeek=teamWeek;
teamWeek=function(){_teamWeek();if(S.hc&&S.hc.co)progWeek();reRate()};

/* ---- the hot seat: a midseason review from the people who hired you ---- */
const _coachAdvance=coachAdvance;
coachAdvance=function(lg){const H=S.hc;if(lg&&lg.g4){const[c,f]=lg.g4;if(c)H.rep=cl(H.rep+c*.5,1,100);if(f>=2){H.sec=cl(H.sec-f*1.5,1,100);S.news.push('Talk radio is all over your fourth-down calls.')}else if(c>=2)S.news.push('Your fourth-down calls are the talk of the week. The good kind.')}
 const r=_coachAdvance(lg);const s=S.sea;if(!s.post&&s.wk===Math.floor(s.weeks.length/2)&&S.mid!==S.season){S.mid=S.season;const w=s.rec[S.team][0],left=s.weeks.length-s.wk;
  if(H.sec<adOf().mid&&w<(S.goal?S.goal.w:0)*s.wk/s.weeks.length+.5){const need=Math.max(1,Math.ceil(left*(S.stage==='pro'?.7:S.stage==='col'?.65:.6)));S.ult={s:S.season,w0:w,need,left};S.news.push(boss()+': win '+need+' of your last '+left+', or we make a change.');S.pop={t:'Midseason review',b:`<p>${esc(boss())} called you in. ${esc(team(S.team).name)} are ${recS(S.team)}.</p><p style="margin-top:10px"><b>Win ${need} of your last ${left}, or you’re done.</b></p>`}}
  else if(H.sec>=70){H.sec=cl(H.sec+5,1,100);S.news.push(boss()+' gives you a public vote of confidence.')}
  else S.news.push(boss()+' says you’re right where you need to be. For now.')}
 return r};
const ultNow=()=>{const u=S.ult;if(!u||u.s!==S.season)return null;const w=S.sea.rec[S.team][0]-u.w0;return{...u,w}};

/* ---- end of the year: money comes in, coordinators move on, unhappy players leave ---- */
const _gradeYear=gradeYear;
gradeYear=function(){const H=S.hc,u=ultNow();let failed=0;if(u&&u.w<u.need){failed=1;H.sec=-40;H.ten=Math.max(H.ten,2)}
 _gradeYear();const o=S.os;if(u){if(!failed)H.sec=cl(H.sec+10,0,100);delete S.ult}o.ult=u?(failed?'missed':'made'):null;
 const P=prog(),r=S.sea.rec[S.team],wp=r[0]/Math.max(1,r[0]+r[1]),c=H.co||{},sal=(c.oc?coSal(c.oc):0)+(c.dc?coSal(c.dc):0);
 P.rev=Math.round(REV[S.stage]*(.6+wp*.5+(P.fac.stad-1)*.08+H.rep/250)*(o.champ?1.25:1));P.sal=sal;P.bank=Math.round(P.bank+P.rev-sal);
 o.built=Object.keys(P.bld);o.built.forEach(k=>P.fac[k]=Math.min(5,P.fac[k]+1));P.bld={};if(P.bank<0){H.sec=cl(H.sec-6,0,100);o.debt=1}
 o.cogo=[];for(const k of['oc','dc']){const q=c[k];if(!q)continue;q.age++;q.lv=cl(q.lv+(o.d>=0?R0(.1,.35):R0(-.25,.05)),1,5);
  const hot=q.lv>=3.4&&(o.d>=1||o.champ||Math.random()<.1);if(q.age>=66){o.cogo.push({...q,w:'Retiring'});c[k]=null}else if(hot&&Math.random()<.2+(q.lv-3.4)*.18){const st=S.stage,to=pickOf((st==='hs'?HS_IDS:st==='col'?COL_IDS:[...COL_IDS,...PRO_IDS]).filter(i=>i!==S.team));o.cogo.push({...q,w:'Hired as head coach at '+TEAMS[to].name});c[k]=null}}
 o.lr=[];if(!o.fired){const st=S.stage;S.ros=S.ros.filter(p=>{if(p.hp>=30)return true;const go=Math.random()<(st==='col'?.65:st==='pro'?.5:.4);if(go)o.lr.push({...p,w:st==='col'?'Entered the transfer portal':st==='pro'?'Asked for a trade and got one':'Quit the team'});return!go})}
 if(o.fired)delete S.ult;return o};

/* the staff step of the offseason, right after you know where you’re working */
for(const k in OSTEP)OSTEP[k].splice(OSTEP[k].indexOf('jobs')+1,0,'staff');
const _osRun=osRun;
osRun=function(){if(S.os&&S.os.s==='staff')return osStaff();return _osRun()};
function coCands(k){const H=S.hc,b=cl(1.6+(H.rep-25)/28+(fac('stad')-3)*.15,1.2,4.3);return[...Array(4)].map((_,i)=>newCo(k,i===3?1.5:b+gs()*.7)).sort((a,b)=>b.lv-a.lv)}
function coCard(q,btn){return`<div class="pr co">${jers(team(S.team),'',78,q)}<span class="pn_"><b>${esc(q.n)}</b><small>${coRole(q.k)}, ${q.age}. ${esc(coName(q))}: ${esc(coWhat(q))}.</small></span><span class="end">${stars5(q.lv)}<small>${money(coSal(q))} a year</small>${btn||''}</span></div>`}
function osStaff(){const o=S.os,H=S.hc,P=prog(),c=H.co;o.cand=o.cand||{};for(const k of['oc','dc'])if(!c[k]&&!o.cand[k])o.cand[k]=coCands(k);save();
 const sal=(c.oc?coSal(c.oc):0)+(c.dc?coSal(c.dc):0),slot=k=>{const q=c[k];if(q)return coCard(q,`<button class="alt sm" data-fire="${k}">Replace</button>`);return`<p class="mut">Nobody calls your ${k==='oc'?'offense':'defense'} yet. Pick one:</p>`+o.cand[k].map((x,i)=>coCard(x,`<button class="go sm" data-hire="${k}${i}">Hire</button>`)).join('')};
 osPage('Your staff and your building',`${esc(team(S.team).name)} have ${money(P.bank)} in the bank after ${money(P.rev||0)} came in this year.${o.debt?' You spent more than you had, and '+esc(boss().toLowerCase())+' noticed.':''}`,
  `${o.cogo.length?`<section class="sec"><h2>Leaving your staff</h2><div class="list">${o.cogo.map(q=>`<div><span>${esc(q.n)}, ${coRole(q.k).toLowerCase()}</span><span class="end mut">${esc(q.w)}</span></div>`).join('')}</div></section>`:''}
  ${o.lr.length?`<section class="sec"><h2>Gone from the locker room</h2><p class="mut">They didn’t play enough, or you broke a promise.</p><div class="list">${o.lr.map(p=>`<div><span>${esc(p.n)}, ${PGN[p.p][1].toLowerCase()}, rated ${Math.round(p.o)}</span><span class="end mut">${esc(p.w)}</span></div>`).join('')}</div></section>`:''}
  ${o.built.length?`<section class="sec"><h2>Ribbon cutting</h2><p>${o.built.map(k=>FACS.find(f=>f[0]===k)[1]).join(' and ')} ${o.built.length>1?'are':'is'} open for business.</p></section>`:''}
  <section class="sec"><h2>Coordinators</h2><p class="mut">They cost ${money(sal)} a year. Good ones get hired away to run their own programs.</p><div class="prs one">${slot('oc')}${slot('dc')}</div></section>${facHTML()}`,
  `<button class="go" id="nx" ${c.oc&&c.dc?'':'disabled'}>${c.oc&&c.dc?'Done here':'Hire both coordinators first'}</button>`);
 $('#view').onclick=e=>{const h=e.target.closest('[data-hire]'),f=e.target.closest('[data-fire]'),u=e.target.closest('[data-up]');
  if(h){const k=h.dataset.hire.slice(0,2),q=o.cand[k][+h.dataset.hire[2]];c[k]=q;delete o.cand[k];Snd.play('good');toast(q.n+' will run your '+(k==='oc'?'offense':'defense')+'.');save();osStaff()}
  else if(f){const k=f.dataset.fire;o.cogo.push({...c[k],w:'Let go'});c[k]=null;H.mor=cl(H.mor-3,15,96);save();osStaff()}
  else if(u)facBuy(u.dataset.up,osStaff)};
 if(c.oc&&c.dc)$('#nx').onclick=osNext}

/* the building, for the staff step and the Program tab */
function facHTML(){const P=prog();return`<section class="sec"><div class="hd"><h2>Facilities</h2><span class="mut">${money(P.bank)} to spend</span></div><p class="mut">Building takes the rest of the year. Upgrades open next season.</p><div class="list fac">${FACS.map(([k,n,d])=>{const lv=P.fac[k],b=P.bld[k],cost=facCost(lv);return`<div><span><b>${n}</b><br><small class="mut">${d}</small></span><span class="end">${stars5(lv)}${b?'<small class="own">Under construction</small>':lv>=5?'<small class="mut">Best there is</small>':`<button class="alt sm" data-up="${k}" ${P.bank>=cost?'':'disabled'}>Build, ${money(cost)}</button>`}</span></div>`}).join('')}</div></section>`}
function facBuy(k,then){const P=prog(),cost=facCost(P.fac[k]);if(P.bank<cost||P.bld[k])return;P.bank-=cost;P.bld[k]=1;Snd.play('good');toast(FACS.find(f=>f[0]===k)[1]+': construction starts. Ready next season.');save();then()}

/* ---- the Program tab ---- */
function vProg(){const H=S.hc,P=prog(),c=H.co,sal=(c.oc?coSal(c.oc):0)+(c.dc?coSal(c.dc):0),u=ultNow();
 return`<header class="ph"><h1>The program</h1><p>${money(P.bank)} in the bank. Coordinators cost ${money(sal)} a year. ${P.rev?"Last year "+money(P.rev)+" came in.":"That’s your starting budget. Winning and a bigger stadium bring in more."}</p></header>
 ${u?`<section class="sec warn"><h2>Win ${u.need} of your last ${u.left}</h2><p>${u.w>=u.need?'Done. You saved your job.':'You have '+u.w+'. '+esc(boss())+' is counting.'}</p></section>`:''}
 <div class="cols"><section class="sec"><h2>Coordinators</h2><div class="prs one">${['oc','dc'].map(k=>c[k]?coCard(c[k]):`<p class="mut">Nobody at ${coRole(k).toLowerCase()}. You’ll hire one this offseason.</p>`).join('')}</div><p class="mut">Better coordinators raise your team in every game, and their style pays off on the calls that fit it. You can change staff in the offseason.</p></section>${facHTML()}</div>`}
function bindProg(){$('#view').onclick=e=>{const u=e.target.closest('[data-up]');if(u)facBuy(u.dataset.up,coachHub)}}

/* ---- recruiting battles: who else is after your top targets, and promises that come due ---- */
const _osBoard=osBoard;
osBoard=function(){const o=S.os;_osBoard();if(!o.bt&&o.bd){o.bt=1;const R=rat(S.team),sd=(fac('stad')-3)*.035+(S.hc.rep-40)*.002,rv=COL_IDS.filter(i=>i!==S.team&&rat(i)>=R-4);
  o.bd.forEach((p,i)=>{p.c=cl(p.c+sd,.03,.85);if(i<5&&rv.length){const vs=shuf(rv).slice(0,p.g>=80?3:2);p.c=cl(p.c-.045*vs.length,.03,.85);p.vs=vs;p.h+='. Also after him: '+vs.map(x=>TEAMS[x].name).join(', ')}});save();_osBoard()}
 const top=o.bd.filter(p=>p.vs);if(!top.length)return;
 document.querySelector('#view .pad').insertAdjacentHTML('beforeend',`<section class="sec"><h2>Promise playing time</h2><p class="mut">It wins battles. But if he doesn’t start next year, he’ll want out.</p><div class="list">${top.map(p=>`<div><span>${esc(p.n)}, ${PGN[p.p][1].toLowerCase()}</span><span class="end"><button class="${p.pr?'go':'alt'} sm" data-pm="${p.i}">${p.pr?'Promised':'Promise him snaps'}</button></span></div>`).join('')}</div></section>`);
 document.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{const p=o.bd.find(x=>x.i===+b.dataset.pm);p.pr=p.pr?0:1;p.c=cl(p.c+(p.pr?.18:-.18),.03,.95);Snd.play('tap');save();osBoard()})};

/* ---- the locker room, on the Roster tab ---- */
const _vRoster=vRoster;
vRoster=function(){const sad=S.ros.filter(p=>p.hp!=null&&p.hp<40).sort((a,b)=>a.hp-b.hp),left=2-(S.talks||0);
 return(sad.length?`<section class="sec"><div class="hd"><h2>Locker room</h2><span class="mut">${left} talk${left===1?'':'s'} left this week</span></div><p class="mut">They want more snaps. Leave them unhappy and they’ll be gone after the season.</p><div class="list">${sad.map(p=>`<div><span>${esc(p.n)}, ${PGN[p.p][1].toLowerCase()}${p.pr?', you promised him snaps':''}</span><span class="end"><b class="${p.hp<30?'no':''}">${p.hp<30?'Wants out':'Unhappy'}</b><button class="alt sm" data-talk="${p.i}" ${left>0?'':'disabled'}>Talk to him</button></span></div>`).join('')}</div></section>`:'')+_vRoster()};
function talkTo(id){const p=S.ros.find(x=>x.i===id);if(!p||(S.talks||0)>=2)return;S.talks=(S.talks||0)+1;p.hp=cl(p.hp+R0(8,18),5,95);Snd.play('tap');toast(p.n+(p.hp>=40?' feels better about it.':' listened. He’s not convinced.'));save();coachHub()}

/* ---- the week page: your old rival, the review hanging over you ---- */
const _vGames=vGames;
vGames=function(t,mine){const op=mine&&(mine[0]===S.team?mine[1]:mine[0]),H=S.hc,nm=op&&S.foeN&&S.foeN[op],u=ultNow();let pre='';
 if(nm&&H.ply&&H.ply.nem)pre+=`<section class="sec warn"><h2>${esc(nm)} is on the other sideline</h2><p>Your old rival runs ${esc(team(op).name)} now. You went ${H.ply.nem.w}-${H.ply.nem.l} against him as players.</p></section>`;
 if(u&&!S.sea.post)pre+=`<section class="sec warn"><h2>${u.w>=u.need?'You did what they asked':'Win '+(u.need-u.w)+' more'}</h2><p>${esc(boss())} wants ${u.need} wins in your last ${u.left}. You have ${u.w}.</p></section>`;
 return pre+_vGames(t,mine)};

/* ---- in the game: your coordinators at halftime ---- */
const coHB=k=>B&&B.hc&&B.hc.co&&B.hc.co[k]?(B.hc.co[k].lv-3)*3:0;
function coPick(){const c=B&&B.hc&&B.me===S.team&&B.hc.co;if(!c)return-1;if(B.them>B.us+3&&c.dc)return 2;return c.oc&&c.oc.sty==='grd'?0:c.oc?1:-1}
function coHalf(){const k=coPick();if(k<0)return'';const c=B.hc.co,q=k===2?c.dc:c.oc;return' '+lname(q)+(k===2?' wants to tighten up the defense.':k===0?' wants to pound the rock.':' wants to open it up.')}

/* ---- the coordinator market: hire free agents, fire your own, poach from other programs ---- */
const CO_BASE={hs:[60,10],col:[62,9],pro:[72,6]};
function coAt(id,k){S.coX=S.coX||{};const key=id+':'+k;if(!S.coX[key]){const[b,s]=CO_BASE[TEAMS[id].stage]||[62,9],q=newCo(k,1.3+(rat(id)-b)/s+gs()*.45);q.team=id;S.coX[key]=q}return S.coX[key]}
function coFA(){if(!S.coFA||S.coFA.s!==S.season)S.coFA={s:S.season,oc:coCands('oc'),dc:coCands('dc')};return S.coFA}
const poachChance=q=>cl(.5+(S.hc.rep-50)*.008+(rat(S.team)-rat(q.team))*.025+(fac('stad')-3)*.05-(q.lv-3)*.07,.08,.9);
const poachFee=q=>Math.round(coSal(q)*.6/100)*100,buyout=q=>Math.round(coSal(q)*.5/100)*100;
function poachTargets(k){const st=S.stage;return idsOf(st).filter(i=>i!==S.team).map(i=>coAt(i,k)).sort((a,b)=>b.lv-a.lv).slice(0,6)}
function mkCard(q,btn,tid,note){return`<div class="pr co">${jers(team(tid||S.team),'',64,q)}<span class="pn_"><b>${esc(q.n)}</b><small>${coRole(q.k)}, ${q.age}${tid&&tid!==S.team?', '+esc(TEAMS[tid].name):''}. ${esc(coName(q))}: ${esc(coWhat(q))}.${note?' '+note:''}</small></span><span class="end">${stars5(q.lv)}<small>${money(coSal(q))} a year</small>${btn||''}</span></div>`}
async function letGo(k,why){const c=S.hc.co,q=c[k];if(!q)return;const P=prog(),f=buyout(q);P.bank-=f;S.hc.mor=cl(S.hc.mor-3,15,96);c[k]=null;feed('Coaching Carousel',team(S.team).name+(why||' part ways with ')+coRole(k).toLowerCase()+' '+q.n+'.');reRate()}
async function fireCo(k){const q=S.hc.co[k];if(!q)return;if(await ask('Fire '+q.n+'?',`<p>You owe him ${money(buyout(q))} to go away, and the locker room won’t love it. Your ${k==='oc'?'offense':'defense'} plays worse until you hire someone.</p>`,['Fire him','Keep him'])!==0)return;await letGo(k);Snd.play('bad');toast(q.n+' is out.');save();coachHub()}
async function hireFA(k,i){const L=coFA()[k],q=L[i],c=S.hc.co;if(!q)return;if(c[k]&&await ask('Replace '+c[k].n+'?',`<p>${esc(q.n)} takes over your ${k==='oc'?'offense':'defense'}. Letting ${esc(c[k].n)} go costs ${money(buyout(c[k]))}.</p>`,['Make the change','Never mind'])!==0)return;if(c[k])await letGo(k);L.splice(i,1);c[k]=q;reRate();Snd.play('good');toast(q.n+' will run your '+(k==='oc'?'offense':'defense')+'.');save();coachHub()}
async function poach(id,k){const q=coAt(id,k),c=S.hc.co,P=prog(),ch=poachChance(q),fee=poachFee(q);S.coTry=S.coTry||{};if(S.coTry[id+':'+k]===S.season)return;
 if(await ask('Go after '+q.n+'?',`<p>He runs the ${k==='oc'?'offense':'defense'} at ${esc(TEAMS[id].name)}. It will take a raise and ${money(fee)} to buy him out of his deal.</p><p style="margin-top:10px"><b>About ${Math.round(ch*100)}% he says yes.</b> If he turns you down, he won’t take your call again this season.</p>${c[k]?`<p class="mut" style="margin-top:10px">If he comes, ${esc(c[k].n)} is out, and that costs ${money(buyout(c[k]))}.</p>`:''}`,['Make the call','Leave it'])!==0)return;
 if(Math.random()<ch){P.bank-=fee;if(c[k])await letGo(k,' move on from ');const nq={...q,pm:1.25};delete nq.team;c[k]=nq;const[b,s]=CO_BASE[TEAMS[id].stage]||[62,9];S.coX[id+':'+k]=Object.assign(newCo(k,q.lv-.9),{team:id});S.hc.rep=cl(S.hc.rep+1.5,1,100);feed('Coaching Carousel',q.n+' leaves '+TEAMS[id].name+' to run the '+(k==='oc'?'offense':'defense')+' for '+team(S.team).name+'.');reRate();Snd.play('td');await ask('He’s coming',`<p>${esc(q.n)} is your new ${coRole(k).toLowerCase()}. ${esc(TEAMS[id].name)} are not happy about it.</p>`,['Welcome aboard'])}
 else{S.coTry[id+':'+k]=S.season;Snd.play('bad');await ask('He’s staying',`<p>${esc(q.n)} thanked you for the call. He’s staying at ${esc(TEAMS[id].name)}.</p>`,['Okay'])}
 save();coachHub()}

vProg=function(){const H=S.hc,P=prog(),c=H.co,sal=(c.oc?coSal(c.oc):0)+(c.dc?coSal(c.dc):0),u=ultNow(),fa=coFA(),T=S.coTry||{},bg=BGS.find(x=>x[0]===H.bg);
 const slot=k=>c[k]?mkCard(c[k],`<button class="alt sm" data-fire="${k}">Fire</button>`):`<div class="pr co empty"><span class="pn_"><b>Nobody at ${coRole(k).toLowerCase()}</b><small>Your ${k==='oc'?'offense':'defense'} is playing worse until you hire someone below.</small></span></div>`;
 const poachRow=k=>poachTargets(k).map(q=>{const key=q.team+':'+k,no=T[key]===S.season;return mkCard(q,no?'<small class="mut">Said no this year</small>':`<button class="go sm" data-poach="${key}">Poach, ${Math.round(poachChance(q)*100)}%</button>`,q.team)}).join('');
 return`<header class="ph"><h1>The program</h1><p>${money(P.bank)} in the bank. Coordinators cost ${money(sal)} a year. ${P.rev?'Last year '+money(P.rev)+' came in.':'That’s your starting budget. Winning and a bigger stadium bring in more.'}</p></header>
 ${u?`<section class="sec warn"><h2>Win ${u.need} of your last ${u.left}</h2><p>${u.w>=u.need?'Done. You saved your job.':'You have '+u.w+'. '+esc(boss())+' is counting.'}</p></section>`:''}
 <section class="sec hcard"><div class="pr co" style="border:0">${jers(team(S.team),'',96,{me:1})}<span class="pn_"><b style="font-size:22px">${esc(H.name)}</b><small>Head coach, ${S.cr[0]}-${S.cr[1]} career${bg?'. '+esc(bg[1]):''}. ${esc(repWord(H.rep))} reputation.</small></span><span class="end"><button class="alt sm" id="hcBio">Your profile</button><button class="alt sm" id="hcEd">Edit your coach</button></span></div></section>
 <div class="cols"><section class="sec"><h2>Your coordinators</h2><div class="prs one">${slot('oc')}${slot('dc')}</div><p class="mut">Better coordinators raise your team in every game, and their style pays off on the calls that fit it. Firing one costs half a year’s pay.</p></section>${facHTML()}</div>
 <section class="sec"><div class="hd"><h2>Coordinators looking for work</h2><span class="mut">Hire now, start this week</span></div><div class="prs one">${['oc','dc'].flatMap(k=>fa[k].map((q,i)=>mkCard(q,`<button class="alt sm" data-fa="${k}${i}">Hire</button>`))).join('')||'<p class="mut">Everyone good got snapped up. More will be out there next season.</p>'}</div></section>
 <section class="sec"><div class="hd"><h2>Poach from other programs</h2><span class="mut">The best coordinators at other ${S.stage==='pro'?'teams':'schools'}</span></div><p class="mut">Costs a buyout and a 25% raise. A bigger reputation, a better team and a better stadium make them likelier to say yes.</p><div class="cols"><div class="prs one">${poachRow('oc')}</div><div class="prs one">${poachRow('dc')}</div></div></section>`};
bindProg=function(){$('#view').onclick=e=>{const u=e.target.closest('[data-up]'),f=e.target.closest('[data-fire]'),h=e.target.closest('[data-fa]'),p=e.target.closest('[data-poach]');
 if(u)facBuy(u.dataset.up,coachHub);else if(f)fireCo(f.dataset.fire);else if(h)hireFA(h.dataset.fa.slice(0,2),+h.dataset.fa.slice(2));else if(p){const[id,k]=p.dataset.poach.split(':');poach(id,k)}
 else if(e.target.closest('#hcBio'))showMe();else if(e.target.closest('#hcEd'))editMe()}};
