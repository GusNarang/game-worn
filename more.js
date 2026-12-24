/* More: the record book, retired jerseys, captains, a life off the field, injury choices, signature moves,
   coordinators who call plays, press conferences, rival coaches, ticket prices, pro trades, player discipline,
   highlights, a Hall of Fame night, the family tree, and achievements. Wraps functions like legacy.js does. */
const mP=()=>!!S&&S.mode!=='coach';
const mH=(s,k)=>hsh2(s+'|'+k);
function addPaper(h,d,b){if(!S||!S.sea)return;const p={id:++npId,s:S.season,wk:S.sea.post?'Postseason':'Week '+(S.sea.wk||1),st:S.stage,t:S.team,h,d,b,cap:(isCo()?S.hc.name:S.name)+'.',won:1};(S.papers=S.papers||[]).unshift(p);S.papers.length=Math.min(40,S.papers.length);if(isCo())S.fpq=(S.fpq||[]).concat(p.id).slice(-2);else popQ({fp:p.id})}

/* ---- choices that wait for the next hub draw. Player: S.pops {fn,a}. Coach: S.cq {fn,a} ---- */
const MFN={};
const LshowPop3=showPop;
showPop=async function(){const p=S&&S.pops&&S.pops[0];if(!popBusy&&p&&p.fn&&MFN[p.fn]&&onHub()){S.pops.shift();save();popBusy=1;try{await MFN[p.fn](p.a)}catch(e){console.error(e)}popBusy=0;save();hub();return}return LshowPop3()};
const cqAdd=(fn,a)=>{S.cq=(S.cq||[]).concat({fn,a}).slice(-3)};

/* ================= the record book (player) ================= */
const RECB={QB:{yds:4800,td:52,ry:1100,rtd:16},RB:{ry:2300,rtd:30,att:380,rec:70},WR:{rec:120,yds:1850,td:22},TE:{rec:100,yds:1300,td:16},DL:{tkl:95,sk:21,ff:9},LB:{tkl:170,sk:15,int:8,ff:8},CB:{int:12,pbu:26,tkl:90,dtd:4},S:{int:12,pbu:22,tkl:110,dtd:4},K:{fgm:38,long:62,xp:80}};
const RSF={hs:.9,col:1,pro:1.05};
const RFN=['Bo','Rich','Gary','Earl','Marcus','Dan','Ray','Glenn','Curtis','Mike','Vern','Hal','Tony','Jim','Walt','Reggie','Andre','Lou','Chuck','Ty'],RLN=['Kowalski','Brennan','Hayes','Dombrowski','Malone','Simmons','Kelleher','Novak','Fontaine','Rhodes','Pryor','Whitfield','Carmody','Lisowski','Harmon','Greer','Sutter','Mancini','Okafor','Dawkins'];
const recHolder=(k,s)=>({n:RFN[mH(k,s+'f')%RFN.length]+' '+RLN[mH(k,s+'l')%RLN.length],y:1968+mH(k,s+'y')%55});
/* league record and this school's record for one stat */
function recOf(k){const st=S.stage,b=(RECB[S.pos]||{})[k];if(!b)return null;const L=Math.round(b*RSF[st]),T=Math.round(L*(.5+(mH(S.team,k)%25)/100));return{L,T,lh:recHolder(k,st+'L'),th:recHolder(k,S.team)}}
const recKeys=()=>Object.keys(RECB[S.pos]||{});
function recCheck(){if(!mP()||!S.sea||S.retired)return;const st=S.sea.stats||{},B=S.rbk=S.rbk||{};
 for(const k of recKeys()){const r=recOf(k),v=st[k]||0,nm=(FIELDS[S.pos].find(f=>f[0]===k)||[0,k])[1].toLowerCase().replace(/\btds?\b/g,m=>m.toUpperCase().replace('S','s')).replace(/^rush /,'rushing ').replace(/^pass /,'passing ').replace(/^rec /,'receiving '),id=S.season+'|'+S.team+'|'+k,pn=POS[S.pos].n.toLowerCase(),an=/^[aeiou]/.test(pn)?'an':'a';if(!r)continue;
  if(v>r.T&&!B[id+'T']){B[id+'T']=1;S.hof+=.6;feed('Record Watch',S.name+' breaks the '+team(S.team).name+' record for '+nm+' in a season by '+an+' '+pn+'.');addPaper(lastN(S.name)+' breaks the '+(S.stage==='pro'?'franchise':'school')+' record',`${statV(st,k)} ${nm}, the most ever by ${an} ${pn} in ${team(S.team).name} history`,`The old mark belonged to ${r.th.n}, set in ${r.th.y}. It stood for ${S.season-r.th.y} years. He broke it in game ${S.sea.games.length} of the season.`)}
  else if(v>=r.T*.85&&v<=r.T&&!B[id+'w']){B[id+'w']=1;toast(`${Math.ceil(r.T-v)} ${nm} from the ${S.stage==='pro'?'franchise':'school'} record`)}
  if(v>r.L&&!B[id+'L']){B[id+'L']=1;S.hof+=3;trophy(LV[S.stage]+' record: '+nm);feed('Record Watch',S.name+' sets the '+(S.stage==='hs'?'state':S.stage==='col'?'national':'league')+' record for '+nm+' in a season.');addPaper('History',`${S.name} sets the ${S.stage==='hs'?'state':S.stage==='col'?'national':'all-time'} record for ${nm}`,`${r.lh.n} held it since ${r.lh.y}. Nobody else has ever done this.`)}}}
function recHTML(){if(!S.sea||!RECB[S.pos])return'';const st=S.sea.stats||{};return`<section class="sec"><h2>Record book</h2><p class="mut">Season records at ${esc(team(S.team).name)} and across ${S.stage==='hs'?'the state':S.stage==='col'?'college football':'the league'}.</p><div class="scroll"><table><tr><th>Stat</th><th>You</th><th>School record</th><th>${S.stage==='pro'?'League':S.stage==='col'?'National':'State'} record</th></tr>${recKeys().map(k=>{const r=recOf(k),v=st[k]||0,nm=(FIELDS[S.pos].find(f=>f[0]===k)||[0,k])[1];return`<tr><td>${esc(nm)}</td><td class="num ${v>r.T?'own':''}">${statV(st,k)}</td><td><b class="num">${r.T.toLocaleString('en-US')}</b> <span class="mut">${v>r.T?'You':esc(r.th.n)+', '+r.th.y}</span></td><td><b class="num">${r.L.toLocaleString('en-US')}</b> <span class="mut">${v>r.L?'You':esc(r.lh.n)+', '+r.lh.y}</span></td></tr>`}).join('')}</table></div></section>`}

/* ================= retired jerseys ================= */
const RNK='gw-retired-numbers';
const rnAll=()=>{try{return JSON.parse(localStorage.getItem(RNK))||[]}catch(e){return[]}};
async function jerseyNight(){if(!mP())return;const tm=S.team,mine=S.tro.filter(x=>x[2]===tm),champ=mine.some(x=>/champion$/i.test(x[0])),big=mine.filter(x=>!/^The |Trophy|Cup|Bell|Axe|Bucket/.test(x[0])).length;if(!(champ&&mine.length>=2||big>=3||S.stage==='pro'&&S.hof>=45))return;
 if((S.rnum||[]).some(x=>x.t===tm))return;const e={t:tm,n:S.num,s:S.season,nm:S.name};(S.rnum=S.rnum||[]).push(e);try{const l=rnAll();l.push(e);localStorage.setItem(RNK,JSON.stringify(l.slice(-80)))}catch(x){}
 trophy('Number '+S.num+' retired');feed('Ceremony',team(tm).name+' retire number '+S.num+' for '+S.name+'.');save();
 await ask('Number '+S.num+' goes up',`<div class="row" style="flex-wrap:nowrap;gap:18px">${jers(team(tm),S.num,110,{me:1})}<p style="flex:1">${esc(team(tm).name)} hang your jersey in the rafters. Nobody wears number ${S.num} there again.${mine.length?' '+mine.length+' trophies came home with you.':''}</p></div>`,['Wave to the crowd'])}
const Lsign=OFF.sign;OFF.sign=async function(){await jerseyNight();return Lsign()};
const Ldraft=OFF.draft;OFF.draft=async function(){await jerseyNight();return Ldraft()};

/* ================= captains ================= */
const LnewSeason2=newSeason;
newSeason=function(){LnewSeason2();try{if(mP()&&!S.retired&&(S.year>=2||S.stage==='pro')&&S.cpt!==S.season){S.cpt=S.season;const sc=S.chem*.45+S.coach*.3+(ovr()-REF[S.stage])*1.6+(S.year>=3?8:0)+gs()*7;const yes=sc>52;if(yes)S.capt=S.season;popQ({fn:'capt',a:yes})}}catch(e){console.error(e)}};
MFN.capt=async yes=>{if(yes){S.chem=cl(S.chem+5,0,99);S.mor=cl(S.mor+4,10,99);feed('Team Notes',S.name+' is voted a team captain at '+team(S.team).name+'.')}await ask(yes?'You’re a captain':'Captains are in',yes?'<p>Your teammates voted. You’ll wear the C this year and walk out for the coin toss.</p><p class="mut">Chemistry and morale go up, and the locker room listens to you.</p>':'<p>The team voted for captains. Your name wasn’t called this year.</p><p class="mut">Chemistry, coach trust and time on the team decide it.</p>',[yes?'Wear it':'Next year'])};
const capt=()=>S&&S.capt===S.season;

/* ================= a life off the field ================= */
const LOVE=['Jordan','Taylor','Morgan','Riley','Casey','Avery','Jamie','Alex','Quinn','Rowan','Skyler','Dakota','Emerson','Reese','Parker','Sage'],KIDN=['Jaylen','Mason','Cam','Micah','Eli','Isaiah','Nico','Dante','Brooks','Tre','Kai','Zion','Luca','Malik','Owen','Jalen','Aria','Maya','Zoe','Nia'];
const Llw=lifeWeek;
lifeWeek=function(){Llw();if(!mP()||S.retired||!S.sea||S.sea.post)return;const L=S.life=S.life||{kids:[]};if(capt())S.chem=cl(S.chem+.6,0,99);
 if((S.pops||[]).some(p=>p.fn==='meet'||p.fn==='propose'||p.fn==='kid'||p.fn==='date'))return;
 if(!L.p&&S.age>=19&&S.stage!=='hs'&&Math.random()<.04)popQ({fn:'meet'});
 else if(L.p&&!L.m&&S.season>L.p.s&&S.age>=22&&Math.random()<.05)popQ({fn:'propose'});
 else if(L.m&&L.kids.length<3&&S.age>=24&&!L.kids.some(k=>k.s===S.season)&&Math.random()<.05)popQ({fn:'kid'});
 else if(L.p&&Math.random()<.02)popQ({fn:'date'})};
MFN.meet=async()=>{const n=pickOf(LOVE),w=pickOf(['a friend’s birthday party','a charity event','the campus library','a coffee shop near the facility','your cousin’s wedding']);if(await ask('Somebody new',`<p>At ${w} you meet ${n}. You talk for two hours and don’t once bring up football.</p>`,['Ask for their number','Football comes first']))return;S.life.p={n,s:S.season};S.mor=cl(S.mor+5,10,99);toast('You and '+n+' are dating')};
MFN.propose=async()=>{const n=S.life.p.n;if(await ask('The ring',`<p>You and ${n} have been together since ${S.life.p.s}. The ring has been in your sock drawer for a month.</p>`,['Propose','Not yet']))return;S.life.m=S.season;S.mor=cl(S.mor+8,10,99);feed('Off the Field',S.name+' and '+n+' are getting married.');await ask('They said yes','<p>The wedding is in the offseason. Half the team is invited, and all of them are going to dance.</p>',['Best day ever'])};
MFN.kid=async()=>{const o=shuf(KIDN).slice(0,3),i=await ask('A new teammate',`<p>${esc(S.life.p.n)} is pregnant. You’re going to be a parent. What’s the name?</p>`,o);S.life.kids.push({n:o[i],s:S.season});S.mor=cl(S.mor+8,10,99);feed('Off the Field',S.name+' welcomes a baby, '+o[i]+'.');toast('Welcome, '+o[i])};
MFN.date=async()=>{const n=S.life.p.n,i=await ask('Same night',`<p>${esc(n)}’s birthday dinner is the same night as an extra film session.</p>`,['Go to dinner','Go to film']);if(i===0){S.mor=cl(S.mor+5,10,99);S.coach=cl(S.coach-2,0,99)}else{S.at.iq=cl(S.at.iq+.6,30,99);if(!S.life.m&&Math.random()<.25){feed('Off the Field',S.name+' and '+n+' split up.');S.life.p=null;S.mor=cl(S.mor-8,10,99);await ask('It’s over',`<p>${esc(n)} says you’re always choosing football. Maybe that’s true.</p>`,['Okay'])}}};
function lifeHTML(){const L=S.life;if(!L||!L.p&&!L.kids.length)return'';return`<section class="sec"><h2>Off the field</h2><div class="list">${L.p?`<div><span>${L.m?'Married to':'Dating'}</span><b class="end">${esc(L.p.n)}${L.m?', since '+L.m:''}</b></div>`:''}${L.kids.map(k=>`<div><span>Your kid</span><b class="end">${esc(k.n)}, born ${k.s}</b></div>`).join('')}</div>${L.kids.length?'<p class="mut">When you retire, one of them can carry on the name.</p>':''}</section>`}

/* ================= injury choices and signature moves ================= */
const SIGS={QB:['Escape artist','Deep ball','Two-minute magic'],RB:['Spin move','Stiff arm','Breakaway speed'],WR:['Double move','Toe-tap catches','Yards after the catch'],TE:['Seam buster','Big body','Red zone target'],DL:['Swim move','Bull rush','Strip sack'],LB:['Downhill thumper','Blitz timing','Sideline to sideline'],CB:['Lockdown','Ball hawk','Pick six'],S:['Center field','Big hitter','Ball hawk'],K:['Ice in the veins','Big leg','Perfect hold']};
const SIGK={QB:['agi','skl','iq'],RB:['agi','str','spd'],WR:['agi','skl','spd'],TE:['spd','str','skl'],DL:['agi','str','skl'],LB:['str','iq','spd'],CB:['skl','iq','spd'],S:['iq','str','skl'],K:['iq','str','skl']};
const SIGL={hs:64,col:74,pro:84},SIGI={hs:0,col:1,pro:2};
function sigCheck(){if(!mP()||S.retired)return;const s=S.sig=S.sig||[],k=SIGI[S.stage];for(let j=0;j<=k;j++){if(s.includes(j))continue;if(ovr()>=SIGL[['hs','col','pro'][j]]||j<k&&ovr()>=SIGL[['hs','col','pro'][j]]-6){s.push(j);const a=SIGK[S.pos][j];S.at[a]=cl(S.at[a]+1.5,30,99);S.fame+=1.5;feed('Highlight Reel',S.name+' unlocks a signature move: '+SIGS[S.pos][j].toLowerCase()+'.');popQ({t:'Signature move: '+SIGS[S.pos][j],b:`<p>Coaches are drawing up plays around it. Defenses are game-planning for it.</p><p class="mut">+${POS[S.pos].sk&&a==='skl'?POS[S.pos].sk:{spd:'speed',str:'strength',agi:'agility',iq:'football IQ',skl:'skill'}[a]}, and it shows up in big games.</p>`,ok:'Nice'})}}}
function sigHTML(){const s=S.sig||[];return`<section class="sec"><h2>Signature moves</h2><div class="sigs">${SIGS[S.pos].map((n,j)=>`<div class="sg ${s.includes(j)?'on':''}"><b>${esc(n)}</b><small>${s.includes(j)?'Unlocked':'Reach '+SIGL[['hs','col','pro'][j]]+' overall in '+LV[['hs','col','pro'][j]].toLowerCase()}</small></div>`).join('')}</div></section>`}
const LfinishGame2=finishGame;
finishGame=function(){const inj0=S.inj,n0=(S.sea.grades||[]).length,r=LfinishGame2();if(!mP())return r;try{const played=(S.sea.grades||[]).length>n0,gr=played?S.sea.grades.at(-1):null;
 if(played&&S.fragile>0){S.fragile--;if(Math.random()<.18&&S.inj===0){S.inj=RI(3,5);S.at.spd=cl(S.at.spd-1,30,99);feed('Injury Report',S.name+' re-injures the same spot.');toast('You hurt it again')}}
 if(S.inj>=3&&S.inj>inj0)popQ({fn:'surg',a:S.inj});
 if(played&&gr>=80&&(S.sig||[]).length&&Math.random()<.35){const j=pickOf(S.sig);S.fame+=.5;feed('Highlight Reel',S.name+' breaks out the '+SIGS[S.pos][j].toLowerCase()+' again.')}
 if(played&&(gr>=88||gr<=45)&&Math.random()<.3)popQ({fn:'pressP',a:gr});
 recCheck();sigCheck()}catch(e){console.error(e)}return r};
MFN.surg=async w=>{const i=await ask('Surgery or rehab?',`<p>The doctors say it’s serious. You’re out ${w} weeks either way, and you have to choose how to fix it.</p>`,[{t:'Surgery',d:'Out '+(w+2)+' weeks. You come back at a hundred percent'},{t:'Rehab and play through it',d:'Back in about '+Math.max(1,Math.ceil(w/2))+' weeks. It might not hold'}]);if(i===0){S.inj=w+2;S.fragile=0;feed('Injury Report',S.name+' has surgery and is expected back in '+(w+2)+' weeks.')}else{S.inj=Math.max(1,Math.ceil(w/2));S.fragile=4;feed('Injury Report',S.name+' will rehab and try to play through it.')}};
MFN.pressP=async gr=>{const good=gr>=80,i=await ask('At the podium',`<p>A reporter: “${good?'Best game of your career?':'Rough day. What happened out there?'}”</p>`,good?['“It’s about the guys up front.”','“I told you all I was the best.”','“We’ve got work to do.”']:['“That’s on me.”','“We all played bad.”','“No comment.”']);
 const fx=good?[{chem:3},{fame:4,chem:-3},{coach:2}]:[{coach:2,chem:1},{chem:-4},{fame:-1}];apply(fx[i]);const ft=fxText(fx[i]);if(ft)toast(ft)};

/* ================= coordinators call plays (the assistant ladder) ================= */
const LasstHub=asstHub;
asstHub=function(){LasstHub();const A=S.asst,sec=document.querySelector('#aplay')?.closest('.sec');if(!sec||A.lv<1)return;const done=A.big&&A.big.s===S.season;
 sec.insertAdjacentHTML('beforebegin',`<section class="sec"><h2>Game day</h2>${done?`<p>You called the plays against ${esc(team(A.big.o).name)}: ${A.big.w?'won':'lost'} ${A.big.us} to ${A.big.them}. ${A.big.w?'The head coach noticed.':'People noticed that too.'}</p>`:`<p>The head coach is handing you the call sheet for the biggest game of the year, against ${esc(team(bigOpp()).name)}. Win it and the phone rings.</p><div class="row"><button class="go" id="abig">Call the plays</button><button class="alt" id="anob">Let him call it</button></div>`}</section>`);
 $('#abig')?.addEventListener('click',bigGame);$('#anob')?.addEventListener('click',()=>{A.big={s:S.season,skip:1,o:bigOpp(),w:0,us:0,them:0};save();asstHub()})};
const bigOpp=()=>{const A=S.asst,ids=(S.stage==='hs'?HS_IDS:S.stage==='col'?COL_IDS:PRO_IDS).filter(i=>i!==S.team),rv=RIV.filter(r=>r.includes(S.team)).map(r=>r[0]===S.team?r[1]:r[0]).find(i=>ids.includes(i));return rv||ids.slice().sort((a,b)=>Math.abs(rat(b)-rat(S.team)-4)<Math.abs(rat(a)-rat(S.team)-4)?1:-1)[mH(S.team,S.season)%3]};
async function bigGame(){const A=S.asst,o=bigOpp();if(A.rosT!==S.team){S.ros=makeRos(S.team,rat(S.team));A.rosT=S.team}const r=await coachGame({h:S.team,a:o,me:S.team,neu:false,name:'The big game',ros:S.ros,plan:staffPlan(foe(o)),hc:S.hc,fire:0});
 if(r){A.big={s:S.season,o,us:r[0],them:r[1],w:r[0]>r[1]};feed('Coaching Carousel',`${S.name} called the plays as ${team(S.team).name} ${r[0]>r[1]?'beat':'lost to'} ${team(o).name}, ${r[0]} to ${r[1]}.`)}save();asstHub()}
const LasstSeason=asstSeason;
asstSeason=async function(){const A=S.asst,b=A.big&&A.big.s===S.season&&!A.big.skip?A.big:null;await LasstSeason();if(!b||!A.res)return;const R=A.res,L=A.log[0];
 if(b.w){if(R.l>0){R.w++;R.l--}R.g=Math.min(99,R.g+7);A.rep+=2}else{if(R.w>0){R.w--;R.l++}R.g=Math.max(20,R.g-4);A.rep-=1}if(L){L.w=R.w;L.l=R.l}R.b=(b.w?'You won the game you called. ':'You lost the game you called. ')+R.b;
 if(b.w&&A.lv===1&&!A.off.some(o=>o.lv===2)&&Math.random()<.45)A.off=A.off.concat(aJobs(2,A.rep,1,S.team));save();asstHub()};

/* ================= coach mode: press, rivals, discipline, trades, tickets ================= */
const RPER=[['Trash talker','Says what he thinks, loudly'],['Grinder','Runs it forty times a game'],['Mad scientist','Trick plays and strange fronts'],['Old school','Has been here forever and won’t leave']];
function rcoGet(){if(!isCo()||S.asst)return null;const me=S.team,r=S.rco;if(r&&TEAMS[r.t]&&TEAMS[r.t].stage===S.stage&&r.me===me)return r;const rv=RIV.filter(x=>x.includes(me)).map(x=>x[0]===me?x[1]:x[0]).filter(i=>TEAMS[i]&&TEAMS[i].stage===S.stage),pool=rv.length?rv:confIds(me).filter(i=>i!==me);const t=pool[mH(me,'rc')%pool.length];return S.rco={t,me,n:foe(t).n,per:mH(t+foe(t).n,'per')%RPER.length,w:0,l:0,st:0}}
const MOCK=['“Some guys can coach. Some guys get hired.”','“I’d say it was close, but I don’t lie.”','“Tell him to call me when he figures it out.”','“We didn’t even open the playbook.”'];
const LcoachAdvance=coachAdvance;
coachAdvance=function(lg){const n0=S.clog.length,was=S.sea&&!S.sea.post;LcoachAdvance(lg);if(!isCo()||S.asst)return;try{const g=S.clog.length>n0?S.clog[0]:null,H=S.hc;
 if(g){const won=g.u>g.v,big=isRiv(S.team,g.o)||!was;if(window.PRESS_DONE===g.o)window.PRESS_DONE=null;else if(big||Math.random()<.35)cqAdd('press',{o:g.o,won,u:g.u,v:g.v});
  const rc=rcoGet();if(rc&&g.o===rc.t){if(won){rc.w++;rc.st=Math.max(1,rc.st+1)}else{rc.l++;rc.st=Math.min(-1,rc.st-1);H.mor=cl(H.mor-2,0,100);cqAdd('mock',{n:rc.n,t:rc.t})}
   if(rc.st>=3&&TEAMS[rc.t].stage!=='pro'||rc.st>=4){const old=rc.n;S.foeN=S.foeN||{};S.foeN[rc.t]=newName();S.rcoF=(S.rcoF||0)+1;H.hof+=1;addPaper(team(rc.t).nick+' fire '+lastN(old),`${old} is out at ${team(rc.t).name} after ${rc.st} straight losses to ${team(S.team).name}`,`He never figured out Coach ${lastN(H.name)}. His replacement, ${S.foeN[rc.t]}, says he’s “not worried about the rivalry.” We’ll see.`);S.rco=null;rcoGet()}}}
 if(S.discL){S.discL.w--;if(S.discL.w<=0){const d=S.discL;S.discL=null;if(Math.random()<.45)cqAdd('scandal',d)}}
 if(was&&!S.sea.post&&Math.random()<.06){const st=S.ros.filter(p=>p.inj<=0&&p.o>=rosRat(S.ros)).sort((a,b)=>b.o-a.o);if(st.length)cqAdd('disc',pickOf(st.slice(0,6)).i)}}catch(e){console.error(e)}};
MFN.press=async a=>{const H=S.hc,i=await ask('Press conference',`<p>${a.won?`You beat ${esc(team(a.o).name)} ${a.u} to ${a.v}.`:`You lost to ${esc(team(a.o).name)} ${a.u} to ${a.v}.`} A reporter: “${a.won?'Was that a statement win?':'What went wrong out there?'}”</p>`,a.won?[{t:'“Credit the players.”',d:'The locker room likes it'},{t:'“We’re the best team around.”',d:'Your team loves it. Everybody else is annoyed'},{t:'“It’s one game.”',d:'Your boss likes it'}]:[{t:'“That’s on me.”',d:'Your players appreciate it'},{t:'“We didn’t execute.”',d:'Your players don’t'},{t:'“Ask the refs.”',d:'You’ll get fined'}]);
 const fx=a.won?[{mor:3},{mor:5,rep:1,sec:-1},{sec:2}]:[{mor:4,sec:-1},{mor:-6,sec:1},{mor:2,bank:-25000,rep:-1}],f=fx[i];H.mor=cl(H.mor+(f.mor||0),0,100);H.sec=cl(H.sec+(f.sec||0),0,100);H.rep=cl(H.rep+(f.rep||0),1,100);if(f.bank)prog().bank+=f.bank;toast(f.mor>0?'Team morale up':f.mor<0?'Team morale down':'Your boss noticed')};
MFN.mock=async a=>{const rc=S.rco||{per:0};await ask('He’s talking',`<div class="row" style="flex-wrap:nowrap;gap:16px">${jers(team(a.t),'',72,{n:a.n,k:'hc',age:52})}<p style="flex:1">${esc(a.n)}, ${esc(team(a.t).name)}: ${pickOf(MOCK)}</p></div><p class="mut">Your team heard it. You’re ${rc.w}-${rc.l} against him.</p>`,['Remember it'])};
MFN.disc=async id=>{const H=S.hc,p=S.ros.find(q=>q.i===id);if(!p)return;const w=pickOf(['missed curfew twice this week','got into a fight at a party','skipped class all month','was cited for speeding at 2 a.m.']),i=await ask('Trouble',`<div class="row" style="flex-wrap:nowrap;gap:16px">${jers(team(S.team),p.num,72,p)}<p style="flex:1">${esc(p.n)}, one of your best players (${PGN[p.p][1].toLowerCase()}, rated ${Math.round(p.o)}), ${w}.</p></div>`,[{t:'Suspend him two games',d:'The right call. You lose him for a while'},{t:'Handle it quietly',d:'Keep him on the field. It might come out'},{t:'Cut him',d:'A message to everyone'}]);
 if(i===0){p.inj=Math.max(p.inj,2);H.sec=cl(H.sec+2,0,100);H.mor=cl(H.mor+1,0,100)}else if(i===1){S.discL={w:3,n:p.n};H.mor=cl(H.mor+2,0,100)}else{S.ros.splice(S.ros.indexOf(p),1);fillOne(p.p);H.mor=cl(H.mor-4,0,100);H.sec=cl(H.sec+3,0,100)}reRate();save()};
MFN.scandal=async d=>{const H=S.hc;H.sec=cl(H.sec-10,0,100);H.rep=cl(H.rep-3,1,100);addPaper('What did the coach know?',`${d.n}’s trouble was kept quiet at ${team(S.team).name}`,`Coach ${lastN(H.name)} knew, and ${d.n} kept playing anyway. The athletic director says the program is “looking into it.”`)};
function rcoHTML(){const r=rcoGet();if(!r)return'';return`<section class="sec"><h2>Rival coach</h2><div class="pr co">${jers(team(r.t),'',72,{n:r.n,k:'hc',age:52})}<span class="pn_"><b>${esc(r.n)}</b><small>Head coach, ${esc(team(r.t).name)}. ${RPER[r.per][0]}: ${RPER[r.per][1]}.</small></span><span class="end"><b class="num">${r.w}-${r.l}</b><small>${r.st>=2?'You own him':r.st<=-2?'He owns you':'Against him'}</small></span></div><p class="mut">Beat him three straight and his school might move on.</p></section>`}

/* tickets and promos */
const TIXP=[['Cheap seats','Fill the place',.7],['Normal','The usual',1],['Premium','Fewer fans, more money',1.45]];
function attend(){const r=S.sea.rec[S.team]||[0,0],gp=r[0]+r[1],wp=gp?r[0]/gp:.5,t=S.tix||{p:1};return cl(.55+wp*.3+S.hc.rep/320+(fac('stad')-3)*.05-(t.p-1)*.13+(t.promo===S.season?.08:0),.25,1)}
const LstaffB2=staffB;
staffB=function(){let b=LstaffB2();try{if(S&&S.mode==='coach'&&S.sea&&S.hc&&!S.asst){const a=attend();b+=a>=.92?.8:a<.55?-.5:0}}catch(e){}return b};
function tixHTML(){if(!S.sea)return'';const t=S.tix=S.tix||{p:1},a=attend(),P=REV[S.stage];return`<section class="sec" id="tixS"><h2>Game day</h2><div class="mtrs">${meter('Attendance',a*100,Math.round(a*100)+'%')}</div><div class="chips">${TIXP.map((x,i)=>`<button data-tx="${i}" aria-pressed="${t.p===i}">${x[0]}<small> · ${x[1]}</small></button>`).join('')}</div><p class="mut">A packed stadium gives you a real edge at home. Ticket money lands when the season is graded.</p><div class="row"><button class="alt" id="promo" ${t.promo===S.season?'disabled':''}>${t.promo===S.season?'Promo night is booked':'Run a promo night, '+money(Math.round(P*.02))}</button></div></section>`}
function bindTix(){const s=$('#tixS');if(!s)return;s.addEventListener('click',e=>{const b=e.target.closest('[data-tx]');if(b){S.tix.p=+b.dataset.tx;reRate();save();coachHub();return}if(e.target.closest('#promo')){const c=Math.round(REV[S.stage]*.02);if(prog().bank<c){toast('Not enough in the bank');return}prog().bank-=c;S.tix.promo=S.season;S.hc.mor=cl(S.hc.mor+2,0,100);reRate();save();toast('Promo night booked');coachHub()}})}
const LgradeYear4=gradeYear;
gradeYear=function(){let a=null;try{if(S.sea&&S.hc)a=attend()}catch(e){}const o=LgradeYear4();try{if(a!=null){const t=S.tix||{p:1},g=Math.round(REV[S.stage]*.25*(a*TIXP[t.p][2]-.8));prog().bank+=g;(o||S.os).gate={a,g}}if(S.hc.hof>=0)achCheck()}catch(e){console.error(e)}return o};
const LosReview2=osReview;
osReview=function(){LosReview2();const g=S.os&&S.os.gate,p=document.querySelector('#view .pad .sec .mut');if(g&&p)p.insertAdjacentHTML('afterend',`<p class="mut">Ticket sales: ${Math.round(g.a*100)}% full, ${g.g>=0?'+':''}${money(g.g)} against a normal year.</p>`)};

/* pro trades */
function tradeOffers(){const k=S.season+'-'+S.sea.wk+(S.sea.post?'p':'');if(S.td&&S.td.k===k)return S.td.o;const avgR=rosRat(S.ros),mine=S.ros.filter(p=>p.p!=='K'&&p.o>=avgR-10&&p.inj<=0),nd=needs();const o=shuf(mine).slice(0,3).map(p=>{const from=pickOf(PRO_IDS.filter(i=>i!==S.team)),pos=nd.filter(x=>x!==p.p)[0]||pickOf(PG.filter(g=>g[0]!==p.p&&g[0]!=='K'))[0];return{from,give:p.i,get:{p:pos,o:Math.round(cl(p.o+gs()*2.5-1,45,97)),a:RI(23,31)}}});S.td={k,o};return o}
function tradeHTML(){if(S.stage!=='pro'||!S.sea||S.sea.over)return'';const o=tradeOffers().filter(x=>S.ros.some(p=>p.i===x.give));if(!o.length)return'';return`<section class="sec" id="trS"><h2>Trade desk</h2><p class="mut">Calls this week. New ones every week.</p><div class="list">${o.map((x,k)=>{const p=S.ros.find(q=>q.i===x.give);return`<div>${helmet(team(x.from),30)}<span>The ${esc(team(x.from).name)} want <b>${esc(p.n)}</b> (${PGN[p.p][1].toLowerCase()}, ${Math.round(p.o)})<br><span class="mut">You get a ${PGN[x.get.p][1].toLowerCase()} rated ${x.get.o}, age ${x.get.a}</span></span><button class="go sm end" data-tr="${k}">Make the deal</button></div>`}).join('')}</div></section>`}
function bindTrade(){const s=$('#trS');if(!s)return;s.addEventListener('click',async e=>{const b=e.target.closest('[data-tr]');if(!b)return;const x=S.td.o.filter(y=>S.ros.some(p=>p.i===y.give))[+b.dataset.tr],p=S.ros.find(q=>q.i===x.give);if(!p||await ask('Trade '+p.n+'?',`<p>${esc(p.n)} goes to the ${esc(team(x.from).name)}. You get a ${PGN[x.get.p][1].toLowerCase()} rated ${x.get.o}.</p>`,['Make the deal','Hang up']))return;
 S.ros.splice(S.ros.indexOf(p),1);const q=newP(x.get.p,x.get.o,'pro',x.get.a);q.yrs=RI(1,3);S.ros.push(q);fillOne(p.p);sortRos(S.ros);numbers(S.ros);reRate();S.td.o=S.td.o.filter(y=>y!==x);S.news.push('Trade: '+p.n+' to the '+team(x.from).name+' for '+q.n+'.');save();toast('Deal done: '+q.n+' is yours');coachHub()})}
const LvRoster=vRoster;
vRoster=function(){return LvRoster()+tradeHTML()};

/* ================= highlights ================= */
const calmM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function hlSVG(seed,kind){const r=k=>mH(seed,k)%100,x1=20+r('a')*.5,x2=x1+40+r('b')*1.1,y1=30+r('c')*.35,y2=14+r('d')*.6,mx=(x1+x2)/2,my=kind==='pass'?2:y1+(r('e')-50)*.4,path=`M${x1} ${y1} Q${mx} ${my} ${Math.min(188,x2)} ${y2}`;
 return`<svg class="hl_s" viewBox="0 0 200 76" aria-hidden="true"><rect width="200" height="76" rx="6" fill="#2f6b34"/>${[...Array(9)].map((_,i)=>`<path d="M${20+i*20} 4V72" stroke="rgba(255,255,255,.22)"/>`).join('')}<path d="${path}" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="4 4" opacity=".85"/><circle r="4.5" fill="#fff" ${calmM()?`cx="${Math.min(188,x2)}" cy="${y2}"`:''}>${calmM()?'':`<animateMotion dur="1.8s" repeatCount="indefinite" path="${path}"/>`}</circle>${[...Array(5)].map((_,i)=>`<circle cx="${x1-6+i*3}" cy="${y1-12+i*6}" r="3" fill="rgba(0,0,0,.45)"/>`).join('')}</svg>`}
function hlList(){if(!S.sea)return[];if(mP()){const g=S.sea.games.at(-1);if(!g)return[];const st=g.st||{},n=lastN(S.name),seed=S.season+g.w+g.opp,L=[],y=k=>8+mH(seed,k)%42;
  if(!g.gr){L.push(['pass','From the sideline','You watched '+team(S.team).nick+' '+(g.us>g.them?'win':'lose')+' '+g.us+' to '+g.them+'.'])}
  else{const p=S.pos;if(p==='QB'){if(st.td)L.push(['pass',`${y('a')}-yard touchdown pass`,`${n} drops it in over the safety.`]);if(st.ry>30)L.push(['run',`${y('b')}-yard scramble`,`${n} escapes the pocket and takes off.`])}
   else if(p==='RB'){if(st.rtd)L.push(['run',`${y('a')}-yard touchdown run`,`${n} bounces it outside and is gone.`]);if(st.ry>60)L.push(['run','Breaking tackles',`${n} drags three defenders for a first down.`])}
   else if(p==='WR'||p==='TE'){if(st.td)L.push(['pass',`${y('a')}-yard touchdown catch`,`${n} high-points it in the end zone.`]);if(st.rec>=4)L.push(['pass','Moving the chains',`${n} finds the soft spot on third down.`])}
   else if(p==='K'){if(st.fgm)L.push(['pass',`${st.long||y('a')+15}-yard field goal`,`${n} splits the uprights.`])}
   else{if(st.int)L.push(['pass','Interception',`${n} jumps the route and picks it off.`]);if(st.sk)L.push(['run','Sack',`${n} gets home and buries the quarterback.`]);if(st.ff)L.push(['run','Forced fumble',`${n} punches it loose.`]);if(st.tkl>=6)L.push(['run','Everywhere',`${n} is in on ${st.tkl} tackles.`])}
   if(!L.length)L.push(['run','Doing the job',`${n} graded ${g.gr} against ${team(g.opp).name}.`])}
  return L.slice(0,3).map((h,i)=>[...h,seed+i])}
 const g=S.clog[0];if(!g||g.s!==S.season)return[];const won=g.u>g.v,seed=g.s+g.w+g.o,y=k=>8+mH(seed,k)%50;return[['pass',`${y('a')}-yard touchdown`,`${team(S.team).nick} hit the big one against ${team(g.o).name}.`],['run',won?'The stop':'Their answer',won?'Your defense holds on fourth down.':team(g.o).nick+' break a long run.'],['pass','Final: '+g.u+'-'+g.v,won?'Handshake at midfield. Your team gets the win.':'A long walk to the locker room.']].map((h,i)=>[...h,seed+i])}
function hlHTML(){const L=hlList();if(!L.length)return'';return`<section class="sec"><h2>Highlights from last game</h2><div class="hls">${L.map(([k,t,d,s])=>`<div class="hlc">${hlSVG(s,k)}<b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('')}</div></section>`}

/* ================= Hall of Fame night ================= */
async function hofNight(nm,cm){const yr=S.season+5;let face='';try{face=`<img class="hof_f" src="${meFace()}" alt="">`}catch(e){}
 const crowd=[];try{if(!cm){(typeof crew==='function'?crew():[]).slice(0,3).forEach(p=>crowd.push(p.n));if(S.nem)crowd.push(S.nem.n+', your old rival')}else{(S.tree||[]).slice(0,3).forEach(m=>crowd.push(m.n+', from your coaching tree'));if(S.rco)crowd.push(S.rco.n+', who never beat you enough')}}catch(e){}
 const i=await ask('Hall of Fame, class of '+yr,`<div class="hof_w">${face}<div><p>${esc(nm)}. The jacket fits. The bust looks a little off. The whole room stands up when you walk to the podium.</p>${crowd.length?`<p class="mut">In the crowd: ${esc(crowd.join('; '))}.</p>`:''}<p style="margin-top:10px"><b>How do you start the speech?</b></p></div></div>`,[{t:'Thank your family',d:'The people who drove you to every practice'},{t:'Thank your coaches',d:'The ones who saw it first'},{t:'Call out the doubters',d:'Everybody who said you’d never make it'}]);
 const L=['“Mom, Dad. This is yours.” Half the room is crying by the second sentence.','“Somebody told a skinny kid '+(isF()?'she':'he')+' could play. That somebody is here tonight.” Your old coach stands up and waves.','“To everyone who said I was too small, too slow, too late. Thank you. You helped.” The room roars.'];
 feed('Hall of Fame',nm+' is inducted into the Hall of Fame.');S.hofC=1;save();await ask('The speech',`<p>${L[i]}</p>`,['Raise the bust'])}
const Lretire=OFF.retire;OFF.retire=async function(){await jerseyNight();if(S.hof>=50&&!S.hofC)await hofNight(S.name,0);return Lretire()};
const LcoachRetired2=coachRetired;
coachRetired=function(){LcoachRetired2();if(S.hc&&S.hc.hof>=40&&!S.hofC&&!modal.innerHTML)setTimeout(async()=>{await hofNight(S.hc.name,1);achCheck()},300)};

/* ================= the family tree ================= */
function famHTML(){const F=S.fam||[];if(!F.length)return'';const card=(e,i,now)=>{let img='';try{if(e.seed&&TEAMS[e.tm])img=`<img src="${FACE.url(e.seed,{p:TEAMS[e.tm].p,s:TEAMS[e.tm].s,age:e.age,coach:e.m==='coach',look:e.look||null})}" alt="">`}catch(x){}return`<div class="fm ${now?'now':''}">${img||(e.tm?helmet(TEAMS[e.tm],70):'')}<small>Generation ${i+1}${now?', now':''}</small><b>${esc(e.n)}</b><span>${e.m==='coach'?'Coach'+(e.rec?', '+e.rec:''):POS[e.pos]?POS[e.pos].n+', #'+e.num:''}</span><span class="mut">${e.tro} troph${e.tro===1?'y':'ies'}. ${e.hof>=50?'Hall of Fame':e.hof>=20?'A name people remember':'Legacy '+e.hof}</span></div>`};
 const me={n:isCo()?S.hc.name:S.name,m:isCo()?'coach':'player',pos:S.pos,num:S.num,tro:S.tro.length,hof:Math.round(isCo()?S.hc.hof:S.hof),rec:isCo()?S.cr[0]+'-'+S.cr[1]:null,seed:S.name+'|me'+(S.look&&S.look.v||''),tm:S.team,age:meAge(),look:S.look};
 return`<section class="sec"><h2>The ${esc(lastN(F[0].n))} family</h2><div class="fam">${F.map((e,i)=>card(e,i)).join('<i class="fa">→</i>')}<i class="fa">→</i>${card(me,F.length,1)}</div></section>`}

/* ================= achievements, kept across every career ================= */
const ACHK='gw-achievements';
const achAll=()=>{try{return JSON.parse(localStorage.getItem(ACHK))||{}}catch(e){return{}}};
const trH=r=>S.tro.some(x=>r.test(x[0]));
const ACH=[
 ['win1','First win','Win a game in any mode',()=>mP()?S.sea&&S.sea.games.some(g=>g.us>g.them)||S.hist.length>0:S.cr[0]>0],
 ['piaa','State champs','Win a PIAA state title',()=>trH(/^PIAA state champion/)],
 ['natty','National champs','Win a national championship',()=>trH(/^National champion/)],
 ['ring','Ring','Win the Super Bowl',()=>trH(/^Super Bowl champion/)],
 ['triple','The triple','Win a title at all three levels',()=>trH(/^PIAA state champion/)&&trH(/^National champion/)&&trH(/^Super Bowl champion/)],
 ['heis','Heisman','Win the Heisman Trophy',()=>trH(/^Heisman/)],
 ['mvp','MVP','Win league MVP',()=>trH(/^League MVP/)],
 ['hof','Canton','Make the Hall of Fame',()=>trH(/^Hall of Fame/)||!!S.hofC],
 ['srec','Record breaker','Break a school record',()=>Object.keys(S.rbk||{}).some(k=>k.endsWith('T'))],
 ['lrec','History','Set a state, national or league record',()=>Object.keys(S.rbk||{}).some(k=>k.endsWith('L'))],
 ['jersey','In the rafters','Have your number retired',()=>(S.rnum||[]).length>0],
 ['capt','Wear the C','Be voted team captain',()=>!!S.capt],
 ['sig','Signature','Unlock all three signature moves',()=>(S.sig||[]).length>=3],
 ['portal','New colors','Transfer or get traded',()=>(S.trans||[]).length>0],
 ['fam','Family','Become a parent',()=>!!(S.life&&S.life.kids&&S.life.kids.length)],
 ['gen2','The next one','Play as your kid',()=>(S.fam||[]).length>=1],
 ['gen3','Dynasty','Reach a third generation',()=>(S.fam||[]).length>=2],
 ['bowl','Bowl season','Win a bowl game',()=>trH(/Bowl winner$/)],
 ['rivalry','Bragging rights','Win a rivalry trophy',()=>Object.values(S.rt||{}).some(r=>r.h===S.team)],
 ['page','Front page','Make the front page ten times',()=>(S.papers||[]).length>=10],
 ['c100','Century','Win 100 games as a coach',()=>isCo()&&S.cr[0]>=100],
 ['tree','Coaching tree','Have an assistant become a head coach',()=>(S.tree||[]).length>0],
 ['student','The teacher wins','Beat your old coordinator',()=>(S.tree||[]).some(m=>m.h2h[0]>0)],
 ['climb','Climbed the ladder','Go from position coach to head coach',()=>isCo()&&!!(S.hc&&S.hc.asst&&S.hc.asst.length)],
 ['fired','Rivalry won','Get a rival coach fired',()=>(S.rcoF||0)>0],
 ['clean','Clean program','Coach a college season with no NCAA heat',()=>isCo()&&S.stage==='col'&&S.hc&&S.hc.yrs>=1&&(!S.nc||S.nc.h<.5)]];
let achBusy=0;
function achCheck(){if(!S||achBusy)return;achBusy=1;try{const A=achAll();let n=0;for(const[id,nm,,f]of ACH){if(A[id])continue;let ok=false;try{ok=!!f()}catch(e){}if(ok){A[id]={d:new Date().toISOString().slice(0,10),by:isCo()?S.hc.name:S.name};n++;setTimeout(()=>toast('Achievement: '+nm),400+n*900)}}if(n)localStorage.setItem(ACHK,JSON.stringify(A))}catch(e){}achBusy=0}
function achHTML(){const A=achAll(),n=ACH.filter(a=>A[a[0]]).length;return`<section class="sec"><div class="hd"><h2>Achievements</h2><b class="cnt">${n} of ${ACH.length}</b></div><div class="achs">${ACH.map(([id,nm,d])=>`<div class="ach ${A[id]?'on':''}" title="${esc(d)}"><b>${esc(nm)}</b><small>${A[id]?'Unlocked by '+esc(A[id].by):esc(d)}</small></div>`).join('')}</div></section>`}

/* ================= drawing it into the tabs ================= */
const Lhub4=hub;
hub=function(){Lhub4();if(!S||S.mode==='coach')return;try{achCheck();if(tab==='week'&&!S.retired){const p=document.querySelector('#view .pad');if(p)p.insertAdjacentHTML('beforeend',hlHTML())}}catch(e){console.error(e)}};
const LvPlayer4=vPlayer;
vPlayer=function(v){LvPlayer4(v);if(!mP())return;try{const p=v.querySelector('.pad'),h=v.querySelector('.ph');if(h&&capt()){const q=h.querySelector('h1');if(q)q.insertAdjacentHTML('afterend','<span class="cbadge">Captain</span>')}if(p){if(!S.retired)sigCheck();p.insertAdjacentHTML('beforeend',(S.retired?'':recHTML())+sigHTML()+lifeHTML())}}catch(e){console.error(e)}};
const LvStory2=vStory;
vStory=function(v){LvStory2(v);try{const p=v.querySelector('#st1 .pad');if(p)p.insertAdjacentHTML('beforeend',famHTML()+achHTML())}catch(e){console.error(e)}};
const LcoachHub4=coachHub;let cqBusy=0;
coachHub=function(){LcoachHub4();if(!S||S.mode!=='coach'||S.ret||S.os||S.asst)return;const v=$('#view');try{achCheck();
 if(ctab==='games'&&v){const pad=v.querySelector('.pad');if(pad&&!S.sea.over)pad.insertAdjacentHTML('beforeend',hlHTML());const mine=cGames().find(g=>g.includes(S.team)),rc=rcoGet(),inf=document.querySelector('.hero .inf');if(mine&&rc&&inf&&mine.includes(rc.t))inf.insertAdjacentHTML('beforeend',`<p class="trl">Across the field: ${esc(rc.n)}, ${RPER[rc.per][0].toLowerCase()}. You’re ${rc.w}-${rc.l} against him.</p>`)}
 if(ctab==='prog'&&v){v.querySelector('.pad').insertAdjacentHTML('beforeend',rcoHTML()+tixHTML());bindTix()}
 if(ctab==='roster'&&v)bindTrade();
 if(ctab==='log'&&v){v.querySelector('.pad').insertAdjacentHTML('beforeend',famHTML()+achHTML())}}catch(e){console.error(e)}
 if(ctab==='games'&&!cqBusy&&S.cq&&S.cq.length&&!S.sea.over){cqBusy=1;setTimeout(async()=>{if(modal.innerHTML||S.mode!=='coach'){cqBusy=0;return}const q=S.cq.shift();save();try{if(MFN[q.fn])await MFN[q.fn](q.a)}catch(e){console.error(e)}cqBusy=0;save();coachHub()},260)}};

/* your kid can wear your retired number, by special permission */
const LlegacyStart=legacyStart;
legacyStart=async function(){await LlegacyStart();try{if(!mP()||!(S.fam||[]).length)return;const r=rnAll().find(x=>x.t===S.team&&+x.n===+S.num);if(r){feed('Ceremony',team(S.team).name+' bring number '+S.num+' out of retirement for '+S.name+'.');await ask('Number '+S.num,`<p>${esc(team(S.team).name)} retired number ${S.num} for ${esc(r.nm)}. For you, and only you, they’re taking it down from the rafters.</p>`,['Put it on'])}}catch(e){console.error(e)}};
