/* "Your life": love, a partner with a life of their own, kids who grow up, and a week that only has so many hours.
   Family pulls on football and football pulls on family. Adds to a career save: S.life = {p, m, kids, tb, ...}. */
const LF_SPOTS=[['party','A teammate’s party','Loud, crowded, fun.',.35,'a teammate’s party'],['charity','A charity event','Good cause, good people.',.45,'a charity event downtown'],['coffee','The coffee shop','Quiet. Easy to talk.',.4,'a coffee shop near the facility'],['app','Try a dating app','Fast, but hit or miss.',.5,'a dating app match who turned out to be great']];
const LF_JOBS=[['an ER nurse','double shift','the hospital'],['a lawyer','trial','the firm'],['a teacher','parent-teacher night','the school'],['a startup founder','investor pitch','the company'],['a physical therapist','certification exam','the clinic'],['a chef','restaurant opening','the restaurant'],['a journalist','big story','the paper'],['an architect','client presentation','the firm'],['a med student','board exam','the hospital'],['a designer','product launch','the studio']];
const LF_WANT={home:'Wants to stay close to family',city:'Loves big-city life',quiet:'Wants a quiet life, away from cameras',career:'Their career comes first too'};
const KID_B=['Jaylen','Mason','Cam','Micah','Eli','Isaiah','Nico','Dante','Brooks','Tre','Kai','Zion','Luca','Malik','Owen','Jalen','Miles','Theo','Roman','Ezra'];
const KID_G=['Aria','Maya','Zoe','Nia','Ava','Layla','Jada','Mila','Sloane','Kennedy','Harper','Imani','Reagan','Tessa','Naomi','Brooke','Skye','Jordyn','Ella','Sienna'];
const KID_T=['quiet','wild','funny','stubborn','sweet','fearless'],KID_I=['football','football','football','music','art','soccer','science','dance','basketball','track'];
const LF_TB=[['film','Film','Football IQ and coach’s trust'],['train','Training','Your ratings'],['rest','Rest','Morale and fresh legs'],['fam','Family','Your partner and kids']];
const lfQ=(fn,a)=>{if(isCo())(S.cq=S.cq||[]).push({fn,a});else popQ({fn,a})};
const lfTrust=v=>{if(isCo())S.hc.sec=cl(S.hc.sec+v,0,100);else S.coach=cl(S.coach+v,0,99)};
const lfMo=v=>{if(isCo())S.hc.mor=cl(S.hc.mor+v*.5,0,100);else S.mor=cl(S.mor+v,10,99)};
const lfIQ=v=>{if(!isCo())S.at.iq=cl(S.at.iq+v,30,99)};
const lfCash=v=>{const c=isCo();if(v!=null){if(c)S.hc.earn=v;else S.cash=v}return(c?S.hc.earn:S.cash)||0};
const lfFame=()=>isCo()?S.hc.rep:S.fame,lfFameAdd=v=>{if(isCo())S.hc.rep=cl(S.hc.rep+v*.5,1,100);else S.fame=cl(S.fame+v,0,100)};
const lfNm=()=>isCo()?S.hc.name:S.name;
const lfOn=()=>!!S&&(S.mode!=='coach'?!S.retired:!S.ret);
const lfRe=()=>{if(!isCo())return hub();if(S.asst)return asstHub();coachHub()};
const LF_TBC=[['film','Game planning','Your team plays sharper'],['train','Recruiting and practice','Team morale and reputation'],['rest','Rest','Your energy on game day'],['fam','Family','Your partner and kids']];
const lfTB=()=>isCo()?LF_TBC:LF_TB;
const isF=()=>!!(S&&S.look&&S.look.g==='f');
const kidAge=k=>Math.max(0,S.season-k.s);
const kidP=k=>k.g==='f'?['she','her','her']:['he','him','his'];
const lfCap=s=>s[0].toUpperCase()+s.slice(1);
function lfL(){const L=S.life=S.life||{kids:[]};L.kids=L.kids||[];L.tb=L.tb||{film:3,train:3,rest:2,fam:2};if(L.tm==null)L.tm=S.team;
 L.kids.forEach(k=>{if(!k.g)k.g=KID_G.includes(k.n)?'f':'m';if(!k.t)k.t=KID_T[pgH(k.n+'t')%KID_T.length];if(!k.i)k.i=KID_I[pgH(k.n+'i')%KID_I.length];if(k.b==null)k.b=55;if(k.tr==null)k.tr=0;if(!k.ms)k.ms=[]});
 const p=L.p;if(p){if(p.h==null)p.h=62;if(p.j==null)p.j=pgH(p.n+'j')%LF_JOBS.length;if(!p.w)p.w=Object.keys(LF_WANT)[pgH(p.n+'w')%4];if(!p.mem)p.mem=[]}return L}
const lfWk=()=>S.season+'-'+(S.sea?S.sea.wk:0)+(S.sea&&S.sea.post?'p':'');
const lfUsed=()=>lfL().wk===lfWk();
const lfInit=n=>esc(String(n).split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase());
function lfAv(n,k,big){const h=pgH(n+k),hue=h%360;return`<span class="lfav ${big?'big':''}" style="--h1:hsl(${hue} 55% 46%);--h2:hsl(${(hue+40)%360} 60% 30%)">${lfInit(n)}</span>`}
const lfMem=t=>{const p=lfL().p;if(p&&!(p.mem[0]&&p.mem[0][0]===S.season&&p.mem[0][1]===t)){p.mem.unshift([S.season,t]);p.mem.length=Math.min(8,p.mem.length)}};
const lfH=v=>{const p=lfL().p;if(p)p.h=cl(p.h+v,0,100)};
const lfJob=()=>LF_JOBS[lfL().p.j];
const lfQd=()=>[...(S.pops||[]),...(S.cq||[])].some(p=>/^lf_|^(meet|propose|kid|date)$/.test(p.fn));
function lfReady(){const L=lfL();if(!L.p||L.m)return[0,''];if(S.season<=L.p.s)return[0,'Date through a full season first'];if(S.age<22)return[0,'Wait until you’re 22'];return[1,'']}
function lfBaby(){const L=lfL();if(!L.m)return[0,''];if(L.preg)return[0,'A baby is on the way'];if(L.kids.length>=4)return[0,'Four kids. The house is full'];if(S.age<23)return[0,'Wait until you’re 23'];if(L.kids.some(k=>k.s===S.season))return[0,'One baby a season is plenty'];return[1,'']}
/* the money side: a house, a wedding, kids */
const lfCost=()=>{const L=lfL();if(S.stage!=='pro'&&!(isCo()&&S.stage==='col'))return 0;return(L.m?90000:L.p?20000:0)+L.kids.length*45000+(L.cust?L.kids.length*30000:0)};
/* how home life shows up on game day, as a change to your odds on every play */
function lfParts(){const L=lfL(),r=[];if(L.p&&L.p.h>=75)r.push(['Happy home',2.5]);if(L.p&&L.p.h<30)r.push(['Tension at home',-3.5]);if(L.fightG)r.push(['Fight last night',-4]);if(L.tired)r.push(['No sleep, new baby',-3]);if(L.tb.rest===0)r.push(['Running on empty',-3]);else if(L.tb.rest>=4)r.push(['Fresh legs',1]);if(L.kids.some(k=>k.b>=80&&kidAge(k)>=4))r.push(['Your kids in the stands',1]);return r}
function lfEdge(){if(!S||!S.life)return 0;return lfParts().reduce((a,x)=>a+x[1],0)/100}
const lfMeter=(lab,v)=>{v=Math.round(v);return`<div class="lfm"><span>${lab}</span><div><i style="width:${v}%;--c:${v>=70?'#5fe39b':v>=40?'#f2c14e':'#ff7a7a'}"></i></div><em>${v}</em></div>`};
function lifeHTML(){if(!lfOn())return'';const L=lfL(),used=lfUsed(),hs=!isCo()&&S.stage==='hs'&&S.age<19,t=team(S.team);
 const act=(id,lab,sub,ok=1,why='')=>`<button class="lfa" data-lf="${id}" ${ok&&!used?'':'disabled'} title="${esc(!ok?why:used?'One life choice a week. Come back next week.':'')}"><b>${lab}</b><small>${esc(!ok?why:sub)}</small></button>`;
 /* the week: ten hours to spend */
 const tot=lfTB().reduce((a,k)=>a+L.tb[k[0]],0),left=10-tot,parts=lfParts(),e=Math.round(parts.reduce((a,x)=>a+x[1],0)*10)/10;
 const week=`<div class="lftb"><div class="lftbh"><p class="lfk">Your week</p><span>${left?left+' hour'+(left>1?'s':'')+' left to give':'Ten hours, all spoken for'}</span></div>${lfTB().map(([k,n,d])=>`<div class="lftr"><div><b>${n}</b><small>${d}</small></div><button data-tb="${k}:-1" ${L.tb[k]?'':'disabled'} aria-label="Less ${n}">−</button><div class="lfdots">${[0,1,2,3,4,5].map(i=>`<i class="${i<L.tb[k]?'on':''}"></i>`).join('')}</div><button data-tb="${k}:1" ${left&&L.tb[k]<6?'':'disabled'} aria-label="More ${n}">+</button></div>`).join('')}
  <div class="lfedge"><span>Game-day edge</span><b class="${e>0?'up':e<0?'dn':''}">${e>0?'+':''}${e}%</b><small>${parts.length?parts.map(x=>esc(x[0])+' '+(x[1]>0?'+':'')+x[1]+'%').join(' · '):'Nothing at home pulling either way'}</small></div>
  ${L.tb.fam<2&&(L.p||L.kids.length)?`<p class="lfw">${L.p?esc(L.p.n)+' notices every week you don’t make time.':'The kids notice every week you’re not around.'}</p>`:''}</div>`;
 let main='';
 if(hs)main=`<div class="lfcard lfq"><b>Football, school, friends.</b><p>Your dating life starts in college. For now, the locker room is your family.</p></div>`;
 else if(!L.p)main=`<div class="lfcard lfq"><b>${L.div?'Divorced':'Single'}</b><p>${L.ex?'Still thinking about '+esc(L.ex)+' sometimes. ':''}Where are you going this weekend?</p></div><div class="lfacts">${LF_SPOTS.map(s=>act('go:'+s[0],s[1],s[2])).join('')}</div>`;
 else{const p=L.p,[pr,pw]=lfReady(),[bb,bw]=lfBaby(),J=lfJob();
  main=`<div class="lfcard lfp">${lfAv(p.n,'p',1)}<div><p class="lfk">${L.m?'Married':'Dating'}${L.ld?' · Long distance':''}</p><b>${esc(p.n)}</b><small>${esc(lfCap(J[0]))}. ${esc(LF_WANT[p.w])}. ${L.m?'Married in '+L.m+'.':'Together since '+p.s+'.'}</small>${lfMeter('Relationship',p.h)}${p.h<35?`<p class="lfw">${esc(p.n)} feels like football always comes first.</p>`:''}${L.preg?`<p class="lfg">A baby is on the way. Due in about ${L.preg} week${L.preg>1?'s':''}.</p>`:''}
   ${p.mem.length?`<details class="lfmem"><summary>What ${esc(p.n)} remembers</summary><ul>${p.mem.map(m=>`<li><span>${m[0]}</span>${esc(m[1])}</li>`).join('')}</ul></details>`:''}</div></div>
  <div class="lfacts">${act('date','Plan a date night','Relationship up. Morale up.')}${L.m?act('baby','Start a family','Try for a baby',bb,bw):act('propose','Propose','Pop the question',pr,pr?'':pw)}${act('split',L.m?'File for divorce':'Break up',L.m?'Lawyers, custody, half of everything':'End it',1)}</div>`}
 const kids=L.kids.length?`<div class="lfkids"><p class="lfk">Your kids${L.cust?' · Shared custody':''}</p><div>${L.kids.map((k,i)=>{const a=kidAge(k);return`<div class="lfkid">${lfAv(k.n,'k')}<b>${esc(k.n)}</b><small>${k.g==='f'?'Daughter':'Son'} · ${a?a+(a>1?' years old':' year old'):'Newborn'}${a>=3?' · '+esc(k.t):''}${a>=6?' · into '+esc(k.i):''}</small>${lfMeter('Bond',k.b)}${a>=6&&k.i==='football'?`<button class="lfa lfsm" data-lf="train:${i}" ${used?'disabled':''}><b>Backyard drills</b><small>${k.tr?k.tr+' sessions so far':'Teach the game'}</small></button>`:a>=1?`<button class="lfa lfsm" data-lf="kid:${i}" ${used?'disabled':''}><b>A day together</b><small>Bond up</small></button>`:''}</div>`}).join('')}</div><p class="mut">When you retire, any of them can carry on the name, son or daughter. The closer you are, the more of you they bring.</p></div>`:'';
 const cost=lfCost();
 return`<section class="sec lfp_" id="lifep" style="--tp:${t.p}"><div class="lfh"><h2>Your life</h2><span>${used?'You’ve made this week’s life choice':'One life choice a week'}</span></div>${main}${week}${kids}${cost?`<p class="mut lfcost">Family costs about ${money(cost)} a year: the house${L.kids.length?', the kids':''}, all of it. You have ${money(lfCash())}.</p>`:''}</section>`}
/* ---- the weekly choice ---- */
async function lfDo(k){const L=lfL();if(lfUsed())return toast('One life choice a week. Come back next week.');Snd.play('tap');
 if(k.startsWith('go:')){const s=LF_SPOTS.find(x=>x[0]===k.slice(3));L.wk=lfWk();if(Math.random()<s[3]){const n=pickOf(LOVE.filter(x=>x!==L.ex)),j=RI(0,LF_JOBS.length-1);if(!(await ask('Somebody new',`<p>At ${s[4]} you meet ${n}, ${LF_JOBS[j][0]}. You talk for two hours and don’t once bring up football.</p>`,['Ask for their number','Football comes first']))){L.p={n,s:S.season,h:60,j,w:pickOf(Object.keys(LF_WANT)),mem:[]};L.tm=S.team;lfMo(+5);feed('Off the Field',lfNm()+' has been seen around town with '+n+'.');toast('You and '+n+' are dating')}}else{lfMo(+2);toast(pickOf(['Fun night. Nobody special.','Good time with the team. Morale +2','Nothing clicked, but you had fun.']))}}
 else if(k==='date'){L.wk=lfWk();const i=await ask('Date night',`<p>Where are you taking ${esc(L.p.n)}?</p>${L.ld?'<p class="mut">Long distance: you fly in for it, and it means a little less.</p>':''}`,['Fancy dinner','Movie and takeout','A long drive with the windows down']);const g=[[10,4],[7,3],[8,5]][i]||[7,3],v=L.ld?g[0]-3:g[0];lfH(v);S.mor=cl(S.mor+g[1],10,99);L.fightG=0;toast('Relationship +'+v+', morale +'+g[1])}
 else if(k==='propose'){L.wk=lfWk();const yes=L.p.h>=55||Math.random()<.45;if(await ask('The ring',`<p>You and ${esc(L.p.n)} have been together since ${L.p.s}. The ring has been in your sock drawer for a month.</p>`,['Get down on one knee','Not yet'])){L.wk=null;return lfRe()}
  if(yes){L.m=S.season;lfH(10);lfMo(+8);const w=S.stage==='pro'||isCo()&&S.stage==='col'?60000:6000;lfCash(Math.max(0,lfCash()-w));feed('Off the Field',lfNm()+' and '+L.p.n+' are getting married.');confetti(document.body,papers(team(S.team)),160,3);await ask('They said yes',`<p>The wedding is in the offseason. Half the team is invited, and all of them are going to dance.</p><p class="mut">The wedding costs ${money(w)}.</p>`,['Best day ever'])}
  else{lfH(-12);lfMo(-5);lfMem('You proposed before they were ready.');await ask('Not yet',`<p>${esc(L.p.n)} says they love you, but they’re not ready. Spend more time together and try again.</p>`,['Okay'])}}
 else if(k==='baby'){L.wk=lfWk();if(Math.random()<.6)await lfPreg();else toast('Not this time. Maybe next week.')}
 else if(k==='split'){const m=L.m;if(await ask(m?'File for divorce?':'Break up?',`<p>${m?'End your marriage to '+esc(L.p.n)+'? Lawyers split everything'+(L.kids.length?', and the kids split time.':'.'):'End things with '+esc(L.p.n)+'?'}</p>`,[m?'File':'Yes, end it','No']))return;L.wk=lfWk();lfEnd()}
 else if(k.startsWith('kid:')){const c=L.kids[+k.slice(4)];L.wk=lfWk();c.b=cl(c.b+9,0,100);lfMo(+3);toast(pickOf([`Pancakes and cartoons with ${c.n}. Bond +9`,`A whole Saturday with ${c.n}. Bond +9`,`You let ${c.n} pick everything today. Bond +9`]))}
 else if(k.startsWith('train:')){const c=L.kids[+k.slice(6)];L.wk=lfWk();c.b=cl(c.b+6,0,100);c.tr++;toast(`${c.n} is learning the game. Bond +6`)}
 save();lfRe();setTimeout(()=>{const p=document.getElementById('lifep');p&&p.scrollIntoView({block:'center'})},60)}
async function lfPreg(){const L=lfL();if(!L.p||L.preg)return lfBorn();L.preg=RI(5,8);toast('A baby is on the way');await ask('Big news',`<p>${esc(L.p.n)} is pregnant. The due date is about ${L.preg} weeks out${S.sea&&!S.sea.over?', right in the middle of the season':''}.</p>`,['We’re going to be parents'])}
/* a relationship ending: a breakup, or a divorce that costs half of everything */
function lfEnd(){const L=lfL(),p=L.p,m=L.m;if(!p)return;L.ex=p.n;L.p=null;L.ld=0;L.prom=0;L.preg=0;lfMo(-(m?15:8));
 if(m){const half=Math.round(lfCash()/2);lfCash(lfCash()-half);L.m=null;L.div=(L.div||0)+1;if(L.kids.length)L.cust=1;feed('Off the Field',lfNm()+' and '+p.n+' are divorcing.');toast(`Divorce. ${money(half)} gone${L.kids.length?', and the kids split time':''}.`)}
 else{feed('Off the Field',lfNm()+' and '+p.n+' split up.');toast('Morale -8')}}
/* ---- every week: the hours you spent, and what home life throws at you ---- */
const LlwF=lifeWeek;
lifeWeek=function(){LlwF();if(mP()&&!S.retired)lfTick()};
/* one week of family life, for a player or a head coach */
function lfTick(){try{const L=lfL(),tb=L.tb,d=k=>tb[k]-2,co=isCo();L.fightG=0;L.tired=0;
 if(co){S.hc.mor=cl(S.hc.mor+d('train')*.6,0,100);S.hc.rep=cl(S.hc.rep+d('train')*.04,1,100)}
 else{S.at.iq=cl(S.at.iq+d('film')*.12,30,99);S.coach=cl(S.coach+d('film')*.35,0,99);const a=pickOf(AK.filter(k=>k!=='iq'));S.at[a]=cl(S.at[a]+d('train')*.12,30,99);S.mor=cl(S.mor+d('rest')*.9,10,99)}
 if(L.p)lfH((tb.fam-2)*2.1-(L.m?.8:1.4)*(L.ld?1.7:1));
 L.kids.forEach(k=>k.b=cl(k.b+(tb.fam-2)*1.4*(L.cust?.5:1)-.4,0,100));
 if(lfQd())return;
 if(L.p&&L.p.h<=8){lfQ('lf_end');return}
 if(L.preg){L.preg--;if(L.preg<=0){L.preg=0;lfQ('lf_birth');return}}
 if(S.sea&&S.sea.post)return;
 const r=Math.random();
 if(L.p&&L.p.h<40&&r<.12)lfQ('lf_fight');
 else if((L.p||L.kids.some(k=>kidAge(k)>=4))&&r<.2)lfQ('lf_clash');
 else if(L.p&&!L.ld&&L.p.jobT!==S.season&&r<.235)lfQ('lf_job');
 else if(lfFame()>=(isCo()?60:35)&&r<.26)lfQ('lf_tab');
 else if(L.kids.some(k=>kidAge(k)>=8&&kidAge(k)<=14)&&r<.29)lfQ('lf_school')}catch(e){console.error(e)}};
/* the next game feels it */
const LbF=lifeBoost;lifeBoost=function(){let b=LbF();try{b+=lfEdge()}catch(e){}return b};
/* ---- the moments ---- */
async function lfBorn(bond){const L=lfL();L.preg=0;const g=Math.random()<.5?'f':'m',o=shuf(g==='f'?KID_G:KID_B).filter(n=>!L.kids.some(k=>k.n===n)).slice(0,3);
 const i=await ask(g==='f'?'It’s a girl':'It’s a boy',`<p>You have a ${g==='f'?'daughter':'son'}. What’s ${g==='f'?'her':'his'} name?</p>`,o);const n=o[i]||o[0],k={n,s:S.season,g,t:pickOf(KID_T),i:pickOf(KID_I),b:bond||65,tr:0,ms:[]};L.kids.push(k);
 lfMo(+8);feed('Off the Field',lfNm()+' welcomes a baby '+(g==='f'?'girl':'boy')+', '+n+'.');toast('Welcome, '+n);try{confetti(document.body,['#9ad0ff','#ffc2dd','#fff3b0','#b9f6ca'],140,3)}catch(e){}return k}
/* the old random "you're having a baby" popup now starts a pregnancy */
MFN.kid=async()=>{await lfPreg()};
MFN.lf_born=async()=>{await lfBorn()};
MFN.lf_birth=async()=>{const L=lfL();if(!L.p){await lfBorn();return}let op=null;try{const g=curGame();op=g&&TEAMS[g.opp]}catch(e){}
 const i=await ask('It’s time',`<p>${esc(L.p.n)} just went into labor. ${op?'You’re supposed to be with the team all week for '+esc(op.name)+'.':'The team has practice all week.'}</p>`,[{t:'Be there',d:isCo()?'Miss the week. Job security down, the staff runs practice':'Miss the week. Coach’s trust down, no sleep before the game'},{t:'Stay with the team',d:'Fly home after the game'}]);
 if(i===0){lfTrust(-7);L.tired=1;lfH(10);const k=await lfBorn(78);lfMem('You were there when '+k.n+' was born.')}
 else{lfTrust(+2);lfH(-18);const k=await lfBorn(40);lfMem('You missed the birth of '+k.n+'.');await ask('On FaceTime',`<p>You meet ${esc(k.n)} on a phone screen in the locker room. ${esc(L.p.n)} doesn’t say much.</p>`,['Okay'])}};
MFN.lf_clash=async()=>{const L=lfL(),kids=L.kids.filter(k=>kidAge(k)>=4),usek=kids.length&&(!L.p||Math.random()<.5);
 if(usek){const k=pickOf(kids),a=kidAge(k),his=kidP(k)[2],ev=a<8?pickOf(['school play','first recital','birthday party']):pickOf(['championship game',k.i==='football'?'first tackle football game':k.i+' showcase','birthday']);
  const i=await ask('Same day',`<p>${esc(k.n)}’s ${ev} is the same day as a mandatory team session. ${esc(k.n)} asked you twice if you’re coming.</p>`,[{t:'Be there',d:isCo()?'The athletic director won’t like it':'Coach won’t like it'},{t:'Team comes first',d:k.n+' will remember'}]);
  if(i===0){lfTrust(-5);lfIQ(-.3);k.b=cl(k.b+10,0,100);lfMo(+4);toast(`${k.n} saw you in the crowd. Bond +10`)}
  else{k.b=cl(k.b-12,0,100);lfMo(-2);k.ms.push('missed '+his+' '+ev);lfMem('You missed '+k.n+'’s '+ev+'.');toast(`${k.n} looked for you the whole time. Bond -12`)}return}
 if(!L.p)return;const p=L.p,J=lfJob(),evs=[[`${p.n}’s birthday dinner`,'their birthday dinner'],[`${p.n}’s ${J[1]}`,'their '+J[1]],[`Dinner with ${p.n}’s parents`,'dinner with their parents']];if(L.m)evs.push(['Your anniversary','your anniversary']);const ev=pickOf(evs);
 const i=await ask('Same night',`<p>${esc(ev[0])} is the same night as ${isCo()?'a late game-planning session with your staff':'an extra film session the coaches called'}.</p>`,[{t:'Go',d:isCo()?'Job security down a little':'Coach’s trust down a little'},{t:isCo()?'Stay at the office':'Go to film',d:(isCo()?'A sharper game plan. ':'Football IQ up. ')+p.n+' will remember'}]);
 if(i===0){lfTrust(-3);lfH(7);lfMo(+4);toast('Relationship +7')}
 else{lfIQ(+.6);lfH(-10);lfMem('You skipped '+ev[1]+(isCo()?' for the office.':' for film.'));toast('Relationship -10')}};
MFN.lf_fight=async()=>{const L=lfL(),p=L.p;if(!p)return;const m=p.mem.find(x=>/missed|skipped|moved|asked|One more|photo/.test(x[1]));
 const i=await ask('The argument',`<p>It starts with the dishes. It isn’t about the dishes.</p><p>“${m?'You think I forgot? '+esc(m[1]):'You’re here, but you’re never really here.'}”</p>`,[{t:'Apologize and mean it',d:'Swallow your pride'},{t:'“Football pays for all of this.”',d:'Win the argument, lose the night'}]);
 if(i===0){lfH(7);lfMo(-2);toast('You talk until 2 a.m. Relationship +7')}else{lfH(-11);L.fightG=1;lfMo(-4);lfMem('You said football pays for everything.');toast('You sleep on the couch before the game')}};
MFN.lf_job=async()=>{const L=lfL(),p=L.p;if(!p)return;p.jobT=S.season;const c=pickOf(['Chicago','Atlanta','Seattle','Boston','Denver','Austin','Phoenix','Nashville'].filter(x=>x!==team(S.team).city));
 const i=await ask('Their big break',`<p>${esc(p.n)} got offered the job of a lifetime in ${c}. A promotion, a raise, their name on the door. It starts next month.</p><p class="mut">${esc(LF_WANT[p.w])}.</p>`,[{t:'Tell them to take it',d:'Long distance. The relationship needs more of your time'},{t:'Ask them to stay',d:p.w==='career'?'This one will hurt':'They might resent it'}]);
 if(i===0){L.ld=1;lfH(8);toast(p.n+' moves to '+c+'. You’re long distance now');feed('Off the Field',p.n+', '+lfNm()+'’s '+(L.m?'spouse':'partner')+', takes a job in '+c+'.')}
 else{const hit=p.w==='career'?22:10;lfH(-hit);lfMem('You asked them to turn down the job in '+c+'.');toast('They stay. Relationship -'+hit)}};
MFN.lf_tab=async()=>{const L=lfL(),p=L.p;
 if(!p){lfFameAdd(+1);await ask('Gossip page',`<p>A gossip site has you “linked” to a celebrity you’ve met once. Your phone blows up.</p>`,['Laugh it off']);return}
 const i=await ask('Gossip page',`<p>A blurry photo of you with a stranger outside a club is all over the internet. Nothing happened. ${esc(p.n)} saw it before you did.</p>`,[{t:'Get ahead of it',d:'A public statement. Fame takes a small hit'},{t:'Ignore it',d:'It’ll blow over. Maybe'}]);
 if(i===0){lfFameAdd(-2);lfH(-3);toast('The story dies in a day')}else{const h=p.h>70?5:13;lfH(-h);lfFameAdd(-4);lfMem('That photo outside the club.');toast('Relationship -'+h)}};
MFN.lf_school=async()=>{const L=lfL(),k=pickOf(L.kids.filter(x=>kidAge(x)>=8&&kidAge(x)<=14));if(!k)return;const[he,,his]=kidP(k);
 const i=await ask('Rough day at school',`<p>${esc(k.n)} came home quiet. Kids at school were saying ${his} ${isF()?'mom':'dad'} is overrated, and ${he} got into it with one of them.</p>`,[{t:'Sit down and talk',d:'Bond up'},{t:'“Toughen up. That’s the job.”',d:`Bond down, but ${he}’ll be harder to rattle`}]);
 if(i===0){k.b=cl(k.b+8,0,100);toast(`${k.n} feels heard. Bond +8`)}else{k.b=cl(k.b-6,0,100);k.tough=1;toast(`${k.n} goes to ${his} room. Bond -6`)}};
MFN.lf_end=async()=>{const L=lfL(),p=L.p;if(!p)return;const m=p.mem[0];await ask('It’s over',`<p>${esc(p.n)} sits you down. ${m?'“'+esc(m[1])+' And that wasn’t the only time.”':'“I can’t keep coming second.”'}</p><p>${L.m?'The lawyers get involved. Half of everything goes with them'+(L.kids.length?', and the kids split their time.':'.'):'They’re done.'}</p>`,['Okay']);lfEnd()};
/* a new team means a new city, and your partner gets a say */
async function lfMove(){const L=lfL(),p=L.p,from=TEAMS[L.tm],to=team(S.team);L.tm=S.team;if(!p||!from||from.city===to.city)return;
 if(L.prom){await ask('You promised',`<p>You told ${esc(p.n)} the last move was the last move. Now it’s ${esc(to.city)}.</p><p>“I meant it when I said I wouldn’t do this again.”</p>`,['Okay']);lfEnd();return}
 const good=p.h>=60&&(p.w==='city'?to.stage==='pro':p.w!=='home'&&p.w!=='career');
 if(good){lfH(3);await ask('A new city',`<p>${esc(p.n)} is already looking at houses in ${esc(to.city)}. “New city, new restaurants. Let’s go.”</p>`,['Start packing']);return}
 const opts=[{t:'Move together',d:p.w==='home'||p.w==='career'?'They’ll do it, but they’ll remember':'They’ll come'},{t:'Long distance',d:'They stay. You need more family time'}];if(p.h<35)opts.push({t:'Promise it’s the last move',d:'Break it and they’re gone'});
 const i=await ask('Another move',`<p>${esc(to.city)}. ${esc(p.n)} reads the news on their phone and doesn’t look up.</p><p class="mut">${esc(LF_WANT[p.w])}.</p>`,opts);
 if(i===0){lfH(p.w==='home'||p.w==='career'?-10:-3);lfMem('You moved them to '+to.city+'.');L.ld=0}else if(i===1){L.ld=1;toast('Long distance. Make time for them')}else{L.prom=1;lfH(6);lfMem('You promised '+to.city+' was the last move.')}}
MFN.lf_move=async()=>{await lfMove()};
/* new seasons: costs come due, kids get older, babies due over the summer arrive */
const LnsF=newSeason;
newSeason=function(){LnsF();try{if(!S||!S.life||!lfOn())return;const L=lfL(),c=lfCost();if(c)lfCash(Math.max(0,lfCash()-c));if(L.preg){L.preg=0;lfQ('lf_born')}
 if(L.tm!==S.team)lfQ('lf_move');
 L.kids.forEach((k,i)=>{const a=kidAge(k);for(const[ag,m]of[[1,'walk'],[5,'school'],[14,'teen']])if(a===ag&&!k.ms.includes(m))lfQ('lf_mile',[i,m])})}catch(e){console.error(e)}};
MFN.lf_mile=async a=>{const L=lfL(),k=L.kids[a&&a[0]],m=a&&a[1];if(!k||k.ms.includes(m))return;k.ms.push(m);const[he,him,his]=kidP(k),He=lfCap(he);
 if(m==='walk'){const i=await ask('First steps',`<p>${esc(k.n)} took ${his} first steps today. You were at practice and saw it on video.</p>`,[{t:'Watch it ten times',d:'Then call home'},{t:isCo()?'Leave practice early, go home':'Skip the extra lifting, go home',d:isCo()?'The athletic director notices':'Coach notices'}]);if(i===1){lfTrust(-2);k.b=cl(k.b+8,0,100)}else k.b=cl(k.b+2,0,100)}
 else if(m==='school'){const i=await ask('First day of school',`<p>${esc(k.n)} starts kindergarten tomorrow at 8. Team breakfast is at 7:30.</p>`,[{t:'Walk '+him+' in',d:'Late to breakfast'},{t:'Team breakfast',d:'Send a video'}]);if(i===0){lfTrust(-2);k.b=cl(k.b+9,0,100)}else{k.b=cl(k.b-5,0,100);k.ms.push('missed '+his+' first day of school')}}
 else if(m==='teen'&&k.g==='f'){const i=await ask(k.n+' is 14',`<p>${esc(k.n)} has been charting your plays from the stands for years. Today ${he} asked if ${he} could help out at practice. Girls don’t play here, but nobody said anything about coaching.</p>`,[{t:'Give '+him+' a clipboard',d:'Bond up. '+He+'’ll know the game cold'},{t:'Not yet',d:He+'’ll find something else'}]);if(i===0){k.b=cl(k.b+10,0,100);k.i='coaching';k.tr=(k.tr||0)+2;toast(k.n+' is at practice before you are')}else{k.b=cl(k.b-8,0,100)}}
 else if(m==='teen'){if(k.i!=='football'){const i=await ask(k.n+' is 14',`<p>${esc(k.n)} doesn’t want to play football. ${He} wants to do ${esc(k.i)}. It took ${him} a week to work up the nerve to tell you.</p>`,[{t:'Support it',d:'Bond up'},{t:'Push football',d:He+'’ll play, but resent it'}]);if(i===0){k.b=cl(k.b+12,0,100);toast(k.n+' hugs you for the first time in a year')}else{k.b=cl(k.b-15,0,100);k.i='football';k.res=1}}
  else{const i=await ask(k.n+' is 14',`<p>${esc(k.n)} wants to play football, and wants to be better than you. ${He} asks if you’ll train ${him}.</p>`,[{t:'Every morning at 6',d:'Bond up, and a head start'},{t:'Let the coaches handle it',d:'No pressure from you'}]);if(i===0){k.b=cl(k.b+8,0,100);k.tr+=3}}}};
/* late in a career, the kitchen-table talk */
const LpcF=OFF.prochoice;OFF.prochoice=async function(){try{const L=S.life&&lfL();if(L&&L.p&&S.age>=31&&L.ask!==S.season&&(L.kids.length||L.p.h<55)){L.ask=S.season;const p=L.p,tight=(S.cash||0)<L.kids.length*400000;
 const i=await ask('The kitchen table',`<p>${esc(p.n)} waits until the house is quiet. “You’re ${S.age}. Some mornings you can’t get out of bed. ${L.kids.length?'The kids want their '+(isF()?'mom':'dad')+' home.':'I want you home.'} Is it time?”</p>${tight?`<p class="mut">With ${L.kids.length} kid${L.kids.length>1?'s':''} and ${money(S.cash||0)} in the bank, money is part of this too.</p>`:''}`,[{t:'Retire. For them.',d:'Go out on your own terms'},{t:'One more year',d:p.n+' won’t forget it'}]);
 if(i===0){L.retFam=1;lfH(15);S.con.yrs--;return'retire'}lfH(-12);lfMem('One more year. You said that last year too.')}}catch(e){console.error(e)}return LpcF.apply(this,arguments)};
/* how the story ends at home */
const LrtF=OFF.retire;OFF.retire=async function(){const r=await LrtF.apply(this,arguments);try{const L=S.life&&lfL();if(L&&(L.p||L.kids.length||L.ex)){const h=L.p?L.p.h:0,kb=L.kids.length?L.kids.reduce((a,k)=>a+k.b,0)/L.kids.length:null;
 const t=L.p&&h>=70&&(kb==null||kb>=60)?`${esc(L.p.n)}${L.kids.length?' and the kids are':' is'} in the front row at your last press conference. ${L.retFam?'You walked away for them, and they know it.':'They gave up a lot for this. You thank them first.'}`:L.p&&h>=40?`${esc(L.p.n)} is there. It wasn’t always easy. Now there’s time to fix what football wore down.`:L.p?`${esc(L.p.n)} watches from home. There’s a lot of quiet in the house now.`:`You go home to an empty house.${L.ex?' '+esc(L.ex)+' sends a text: “Proud of you.”':''}`;
 const kt=L.kids.length?`<p style="margin-top:10px">${L.kids.map(k=>esc(k.n)+(k.b>=70?' can’t stop smiling':k.b>=40?' gives you a long hug':' says “congrats” and goes back to '+kidP(k)[2]+' phone')).join('. ')}.</p>`:'';
 await ask('Home',`<p>${t}</p>${kt}`,['Close the book'])}}catch(e){console.error(e)}return r};
/* wire the buttons and add a jump link on the Player tab */
const LhubF=hub;
hub=function(){LhubF();try{if(!mP()||tab!=='player')return;const p=document.getElementById('lifep');if(!p)return;p.querySelectorAll('[data-lf]').forEach(b=>b.onclick=()=>lfDo(b.dataset.lf));
 p.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.tb.split(':'),L=lfL(),tot=LF_TB.reduce((a,x)=>a+L.tb[x[0]],0),n=L.tb[k]+ +v;if(n<0||n>6||+v>0&&tot>=10)return;L.tb[k]=n;Snd.play('tap');save();const y=scrollY;hub();scrollTo(0,y)});
 const ph=document.querySelector('#view .pad>header.ph');if(ph&&!ph.querySelector('.lfgo')){const b=document.createElement('button');b.className='tcgo lfgo';const L=lfL();b.innerHTML=`<svg class="tci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="#f2c14e"/></svg><span>Your life${L.kids.length?' · '+L.kids.length+(L.kids.length>1?' kids':' kid'):L.m?' · Married':L.p?' · Dating':''}</span>`;b.onclick=()=>{Snd.play('tap');document.getElementById('lifep').scrollIntoView({behavior:'smooth',block:'start'})};const tc=ph.querySelector('.tcgo');tc?tc.after(b):(ph.querySelector('.row')||ph).append(b)}}catch(e){console.error(e)}};

/* ---- head coaches: the same family, run through the coaching week ---- */
const LcaF=coachAdvance;coachAdvance=function(){if(!isCo()||S.asst||!S.life||!S.sea||S.sea.over)return LcaF.apply(this,arguments);const L=lfL(),e=lfEdge()*30+(L.tb.film-2)*.5,id=S.team;S.rats[id]=(S.rats[id]??rat(id))+e;let out;try{out=LcaF.apply(this,arguments)}finally{S.rats[id]-=e}lfTick();return out};
function vLife(){const L=lfL(),t=team(S.team),n=L.kids.length;return`<header class="ph"><h1>Your family</h1><p>${L.p?(L.m?'Married to ':'Dating ')+esc(L.p.n):L.div?'Divorced':'Single'}${n?', '+n+(n>1?' kids':' kid'):''}. The job takes everything if you let it.</p></header>${lifeHTML()}`}
/* the Family tab binds its buttons */
const LchF=coachHub;coachHub=function(){LchF.apply(this,arguments);try{if(!S||S.mode!=='coach'||S.ret||S.os||S.asst||ctab!=='life')return;lfBind()}catch(e){console.error(e)}};
function lfBind(){const p=document.getElementById('lifep');if(!p)return;p.querySelectorAll('[data-lf]').forEach(b=>b.onclick=()=>lfDo(b.dataset.lf));p.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.tb.split(':'),L=lfL(),tot=lfTB().reduce((a,x)=>a+L.tb[x[0]],0),n=L.tb[k]+ +v;if(n<0||n>6||+v>0&&tot>=10)return;L.tb[k]=n;Snd.play('tap');save();const vw=document.getElementById('view'),y=vw?vw.scrollTop:0;lfRe();const v2=document.getElementById('view');if(v2)v2.scrollTop=y})}
/* assistants: the family panel on the staff page, and a season of it in one click */
const LahF=asstHub;asstHub=function(){LahF.apply(this,arguments);try{const pad=document.querySelector('#view .pad');if(pad&&S.asst&&!document.getElementById('lifep')){pad.insertAdjacentHTML('beforeend',lifeHTML());lfBind()}}catch(e){console.error(e)}};
const LasF=asstSeason;asstSeason=async function(){const r=await LasF.apply(this,arguments);try{if(!S.life)return r;const L=lfL();for(let k=0;k<12;k++){lfTick();if(S.cq&&S.cq.length)break}const q=(S.cq||[]).splice(0);for(const x of q.slice(0,2))if(MFN[x.fn])await MFN[x.fn](x.a);save();asstHub()}catch(e){console.error(e)}return r};
