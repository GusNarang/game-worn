/* Legacy: rivalry trophies, the morning paper, named bowls, NCAA heat, the coaching tree,
   the transfer portal and trades, a career card you can save, and playing as your kid.
   Hooks into the other files by wrapping their functions, like extra.js. */
const isCo=()=>!!S&&S.mode==='coach';
const hsh2=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const pickH=(a,s)=>a[hsh2(s)%a.length];
const lastN=n=>{const p=String(n).trim().split(/\s+/);return p.length>1?p[p.length-1]:p[0]};
const firstN=n=>String(n).trim().split(/\s+/)[0];
const meAge=()=>isCo()?(S.age||40)+(S.hc&&S.hc.yrs||0):S.age;
const meFace=()=>{const t=team(S.team);return FACE.url(S.name+'|me'+(S.look&&S.look.v||''),{p:t.p,s:t.s,age:meAge(),coach:isCo(),look:S.look||null})};

/* ================= rivalry trophies ================= */
/* every high school without a rival gets one, so the trophy game happens every fall */
(()=>{const has=i=>RIV.some(r=>r.includes(i)),l=HS_IDS.filter(i=>!has(i)).sort((a,b)=>hsh2(a+'r')-hsh2(b+'r'));for(let i=0;i+1<l.length;i+=2)RIV.push([l[i],l[i+1]])})();
const TRN={'ind pur':'Old Oaken Bucket','minn wis':'Paul Bunyan’s Axe','nd usc':'Jeweled Shillelagh','wash wsu':'Apple Cup','mich msu':'Paul Bunyan Trophy','iowa isu':'Cy-Hawk Trophy','ucla usc':'Victory Bell','cal stan':'Stanford Axe','ill nw':'Land of Lincoln Trophy','army navy':'Commander-in-Chief’s Trophy','ore orst':'Platypus Trophy','byu utah':'Beehive Boot','ariz asu':'Territorial Cup','fla fsu':'Florida Cup','pitt wvu':'Backyard Brawl Trophy','pitt psu':'Keystone Cup','ou tex':'Golden Hat','okst ou':'Bedlam Bell','duke unc':'Victory Bell','miss msst':'Golden Egg','gt uga':'Governor’s Cup','lou uk':'Governor’s Cup','uva vt':'Commonwealth Cup','lsu ala':'Magnolia Trophy','fla uga':'Okefenokee Oar','ala aub':'Iron Bowl Trophy','mich osu':'The Game Trophy','ksu ku':'Sunflower Trophy','clem scar':'Palmetto Trophy','tamu tex':'Lone Star Trophy','fsu mia':'Sunshine Cup','ore wash':'Northwest Cup','ncst unc':'Tobacco Road Trophy'};
const T_ADJ=['Old','Iron','Golden','Silver','Brass','Steel','Copper','Bronze','River','Hilltop','Victory','Coal Country','Rust Belt','Three Rivers','Valley'],T_NOUN=['Bell','Bucket','Lantern','Anvil','Helmet','Spike','Shovel','Boot','Kettle','Megaphone','Cup','Shield','Hammer','Pickaxe','Mailbox','Rail'];
const tKey=(a,b)=>[a,b].sort().join(' ');
const tName=(a,b)=>{const k=tKey(a,b);if(TRN[a+' '+b]||TRN[b+' '+a])return TRN[a+' '+b]||TRN[b+' '+a];return(TEAMS[a].stage==='pro'?'':'The ')+pickH(T_ADJ,k)+' '+pickH(T_NOUN,k+'n')};
const tState=(a,b)=>{const k=tKey(a,b),R=S.rt=S.rt||{};return R[k]=R[k]||{h:pickH([a,b].sort(),k+'h'),w:{},n:0}};
/* a trophy game is over: who has it now */
function tGame(me,o,us,them){const st=tState(me,o),win=us>them?me:o,was=st.h,nm=tName(me,o);st.w[win]=(st.w[win]||0)+1;st.n=was===win?st.n+1:1;st.h=win;st.s=S.season;
 if(win===me){trophy(nm);if(!isCo())feed('Rivalry Week',team(me).name+(was===me?' keep the ':' take back the ')+nm+'.')}
 return{nm,kept:was===win,win,me:win===me,n:st.n,ser:[st.w[me]||0,st.w[o]||0]}}
function caseHTML(){if(!S.team)return'';const me=S.team,l=RIV.filter(r=>r.includes(me));if(!l.length)return'';
 return`<section class="sec"><h2>Rivalry trophies</h2><div class="list">${l.map(r=>{const o=r[0]===me?r[1]:r[0],st=(S.rt||{})[tKey(me,o)],h=st&&st.h;return`<div>${helmet(team(o),30)}<span><b>${esc(tName(me,o))}</b><br><span class="mut">Against ${esc(team(o).name)}. ${st?`You’re ${st.w[me]||0}-${st.w[o]||0} in the series.`:'Not played for yet.'}</span></span><b class="end ${h===me?'own':''}">${!st?'':h===me?'In your trophy case':'They have it'}</b></div>`}).join('')}</div></section>`}

/* ================= named bowls ================= */
const BOWLS=['Citrus Bowl','Gator Bowl','Alamo Bowl','Holiday Bowl','Las Vegas Bowl','Music City Bowl','Sun Bowl','Pinstripe Bowl','Liberty Bowl','Independence Bowl','Armed Forces Bowl','Birmingham Bowl','Fenway Bowl','Steel City Bowl'];
const CFPB={2:['Rose Bowl','Sugar Bowl','Orange Bowl','Fiesta Bowl'],3:['Cotton Bowl','Peach Bowl']};
/* better teams get the better bowls */
function bowlNm(){const s=S.sea,p=s&&s.post;if(!p)return'Bowl game';if(!s.bn){const field=(p.seeds||[[]])[0]||[],l=poll().filter(i=>!field.includes(i)&&s.rec[i]&&s.rec[i][0]>=6),k=Math.max(0,l.indexOf(S.team)),tier=Math.min(BOWLS.length-1,Math.floor(k/2.2));s.bn=BOWLS[cl(tier+(hsh2(S.season+S.team)%3)-1,0,BOWLS.length-1)]}return s.bn}
const cfpNm=r=>{if(S.stage!=='col'||!CFPB[r])return'';const s=S.sea;s.cfp=s.cfp||{};if(!s.cfp[r])s.cfp[r]=pickH(CFPB[r],S.season+'|'+S.team+'|'+r);return', '+s.cfp[r]};

/* ================= the morning paper ================= */
const PAPERS={hs:['The Valley Dispatch','The Tri-County Herald','The Allegheny Courier'],col:['The Campus Ledger','The Saturday Standard','The Gridiron Gazette'],pro:['The Sunday Courier','The Morning Line','The Daily Blitz']};
const paperName=(st,t)=>pickH(PAPERS[st]||PAPERS.hs,t);
const Q_WIN=['We just kept swinging.','That one’s for the town.','Nobody in that locker room blinked.','We heard what people said all week.','Proud of these guys. That’s all.'],Q_LOSS=['That one stings. It should.','We’ll learn from it. We have to.','Credit to them. They were better tonight.','Nobody’s hanging their head in there.'];
let npId=Date.now()%1e6;
/* one of your games just ended. Big ones make the front page */
function newsGame(me,o,us,them,post){if(!S||S.retired||S.ret||!TEAMS[o])return;const won=us>them,t=team(me),ot=team(o),nk=t.nick,onk=ot.nick,cm=isCo(),margin=Math.abs(us-them);
 const g=!cm&&S.sea.games.length?S.sea.games[S.sea.games.length-1]:null,mine=g&&g.opp===o&&g.us===us&&g.them===them?g:null,gr=mine&&mine.gr,ln=lastN(S.name);
 const rv=!post&&isRiv(me,o)?tGame(me,o,us,them):null,upset=won&&rat(o)>=rat(me)+3,blow=margin>=24,open=!post&&S.sea.wk===0,big=gr>=90,tree=cm&&treeOf(o);
 if(tree)tree.h2h[won?0:1]++;
 if(!(rv||post||upset||blow||big||tree||open))return;
 let h,d;const pn=post&&post.nm,fin=post&&post.fin;
 if(fin&&won)h=pickOf([nk+' are champions',nk+' win it all','Champions']);
 else if(fin)h=pickOf([onk+' spoil the dream',onk+' win the title']);
 else if(rv)h=rv.me?(rv.kept?(rv.n>=3?nk+' keep the '+rv.nm.replace(/^The /,'')+', '+rv.n+' straight':'The '+rv.nm.replace(/^The /,'')+' stays home'):'The '+rv.nm.replace(/^The /,'')+' comes home'):(rv.kept?onk+' keep the '+rv.nm.replace(/^The /,''):onk+' take the '+rv.nm.replace(/^The /,''));
 else if(post&&post.r===0&&S.stage==='col')h=won?nk+' win the '+TEAMS[me].conf:onk+' take the '+TEAMS[me].conf+' title';
 else if(post&&won)h=/Bowl/.test(pn)&&!/Playoff|National/.test(pn)?nk+' win the '+pn:pickOf([nk+' advance','On to the next one',nk+' survive and advance']);
 else if(post)h=pickOf(['Season ends for '+nk,onk+' end '+nk+' run']);
 else if(tree)h=won?'The teacher wins this one':'The student beats the teacher';
 else if(big)h=pickOf([ln+' takes over','The '+ln+' show',ln+' runs wild']);
 else if(upset)h=pickOf(['Shocker: '+nk+' stun '+onk,nk+' pull the upset']);
 else if(blow)h=won?pickOf([nk+' roll',nk+' in a rout']):pickOf([onk+' rout '+nk,'A night to forget']);
 else h=won?pickOf(['Off and running',nk+' open with a win','A good start']):pickOf(['A rough start',nk+' drop the opener']);
 d=`${t.name} ${us}, ${ot.name} ${them}`;
 const b=[];
 if(rv){const tn=rv.nm.replace(/^The /,''),[a,c]=rv.ser;b.push(rv.me?(rv.kept?`The ${tn} isn’t going anywhere.`:`The ${tn} changes hands.`):`${ot.name} take the ${tn} home.`);b.push(a===c?`The series is tied ${a}-${c}.`:`${a>c?t.name:ot.name} lead the series ${Math.max(a,c)}-${Math.min(a,c)}.`)}
 if(tree)b.push(`${tree.n}, who used to run your ${tree.k==='oc'?'offense':'defense'}, is the head coach at ${ot.name}. You’re ${tree.h2h[0]}-${tree.h2h[1]} against him.`);
 if(!cm&&mine){if(gr!=null)b.push(gr>=75?`${S.name} was the best player on the field: ${statLine(mine.st)}.`:gr>=55?`${S.name} finished with ${statLine(mine.st)}.`:`A quiet night for ${S.name}.`);else b.push(`${S.name} didn’t play.`)}
 if(cm)b.push(`Coach ${lastN(S.hc.name)} is ${S.cr[0]}-${S.cr[1]} for his career.`);
 if(S.fam&&S.fam.length&&!cm)b.push(`The ${ln} name is back in this paper. ${S.fam[S.fam.length-1].n} made it there first.`);
 b.push('“'+pickOf(won?Q_WIN:Q_LOSS)+'”');
 const p={id:++npId,s:S.season,wk:pn||('Week '+(S.sea.wk+1)),st:S.stage,t:me,h,d,b:b.join(' '),cap:cm?S.hc.name+' after the game.':S.name+' after the game.',won};
 (S.papers=S.papers||[]).unshift(p);S.papers.length=Math.min(S.papers.length,40);
 if(cm){S.fpq=(S.fpq||[]).concat(p.id).slice(-2)}else{S.pops=(S.pops||[]).filter((x,i,a)=>x.fp==null||a.slice(i+1).filter(y=>y.fp!=null).length<1);popQ({fp:p.id})}}
function paperHTML(p){let img='';try{img=meFace()}catch(e){}const t=TEAMS[p.t]||team(S.team);
 return`<article class="np"><div class="np_t"><span>${esc(String(p.s))}</span><span>${esc(LV[p.st]||'')} football</span><span>50 cents</span></div><div class="np_m">${esc(paperName(p.st,p.t))}</div><div class="np_r"><span>${esc(p.wk)}</span><span>Final edition</span></div><h3 class="np_h">${esc(p.h)}</h3><p class="np_d">${esc(p.d)}</p><div class="np_b"><figure>${img?`<img src="${img}" alt="">`:helmet(t,110)}<figcaption>${esc(p.cap)}</figcaption></figure><p>${esc(p.b)}</p></div></article>`}
const showPaper=id=>{const p=(S.papers||[]).find(x=>x.id===id);if(p)return ask('The morning paper',paperHTML(p),['Fold it up'])};
function standHTML(){const L=S.papers||[];if(!L.length)return'';return`<section class="sec"><h2>Front pages</h2><div class="nps">${L.slice(0,16).map(p=>`<button class="npc" data-np="${p.id}"><small>${esc(paperName(p.st,p.t))}, ${esc(String(p.s))}</small><b>${esc(p.h)}</b><span>${esc(p.d)}</span></button>`).join('')}</div></section>`}
const bindStand=v=>v.addEventListener('click',e=>{const b=e.target.closest('[data-np]');if(b){e.stopPropagation();showPaper(+b.dataset.np)}});

/* every finished game with your team in it comes through here: regular season and postseason, both modes */
const Lrecord=record;
record=function(h,a,x,y,post){Lrecord(h,a,x,y,post);try{if(S&&!post&&(h===S.team||a===S.team)){const me=S.team,o=h===me?a:h;newsGame(me,o,h===me?x:y,h===me?y:x,null)}}catch(e){console.error(e)}};
const LadvPost=advPost;
advPost=function(res){const p=S.sea.post,r0=p.r,nm=S.mode==='coach'?cWeek():postName(),g=res.find(q=>q[0]===S.team||q[1]===S.team);LadvPost(res);
 try{if(g){const me=S.team,o=g[0]===me?g[1]:g[0],us=g[0]===me?g[2]:g[3],them=g[0]===me?g[3]:g[2],fin=!!p.champ&&(p.champ===me||p.champ===o);newsGame(me,o,us,them,{nm,fin,r:r0})}}catch(e){console.error(e)}};

/* ================= NCAA heat (coaching in college) ================= */
const NCE=[
 {t:'A booster wants to help',b:'One of your biggest donors pulls you aside. He can “take care of” your top recruit’s family. Nobody has to know.',o:[['Let him handle it','Better odds on signing day. Real trouble if anyone looks',{h:3.5,rb:.1}],['Tell him no','He leaves unhappy',{}],['Report it to compliance','The athletic director is grateful. The donor isn’t',{h:-1.5,bank:-150000}]]},
 {t:'Extra practice',b:'Your staff wants a few more hours on the field this week than the rules allow. The team needs it.',o:[['Run the extra practice','Your team gets a little better this season',{h:2,boost:1}],['Follow the rules','No risk',{}]]},
 {t:'A grade problem',b:'One of your starters is failing a class and is about to be ineligible. A tutor offers to “finish” his final paper.',o:[['Let the tutor do it','He stays eligible',{h:4}],['Pay for real tutoring','Costs money. He barely passes',{bank:-60000}],['Sit him','The locker room notices',{boost:-.8,mor:-4}]]},
 {t:'Free cars',b:'A local dealership has been handing your players free cars. Everybody in town knows.',o:[['Look the other way','The locker room loves it',{h:2.5,mor:5}],['Shut it down','Some players are mad at you',{mor:-5}]]},
 {t:'The dead period',b:'It’s a dead period, so no contact with recruits. An assistant wants to text a five-star anyway.',o:[['Let him text','A little help on signing day',{h:1.5,rb:.05}],['Wait','No risk',{}]]},
 {t:'An envelope on a visit',b:'A recruit’s uncle says the kid will sign today if “the trip home is covered.” He means cash.',o:[['Cover it','Better odds on signing day',{h:3,rb:.08}],['Walk away','You might lose the kid',{}]]}];
const ncOn=()=>isCo()&&S.stage==='col';
const NC=()=>S.nc=S.nc||{h:0,rb:0,rc:0,boost:0,ban:0,seen:[]};
const heatW=h=>h<2?'Clean':h<5?'Some whispers':h<9?'People are asking questions':'The NCAA is circling';
const banned=()=>isCo()&&S.stage==='col'&&S.nc&&S.nc.ban===S.season;
async function ncEvent(k){const e=NCE[k],i=await ask(e.t,'<p>'+esc(e.b)+'</p>',e.o.map(o=>({t:o[0],d:o[1]}))),f=e.o[i][2],n=NC();
 n.h=Math.max(0,n.h+(f.h||0));n.rb+=f.rb||0;n.boost+=f.boost||0;if(f.bank)prog().bank+=f.bank;if(f.mor)S.hc.mor=cl(S.hc.mor+f.mor,0,100);if(f.boost){reRate()}save();if(f.h>0)toast('NCAA heat: '+heatW(n.h).toLowerCase())}
const LteamWeek=teamWeek;
teamWeek=function(){LteamWeek();if(ncOn()&&!S.sea.post&&S.ncq==null&&Math.random()<.09){const n=NC(),l=NCE.map((_,i)=>i).filter(i=>!n.seen.includes(i));if(l.length){const k=pickOf(l);n.seen.push(k);if(n.seen.length>=NCE.length)n.seen=[];S.ncq=k}}};
const LstaffB=staffB;
staffB=function(){return LstaffB()+(S&&S.nc&&S.mode==='coach'&&S.stage==='col'?(S.nc.boost||0)-(S.nc.pen===S.season?2.5:0):0)};
/* the investigation, decided when the season is graded */
function ncReview(){const n=S.nc;if(!n||S.stage!=='col')return null;let out=null;const H=S.hc;
 if(n.h>=3&&Math.random()<Math.min(.85,n.h*.05)){const h=n.h;
  if(h<6){H.sec-=5;out={t:'A letter from the NCAA',b:'They have questions. Your lawyers answered them. Nothing happened, this time, but they’ll be watching.'}}
  else if(h<10){H.sec-=10;H.rep=cl(H.rep-5,1,100);n.rc=.08;out={t:'Probation',b:'Two years of probation and fewer official visits. Your odds on signing day drop this year.'}}
  else if(h<15){H.sec-=18;H.rep=cl(H.rep-9,1,100);n.rc=.12;n.ban=S.season+1;n.pen=S.season+1;n.vac=1;out={t:'Postseason ban',b:'No postseason next year, scholarship cuts, and this season’s wins are vacated. The banner comes down.'}}
  else{H.sec=-60;H.ten=Math.max(H.ten,2);H.rep=cl(H.rep-15,1,100);n.vac=1;out={t:'Show-cause order',b:'The NCAA found you knew. Your school has no choice. This season’s wins are vacated, and you’re out.'}}
  n.h*=.3}else n.h*=.75;
 n.boost=0;return out}
function ncHTML(){if(!ncOn())return'';const n=NC();return`<section class="sec"><h2>Compliance</h2><div class="mtrs">${meter('NCAA heat',cl(n.h*7,2,100),heatW(n.h))}</div><p class="mut">${banned()?'<b class="no">Postseason ban this year.</b> ':''}Shortcuts help now and can cost you later. The more heat, the better the odds of an investigation when the season is graded.</p></section>`}
/* seedings and bowls skip a banned team */
const LseedGroups=seedGroups;
seedGroups=function(){if(banned())return[poll().filter(i=>i!==S.team).slice(0,12)];return LseedGroups()};
const LstartPost=startPost;
startPost=function(){LstartPost();if(banned()){const p=S.sea.post;if(p.conf&&p.pairs)p.pairs=p.pairs.map(pr=>{if(!pr.includes(S.team))return pr;const l=tbl(COLLEGE_RAW[TEAMS[S.team].conf].map(r=>r[0])).filter(i=>i!==S.team);return[l[0],l[1]]})}};
const LsetPairs=setPairs;
setPairs=function(){LsetPairs();const p=S.sea.post;if(banned()&&p.bowl&&p.bowl.includes(S.team)){p.pairs=p.pairs.filter(g=>g!==p.bowl&&!g.includes(S.team));delete p.bowl}};
/* signing day odds move with boosters and probation */
const LosBoard=osBoard;
osBoard=function(){const o=S.os;LosBoard();if(o&&o.bd&&!o.ncA&&S.nc){o.ncA=1;const d=(S.nc.rb||0)-(S.nc.rc||0);S.nc.rb=0;S.nc.rc=0;if(d){[...o.bd,...(o.pt||[])].forEach(p=>p.c=cl(p.c+d,.02,.9));save();LosBoard();toast(d>0?'Your boosters have been busy':'Probation: fewer visits')}}};

/* ================= coaching tree ================= */
const treeOf=o=>(S.tree||[]).find(m=>m.t===o);
const stMid={};['hs','col','pro'].forEach(st=>{const l=st==='hs'?HS_IDS:st==='col'?COL_IDS:PRO_IDS;stMid[st]=l.reduce((s,i)=>s+TEAMS[i].rat,0)/l.length});
function treeYear(){const T=S.tree||[];if(!T.length)return;const P=S.sea.post;
 for(const m of T){if(!m.t||m.s>=S.season)continue;const st=TEAMS[m.t].stage,n=st==='hs'?10:st==='col'?12:17,r=S.sea.rec[m.t];let w,l;
  if(r){w=r[0];l=r[1]}else{w=cl(Math.round(n*(.5+(rat(m.t)-stMid[st])/36)+gs()*1.6),0,n);l=n-w}
  m.w+=w;m.l+=l;m.yrs=(m.yrs||0)+1;m.age++;const champ=P&&P.champ===m.t||!r&&rat(m.t)>stMid[st]+12&&Math.random()<.08;if(champ){m.c++;S.hc.hof+=2;S.news.push(m.n+', from your coaching tree, just won a championship at '+TEAMS[m.t].name+'.')}
  if(w>l)S.hc.hof+=.25;const wp=w/Math.max(1,w+l);
  if(m.age>=68){m.end='Retired after '+m.yrs+' seasons as a head coach';m.t=null}
  else if(wp>=.72&&Math.random()<.3){const l2=(st==='hs'?COL_IDS:st==='col'?[...COL_IDS,...PRO_IDS]:PRO_IDS).filter(i=>i!==m.t&&i!==S.team&&rat(i)>rat(m.t)+2&&!treeOf(i));if(l2.length){const to=pickOf(l2);S.news.push(m.n+' leaves '+TEAMS[m.t].name+' for the '+TEAMS[to].name+' job.');m.stops=(m.stops||[]).concat(m.t);m.t=to}}
  else if(wp<=.3&&m.yrs>=2&&Math.random()<.4){m.end='Fired by '+TEAMS[m.t].name;m.stops=(m.stops||[]).concat(m.t);m.t=null}}}
function treeAdd(o){const c=S.hc.co||{};
 /* winning programs lose assistants: one more chance someone gets a head job */
 for(const k of['oc','dc']){const q=c[k];if(q&&q.lv>=3&&(o.d>=0||o.champ)&&Math.random()<.12){const st=S.stage,to=pickOf((st==='hs'?HS_IDS:st==='col'?COL_IDS:[...COL_IDS,...PRO_IDS]).filter(i=>i!==S.team));o.cogo=o.cogo||[];o.cogo.push({...q,w:'Hired as head coach at '+TEAMS[to].name});c[k]=null}}
 for(const q of o.cogo||[]){const m=/^Hired as head coach at (.+)$/.exec(q.w||'');if(!m)continue;const id=Object.keys(TEAMS).find(i=>TEAMS[i].name===m[1]);if(!id||treeOf(id))continue;(S.tree=S.tree||[]).push({n:q.n,i:q.i,k:q.k,age:q.age,t:id,from:S.team,s:S.season,w:0,l:0,c:0,yrs:0,h2h:[0,0]});S.news.push(q.n+' takes the head job at '+TEAMS[id].name+'. Your coaching tree grows.')}}
function treeHTML(){const T=S.tree||[];return`<section class="sec"><h2>Coaching tree</h2>${T.length?`<p class="mut">Your assistants who became head coaches. Their wins add to your legacy.</p><div class="prs">${T.map(m=>prow({n:m.n,i:m.i,k:m.k,age:m.age},`${m.t?'Head coach, '+esc(TEAMS[m.t].name):esc(m.end||'Out of coaching')}. ${m.w}-${m.l}${m.c?', '+m.c+' title'+(m.c>1?'s':''):''}<br><span class="mut">Was your ${m.k==='oc'?'offensive':'defensive'} coordinator at ${esc(TEAMS[m.from].name)}${m.h2h[0]+m.h2h[1]?'. You’re '+m.h2h[0]+'-'+m.h2h[1]+' against him':''}</span>`,'',{t:m.t||m.from})).join('')}</div>`:'<p class="mut">When one of your coordinators gets hired as a head coach somewhere, your coaching tree starts. Win, and people will want your assistants.</p>'}</section>`}

/* the year-end grade runs the investigation, the tree, and resets the season's extras */
const LgradeYear3=gradeYear;
gradeYear=function(){let nc=null;try{treeYear();nc=ncReview()}catch(e){console.error(e)}const o=LgradeYear3();const os=o||S.os;
 try{treeAdd(os);if(nc){os.nc=nc;if(S.nc.vac){S.nc.vac=0;const h=S.hc.hist[0];if(h&&!h.v){h.v=1;S.cr[0]=Math.max(0,S.cr[0]-h.w)}}}}catch(e){console.error(e)}return o};
const LosReview=osReview;
osReview=function(){LosReview();const o=S.os,p=document.querySelector('#view .pad');if(!p)return;let x='';
 if(o.nc)x+=`<section class="sec ncw"><h2>${esc(o.nc.t)}</h2><p>${esc(o.nc.b)}</p></section>`;
 if(x)p.querySelector('.ph').insertAdjacentHTML('afterend',x)};

/* ================= coach hub: trophy talk, tree games, papers, NCAA calls ================= */
let lgBusy=0;
const LcoachHub=coachHub;
coachHub=function(){LcoachHub();if(!S||S.mode!=='coach'||S.ret||S.os)return;const v=$('#view');
 try{const mine=cGames().find(g=>g.includes(S.team));if(ctab==='games'&&mine&&!S.sea.over){const o=mine[0]===S.team?mine[1]:mine[0],inf=document.querySelector('.hero .inf');if(inf){const rv=document.querySelector('.hero .riv');if(rv&&isRiv(S.team,o))rv.textContent='For the '+tName(S.team,o).replace(/^The /,'');const m=treeOf(o);if(m)inf.insertAdjacentHTML('beforeend',`<p class="trl">Their head coach, ${esc(m.n)}, used to run your ${m.k==='oc'?'offense':'defense'}.</p>`);if(banned()&&S.sea.post==null)inf.insertAdjacentHTML('beforeend','<p class="trl">Postseason ban. These games are for pride.</p>')}}}catch(e){}
 if(ctab==='log'&&v){v.querySelector('.pad').insertAdjacentHTML('beforeend',standHTML()+`<div class="row"><button class="alt" id="ccard">Make your career card</button></div>`);bindStand(v);$('#ccard').onclick=careerCard}
 if(ctab==='prog'&&v){v.querySelector('.pad').insertAdjacentHTML('beforeend',caseHTML()+ncHTML())}
 if(ctab==='games'&&!lgBusy&&!modal.innerHTML&&!S.pop){
  if(S.fpq&&S.fpq.length){lgBusy=1;setTimeout(async()=>{const id=S.fpq.shift();save();await showPaper(id);lgBusy=0;coachHub()},150)}
  else if(S.ncq!=null&&!S.sea.over){lgBusy=1;setTimeout(async()=>{const k=S.ncq;S.ncq=null;save();await ncEvent(k);lgBusy=0;coachHub()},150)}}};
const LcoachRetired=coachRetired;
coachRetired=function(){LcoachRetired();const r=document.querySelector('.poster .row');if(r){r.insertAdjacentHTML('beforeend','<button class="alt" id="kid">Play as your kid</button><button class="alt" id="ccard">Career card</button>');$('#kid').onclick=legacyStart;$('#ccard').onclick=careerCard}};

/* ================= player hub ================= */
const Lhub3=hub;
hub=function(){Lhub3();if(!S||S.mode==='coach')return;try{if(tab==='week'&&!S.retired){const g=curGame(),rv=document.querySelector('.hero .riv');if(g&&rv&&isRiv(S.team,g.opp))rv.textContent='For the '+tName(S.team,g.opp).replace(/^The /,'')}}catch(e){}};
const LshowPop2=showPop;
showPop=async function(){if(!popBusy&&S&&S.pops&&S.pops[0]&&S.pops[0].fp!=null){const p=(S.papers||[]).find(x=>x.id===S.pops[0].fp);if(p)S.pops[0]={t:'The morning paper',b:paperHTML(p),ok:'Fold it up'};else S.pops.shift()}return LshowPop2()};
const LvSeason2=vSeason;
vSeason=function(v){LvSeason2(v);const p=v.querySelector('.pad');if(p)p.insertAdjacentHTML('beforeend',caseHTML())};
const LvStory=vStory;
vStory=function(v){LvStory(v);const p=v.querySelector('#st1 .pad');if(p){p.insertAdjacentHTML('beforeend',standHTML()+`<div class="row" style="margin-top:8px"><button class="alt" id="ccard">Make your career card</button></div>`);bindStand(v);$('#ccard').onclick=careerCard}
 const w=v.querySelector('#cch');if(w)w.insertAdjacentHTML('afterend','<button class="alt" id="kid">Play as your kid</button>');v.querySelector('#kid')?.addEventListener('click',legacyStart)};
const LvPlayer3=vPlayer;
vPlayer=function(v){LvPlayer3(v);const h=v.querySelector('.ph');if(!h||S.mode==='coach')return;const r=h.querySelector('.row:last-child');
 if(r&&r.querySelector('#edMe')){r.insertAdjacentHTML('beforeend','<button class="alt sm" id="ccard">Career card</button>');$('#ccard').onclick=careerCard}
 const f=S.fam&&S.fam[S.fam.length-1];if(f){const p=h.querySelector('p');if(p)p.insertAdjacentHTML('afterend',`<p class="fam_">${S.fam.length>=2?'Generation '+(S.fam.length+1)+'. ':'Second generation. '}Your ${f.m==='coach'?'parent coached':'parent played'} as ${esc(f.n)}${f.hof>=50?', a Hall of Famer':''}.</p>`)}};

/* ================= transfer portal and trades ================= */
OFF.portal=async function(){const v=ovr(),me=S.team,yr=S.year+1,need=i=>57+(rat(i)-55)*.28-(yr-1)*1.5,n=cl(Math.round((v-52)/5+S.fame/30+(avgG()-60)/12+R0(-1,1)),0,5);
 const pool=COL_IDS.filter(i=>i!==me&&v>=need(i)-7),l=shuf(pool).sort((a,b)=>rat(b)-rat(a)+gs()*6).slice(0,n).sort((a,b)=>rat(b)-rat(a));
 await ask('In the portal',`<p>Your name is in. There’s no taking it back quietly: your coaches know, and so do your teammates.</p><p class="mut">${l.length?l.length+(l.length>1?' schools are':' school is')+' calling.':'Your phone is quiet.'}</p>`,[l.length?'See who called':'Wait it out']);
 if(!l.length){S.coach=cl(S.coach-10,0,99);S.chem=cl(S.chem-8,0,99);feed('Portal Tracker',S.name+' withdraws from the portal and goes back to '+team(me).name+'.');await ask('Nobody called','<p>No real offers. You pull your name out and walk back into the same building. It’s awkward.</p><p class="mut">Coach trust and chemistry drop.</p>',['Back to work']);return'camp'}
 const nil=l.map(i=>Math.round(R0(15,70)*(1+S.fame/18)*(rat(i)/70))*1000),room=l.map(i=>{const m=v-need(i);return m>=3?'Starter on day one':m>=-2?'You’d compete for the job':'Backup to start'});
 const i=await ask('Who called','<p>Real offers. Every room already has somebody in it.</p>',[...l.map((x,j)=>({t:team(x).name,d:`${TEAMS[x].conf}, rated ${Math.round(rat(x))}${recS(x)?', went '+recS(x):''}. ${room[j]}. ${money(nil[j])} NIL deal`,i:helmet(team(x),42)})),{t:'Pull your name out',d:'Go back to '+team(me).name+'. Trust takes a hit'}]);
 if(i<l.length){const to=l[i];S.team=to;S.cash+=nil[i];S.coach=52;S.chem=38;S.role=null;(S.trans=S.trans||[]).push({f:me,t:to,s:S.season});feed('Portal Tracker',S.name+' transfers from '+team(me).name+' to '+team(to).name+'.');theme(team(to));Snd.play('td');save();hub();await ask('New colors',`<div class="row">${helmet(team(to),100)}<p style="flex:1">You’re a ${esc(team(to).nick)} now. ${room[i]==='Starter on day one'?'The job is yours to lose.':room[i]==='Backup to start'?'You’ll have to take the job from somebody.':'Camp decides who starts.'}</p></div>`,['Get to work'])}
 else{S.coach=cl(S.coach-6,0,99);S.chem=cl(S.chem-6,0,99);feed('Portal Tracker',S.name+' pulls out of the portal and stays at '+team(me).name+'.')}
 return'camp'};
const Lprochoice=OFF.prochoice;
OFF.prochoice=async function(){if(S.con&&S.con.yrs>1&&S.role&&S.role!=='Starter'&&S.age<33){const i=await ask('Ask for a trade?',`<p>You spent the year ${S.role==='Bench'?'inactive on game days':'stuck in a rotation'} in ${esc(team(S.team).name)}, with ${S.con.yrs-1} year${S.con.yrs-1>1?'s':''} left on your deal.</p>`,[{t:'Ask for a trade',d:'A weaker team might start you. Your coach won’t love it'},{t:'Stay and fight',d:'Earn it here'}]);
  if(i===0){if(Math.random()<.5+(ovr()-70)*.025){const from=S.team,l=PRO_IDS.filter(x=>x!==from).sort((a,b)=>rat(a)-rat(b)+gs()*5).slice(0,8),to=pickOf(l);S.team=to;S.coach=50;S.chem=40;S.role=null;(S.trans=S.trans||[]).push({f:from,t:to,s:S.season});feed('Transactions',S.name+' is traded from the '+team(from).name+' to the '+team(to).name+'.');theme(team(to));Snd.play('td');save();hub();await ask('Traded',`<div class="row">${helmet(team(to),100)}<p style="flex:1">The ${esc(team(to).name)} gave up a pick for you. Go make them look smart.</p></div>`,['Pack the car'])}
   else{S.coach=cl(S.coach-8,0,99);S.mor=cl(S.mor-8,10,99);feed('Transactions',S.name+' asks for a trade. The '+team(S.team).name+' say no.');await ask('Request denied','<p>Nobody offered enough. You’re staying, and everybody in the building knows you asked.</p>',['Fine'])}}}
 return Lprochoice()};

/* ================= career card ================= */
async function careerCard(){toast('Printing your card');const url=await cardURL();const nm=(S.mode==='coach'?S.hc.name:S.name).replace(/[^a-z0-9]+/gi,'-').toLowerCase();
 modal.innerHTML=`<div class="dlg cc" role="dialog" aria-modal="true" aria-label="Your career card"><h2>Your career card</h2><img src="${url}" alt="Career card for ${esc(S.mode==='coach'?S.hc.name:S.name)}"><div class="opts"><button class="hot" id="ccS"><span>Save the image</span></button><button id="ccX"><span>Close</span></button></div></div>`;
 modal.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ccS'){const a=document.createElement('a');a.href=url;a.download=nm+'-fourth-and-forever.png';document.body.appendChild(a);a.click();a.remove()}else if(b.id==='ccX'){modal.innerHTML='';modal.onclick=null}}}
async function cardURL(){const W=1080,H_=1440,cv=document.createElement('canvas');cv.width=W;cv.height=H_;const x=cv.getContext('2d'),t=team(S.team),cm=S.mode==='coach',P=t.p,Sc=t.s;
 try{await document.fonts.load('800 100px "Barlow Condensed"');await document.fonts.load('600 30px "Barlow"')}catch(e){}
 let g=x.createLinearGradient(0,0,W,H_);g.addColorStop(0,mixH(P,'#ffffff',.12));g.addColorStop(.55,P);g.addColorStop(1,mixH(P,'#000000',.55));x.fillStyle=g;x.fillRect(0,0,W,H_);
 x.save();x.globalAlpha=.12;x.fillStyle=Sc;for(let i=-H_;i<W;i+=90){x.beginPath();x.moveTo(i,0);x.lineTo(i+34,0);x.lineTo(i+34+H_,H_);x.lineTo(i+H_,H_);x.fill()}x.restore();
 x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,0,W,96);x.fillStyle=Sc;x.fillRect(0,96,W,8);
 const F=(w,s,f='Barlow Condensed')=>x.font=`${w} ${s}px "${f}", sans-serif`;
 x.fillStyle='#fff';F(800,46);x.textBaseline='middle';x.fillText('FOURTH & FOREVER',54,50);x.textAlign='right';F(600,30,'Barlow');x.fillText((cm?'Head coach':LV[S.stage]+' '+POS[S.pos].n.toLowerCase())+', '+S.season,W-54,50);x.textAlign='left';
 const im=new Image();im.src=meFace();try{await im.decode()}catch(e){}
 const fx=54,fy=150,fs=540;x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=40;x.shadowOffsetY=16;x.fillStyle=Sc;x.beginPath();x.roundRect(fx-10,fy-10,fs+20,fs+20,34);x.fill();x.restore();
 x.save();x.beginPath();x.roundRect(fx,fy,fs,fs,26);x.clip();x.drawImage(im,fx,fy,fs,fs);x.restore();
 const rx=fx+fs+50,tag=cm?'HC':'#'+S.num;x.fillStyle=Sc;F(800,tag.length>3?200:240);x.textBaseline='alphabetic';x.fillText(tag,rx,fy+230);
 x.fillStyle='#fff';F(600,34,'Barlow');const tl=cm?[t.name,(S.hc.yrs||0)+' seasons']:[POS[S.pos].n,t.name];tl.forEach((s,i)=>{x.fillText(s,rx,fy+300+i*48)});
 const lv=cm?cLegacy(S.hc.hof):hofT(S.hof);x.fillStyle='rgba(255,255,255,.75)';F(600,28,'Barlow');wrapT(x,lv,rx,fy+430,W-rx-50,36);
 const nm=(cm?S.hc.name:S.name).toUpperCase();x.fillStyle='#fff';let fsz=150;F(800,fsz);while(x.measureText(nm).width>W-108&&fsz>60){fsz-=6;F(800,fsz)}x.fillText(nm,54,fy+fs+40+fsz*.85);
 const sy=fy+fs+80+fsz;let boxes;
 if(cm){const H=S.hc,T_=S.tro.filter(z=>/champion$/i.test(z[0])).length,tm=new Set(H.hist.map(h=>h.t)).size||1;boxes=[[S.cr[0]+'-'+S.cr[1],'Record'],[S.cr[0]+S.cr[1]?Math.round(S.cr[0]/(S.cr[0]+S.cr[1])*100)+'%':'–','Win rate'],[T_,'Titles'],[tm,'Teams'],[(S.tree||[]).length,'Coaching tree'],[Math.round(H.hof),'Legacy']]}
 else{const tot={};['hs','col','pro'].forEach(k=>addStats(tot,S.career[k]||{}));const fl=FIELDS[S.pos].filter(f=>f[0]!=='pct'&&f[0]!=='ypc'&&f[0]!=='avg').slice(0,3);boxes=[...fl.map(f=>[statV(tot,f[0]),'Career '+f[1][0].toLowerCase()+f[1].slice(1)]),[ovr(),'Overall'],[S.tro.length,'Trophies'],[Math.round(S.hof),'Legacy']]}
 const bw=(W-108-40)/3,bh=120;boxes.slice(0,6).forEach((b,i)=>{const bx=54+(i%3)*(bw+20),by=sy+Math.floor(i/3)*(bh+20);x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.roundRect(bx,by,bw,bh,16);x.fill();x.fillStyle='#fff';F(800,62);x.fillText(String(b[0]),bx+24,by+70);x.fillStyle='rgba(255,255,255,.7)';F(600,24,'Barlow');x.fillText(b[1],bx+24,by+108)});
 const tr=[...new Set(S.tro.map(z=>z[0]))].slice(0,4),path=cm?[...new Set([...S.hc.hist.map(h=>h.t).reverse(),S.team])].map(i=>TEAMS[i].name):[...new Set([S.alma&&S.alma.hs,...(S.trans||[]).flatMap(z=>[z.f,z.t]),S.alma&&S.alma.col,S.team].filter(Boolean))].map(i=>TEAMS[i].name);
 let ly=sy+2*(bh+20)+44;x.fillStyle=Sc;F(800,34);if(tr.length){x.fillText('TROPHIES',54,ly);x.fillStyle='#fff';F(600,28,'Barlow');ly=wrapT(x,tr.join(' · '),54,ly+44,W-108,38)+70}
 x.fillStyle=Sc;F(800,34);x.fillText(cm?'SIDELINES':'THE ROAD',54,ly);x.fillStyle='#fff';F(600,28,'Barlow');wrapT(x,path.join('  →  ')||t.name,54,ly+44,W-108,38);
 if(S.fam&&S.fam.length){x.fillStyle=Sc;F(600,26,'Barlow');wrapT(x,'Generation '+(S.fam.length+1)+' of the '+lastN(S.fam[0].n)+' family',rx,fy+520,W-rx-50,32)}
 return cv.toDataURL('image/png')}
function wrapT(x,s,X,Y,w,lh){const ws=String(s).split(' ');let line='',y=Y;for(const word of ws){const t=line?line+' '+word:word;if(x.measureText(t).width>w&&line){x.fillText(line,X,y);line=word;y+=lh}else line=t}if(line)x.fillText(line,X,y);return y}

/* ================= legacy mode: play as your kid ================= */
async function legacyStart(){const P=S,cm=P.mode==='coach',ln=lastN(P.name);
 const hs0=P.alma&&P.alma.hs||(TEAMS[P.team].stage==='hs'&&HS_IDS.includes(P.team)?P.team:HS_IDS.includes(P.colT)?P.colT:HS_IDS[0]),d={first:'',pos:P.pos&&!cm?P.pos:'QB',num:cm?7:P.num,hs:hs0};
 const done=await new Promise(res=>{modal.innerHTML=`<div class="dlg lk" role="dialog" aria-modal="true" aria-label="The next ${esc(ln)}"><h2>The next ${esc(ln)}</h2><p id="kIn">Your kid is a freshman now, and everybody in town already knows the last name.</p><div class="lk_f" style="margin-top:14px"><div class="f2"><div><label for="kN">First name</label><input id="kN" maxlength="14" placeholder="First name" value="${esc(lgKid0(P)?lgKid0(P).n:'')}"></div><div><label for="kG">Son or daughter</label><select id="kG" class="sel"><option value="m" ${lgKid0(P)&&lgKid0(P).g==='f'?'':'selected'}>Son</option><option value="f" ${lgKid0(P)&&lgKid0(P).g==='f'?'selected':''}>Daughter</option></select></div></div>${lgKidPick(P)}<div class="f2"><div id="kUw"><label for="kU">Number</label><input id="kU" inputmode="numeric" maxlength="2" value="${esc(String(d.num))}"></div></div><div class="f2"><div><label for="kP" id="kPl">Position</label><select id="kP" class="sel">${Object.entries(POS).map(([k,p])=>`<option value="${k}" ${k===d.pos?'selected':''}>${esc(p.n)}</option>`).join('')}</select></div><div><label for="kH" id="kHl">High school</label><select id="kH" class="sel">${HS_IDS.slice().sort((a,b)=>TEAMS[a].name.localeCompare(TEAMS[b].name)).map(i=>`<option value="${i}" ${i===d.hs?'selected':''}>${esc(TEAMS[i].name)}</option>`).join('')}</select></div></div><p class="mut" id="kSub">Your kid starts a little ahead: ${cm?'raised in film rooms, with a sharp football mind':'with your genes and your name'}. The pressure comes with it.</p></div><div class="opts"><button class="hot" id="kGo"><span>Start the career</span></button><button id="kX"><span>Not yet</span></button></div></div>`;
   const kSync=()=>{const f=$('#kG')&&$('#kG').value==='f';if(!$('#kIn'))return;$('#kUw').hidden=f;$('#kPl').textContent=f?'She coaches':'Position';$('#kHl').textContent=f?'Her first job':'High school';$('#kIn').textContent=f?'Girls don’t play here. But your daughter grew up on your sideline, and she knows the game cold. She’s going to coach.':'Your kid is a freshman now, and everybody in town already knows the last name.';$('#kSub').hidden=f;const g=$('#kGo span');if(g)g.textContent=f?'Start her coaching career':'Start the career'};$('#kG').addEventListener('change',kSync);modal.addEventListener('click',()=>setTimeout(kSync,0));kSync();
  $('#kN').focus();modal.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='kX'){modal.innerHTML='';modal.onclick=null;res(0)}if(b.id==='kGo'){const f=$('#kN').value.trim().replace(/\s+/g,' ');if(!f){$('#kN').focus();toast('Give your kid a name');return}d.first=f.split(' ')[0];d.g=$('#kG').value;d.kid=(P.life&&P.life.kids||[]).find(k=>k.n.toLowerCase()===d.first.toLowerCase());d.num=+$('#kU').value.replace(/\D/g,'')||POS[$('#kP').value].num;d.pos=$('#kP').value;d.hs=$('#kH').value;modal.innerHTML='';modal.onclick=null;res(1)}}});
 if(!done)return;
 const H=P.hc,hof=cm?H.hof:P.hof,pT=P.team&&TEAMS[P.team],pa=cm?(P.age||40)+(H.yrs||0):P.age;let tr={};try{tr=FACE.tr(P.name+'|me'+(P.look&&P.look.v||''),{p:pT.p,s:pT.s,age:pa,coach:cm,look:P.look||null})}catch(e){}
 const entry={n:cm?H.name:P.name,m:cm?'coach':'player',hof:Math.round(hof),pos:P.pos,num:P.num,s:P.season,tro:P.tro.filter(z=>z[0]!=='Hall of Fame').length,rec:cm?P.cr[0]+'-'+P.cr[1]:null,seed:P.name+'|me'+(P.look&&P.look.v||''),look:P.look||null,tm:P.team,age:pa},fam=[...(P.fam||[]),entry],papers=(P.papers||[]).slice(0,6);
  if(d.g==='f')return lgCoachKid(P,d,entry,fam,papers,tr,ln);
  if(cm){const sv=load();if(sv&&!sv.retired&&await ask('You have a player career going','<p>'+esc(sv.name)+'’s career at '+esc(TEAMS[sv.team].name)+' will be replaced by your son’s.</p>',['Replace it','Go back']))return}
 newCareer({name:d.first+' '+ln,num:d.num,pos:d.pos,skin:P.skin!=null?P.skin:3,build:'tech',team:d.hs,diff:P.diff||'normal',season:Math.max((P.season||2026)+1,d.kid&&d.kid.s!=null?d.kid.s+14:0)});S.diff=P.diff||'normal';S.fam=fam;S.papers=papers;S.home=TEAMS[d.hs].name.replace(/\s*\(.*\)$/,'')+', PA';
 S.look={v:'k'+RI(1,9999)};if(tr.tone!=null)S.look.tone=tr.tone;if(tr.hc&&tr.hc!=='gray'&&tr.hc!=='white')S.look.hc=tr.hc;if(tr.iris)S.look.iris=tr.iris;if(d.g==='f')S.look.g='f';
 const b=cl(hof/25,0,3);AK.forEach(k=>S.at[k]=cl(S.at[k]+b*.8,30,80));if(cm)S.at.iq=cl(S.at.iq+3,30,80);S.fame+=4+cl(hof/8,0,12);S.coach=55;
 S.feed=[];feed('Friday Night Wire','Another '+ln+' makes varsity at '+team(S.team).name+'. '+S.name+' is the '+(d.g==='f'?'daughter':'son')+' of '+entry.n+'.');
 lgBond(d.kid);setComp();setRole();save();tab='week';Snd.play('td');enter();
 await ask('The next '+ln,`<div class="row" style="flex-wrap:nowrap;gap:18px">${jers(team(S.team),S.num,110,{me:1})}<p style="flex:1">${esc(S.name)}, ${POS[S.pos].n.toLowerCase()}, ${esc(team(S.team).name)}. ${lgBondT(d.kid)}${entry.hof>=50?'Your parent is in the Hall of Fame. Nobody is going to let you forget it.':entry.m==='coach'?'You grew up on sidelines and in film rooms.':'You grew up watching the tape of every game your parent played.'}</p></div>`,['Let’s go'])}

/* college schedules are drawn at random, so make room for one trophy game a year */
const LnewSeason=newSeason;
newSeason=function(){LnewSeason();try{if(S.stage!=='col')return;const me=S.team,W=S.sea.weeks,has=o=>W.some(w=>w.some(g=>g.includes(me)&&g.includes(o))),rv=RIV.filter(r=>r.includes(me)).map(r=>r[0]===me?r[1]:r[0]).filter(o=>TEAMS[o]&&TEAMS[o].stage==='col');
 if(!rv.length||rv.some(has))return;const o=rv[S.season%rv.length];
 for(let w=0;w<Math.min(4,W.length);w++){const a=W[w].findIndex(g=>g.includes(me)),b=W[w].findIndex(g=>g.includes(o));if(a<0||b<0||a===b)continue;const x=W[w][a].find(i=>i!==me),y=W[w][b].find(i=>i!==o);W[w][a]=S.season%2?[me,o]:[o,me];W[w][b]=[x,y];return}}catch(e){console.error(e)}};

/* ================= retire into coaching from the bottom: position coach, coordinator, head coach ================= */
const AROLE={QB:'Quarterbacks coach',RB:'Running backs coach',WR:'Receivers coach',TE:'Tight ends coach',DL:'Defensive line coach',LB:'Linebackers coach',CB:'Defensive backs coach',S:'Defensive backs coach',K:'Special teams coach'};
const aSide=pos=>pos==='K'?'Special teams':POS[pos].side==='D'?'Defensive':'Offensive';
const aTitle=A=>A.lv?aSide(A.pos)+' coordinator':AROLE[A.pos];
const hcNeed=i=>{const r=TEAMS[i].rat;return TEAMS[i].stage==='hs'?(r-50)*.5:TEAMS[i].stage==='col'?20+(r-58)*1.08:60+(r-70)*.85};
const A_ALL=()=>[...HS_IDS,...COL_IDS,...PRO_IDS];
/* jobs that will take your call: lv 0 position coach, 1 coordinator, 2 head coach */
function aJobs(lv,rep,n,not){const ease=lv===0?22:lv===1?12:0,l=n?shuf(A_ALL().filter(i=>i!==not&&hcNeed(i)<=rep+ease).sort((a,b)=>hcNeed(b)-hcNeed(a)+gs()*6).slice(0,Math.max(n*3,6))).slice(0,n):[];if(lv===2&&!l.length)l.push(...shuf(HS_IDS.filter(i=>i!==not)).sort((a,b)=>rat(a)-rat(b)).slice(0,1));return l.map(t=>({t,lv}))}
lifeAfter=async function(){const P=S,sv=coachSave();if(sv&&!sv.ret&&await ask('You already coach','<p>Your coaching career at '+esc(TEAMS[sv.team].name)+' will be replaced.</p>',['Start this one instead','Go back']))return;
 const al=P.alma||{},rep=cl(9+P.hof*.6+P.fame*.1,10,74),l=[];const push=(t,w)=>{if(t&&TEAMS[t]&&!l.some(x=>x[0]===t))l.push([t,w])};
 push(al.hs,'Where it started');push(al.col,'Your college wants you back');aJobs(0,rep,6).forEach(j=>{if(l.length<4)push(j.t,'They saw you play')});
 const i=await ask('Your first job',`<p>Nobody hands a whistle to a rookie coach, even you. Everybody starts as a position coach. These people picked up.</p>`,[...l.map(([x,w])=>({t:AROLE[P.pos]+', '+TEAMS[x].name,d:LV[TEAMS[x].stage]+', rated '+TEAMS[x].rat+'. '+w,i:helmet(TEAMS[x],42)})),'Not yet']);if(i===l.length){return hub()}
 const id=l[i][0],bg=P.pos==='QB'?'qb':POS[P.pos].side==='D'?'def':P.chem>70?'mot':'film';S=null;newCoach(P.name,bg,TEAMS[id].stage,id,(P.season||2025)+1);S.age=P.age;if(P.life)S.life=P.life;S.look=P.look||null;S.fam=P.fam;S.alma=almaOf(P);if(P.home)S.home=P.home;if(P.major)S.major=P.major;if(P.colT)S.colT=P.colT;S.papers=(P.papers||[]).slice(0,6);
 S.asst={lv:0,pos:P.pos,yrs:0,rep,sk:cl(50+P.hof*.25+(P.at.iq-60)*.5,45,82),boss:newName(),log:[],off:[],focus:'dev',bg,ply:{pos:P.pos,num:P.num,line:statLine(P.career.pro),hof:Math.round(P.hof),yrs:P.year,nem:P.nem?{n:P.nem.n,w:P.nem.w,l:P.nem.l}:null},nem:P.nem?P.nem.n:null,pt:1+(P.hof>=50?2:P.hof>=20?1:0)};
 save();coachHub();await ask(aTitle(S.asst),`<div class="row" style="flex-wrap:nowrap">${jers(TEAMS[id],P.num,92,{n:P.name,i:'me',a:P.age})}<p style="flex:1">${esc(TEAMS[id].name)} hire you to coach the ${esc(POS[P.pos].n.toLowerCase())}s. Your boss is Coach ${esc(lastN(S.asst.boss))}. Do the job, and you’ll get his someday.</p></div>`,['Get to work']);coachHub()};
const AFOC=[['dev','Develop your players','Your unit plays better'],['film','Learn the whole playbook','You get better as a coach'],['net','Work the phones','More people know your name']];
function asstHub(){const A=S.asst,t=team(S.team),r=A.res;theme(t,1);let face='';try{face=`<img class="aface" src="${meFace()}" alt="">`}catch(e){}
 const rung=k=>`<div class="lad ${A.lv===k?'on':A.lv>k?'done':''}"><b>${['Position coach','Coordinator','Head coach'][k]}</b><small>${k===0?esc(AROLE[A.pos]):k===1?esc(aSide(A.pos))+' coordinator':'Your own program'}</small></div>`;
 app.innerHTML=`<div class="screen hub"><header class="top">${helmet(t,44)}<div class="who"><b>${esc(S.name)}</b><span>${esc(aTitle(A))}, ${S.season}</span></div><button id="bk">Coach menu</button></header><div class="view" id="view"><div class="pad">
 <header class="ph ah">${face}<div><h1>${esc(aTitle(A))}</h1><p>${esc(t.name)}. ${A.yrs?'Year '+(A.yrs+1)+' on staff':'First year on staff'}. Head coach: ${esc(A.boss)}.</p></div></header>
 <section class="sec"><h2>The ladder</h2><div class="ladr">${rung(0)}${rung(1)}${rung(2)}</div><div class="mtrs">${meter('Reputation',A.rep,repWord(A.rep))}${meter('Coaching skill',A.sk,A.sk>=80?'Elite':A.sk>=68?'Sharp':A.sk>=56?'Learning fast':'Green')}</div></section>
 ${r?`<section class="sec"><h2>${S.season-1}: ${esc(r.t)}</h2><div class="stats"><div><b>${r.w}-${r.l}</b><span>${esc(short(team(r.tm)))}</span></div><div><b>${r.g}</b><span>Your unit’s grade</span></div><div><b>${r.dr>=0?'+':''}${r.dr.toFixed(1)}</b><span>Reputation</span></div></div><p style="margin-top:10px">${esc(r.b)}</p></section>`:''}
 ${A.off.length?`<section class="sec"><h2>Your phone is ringing</h2><div class="list">${A.off.map((o,k)=>`<div>${helmet(TEAMS[o.t],34)}<span><b>${o.lv===2?'Head coach':esc(aSide(A.pos))+' coordinator'}, ${esc(TEAMS[o.t].name)}</b><br><span class="mut">${LV[TEAMS[o.t].stage]}, rated ${Math.round(rat(o.t))}</span></span><button class="go sm end" data-of="${k}">Take it</button></div>`).join('')}</div><p class="mut">Offers go away once the next season starts.</p></section>`:''}
 <section class="sec"><h2>This season</h2><p class="mut">Where does your time go?</p><div class="chips" id="afoc">${AFOC.map(f=>`<button data-f="${f[0]}" aria-pressed="${A.focus===f[0]}">${f[1]}<small> · ${f[2]}</small></button>`).join('')}</div><div class="row" style="margin-top:14px"><button class="go" id="aplay">Coach the ${S.season} season</button></div></section>
 ${A.log.length?`<section class="sec"><h2>Your path</h2><div class="list">${A.log.map(x=>`<div>${helmet(TEAMS[x.tm],28)}<span>${x.s}, ${esc(x.role)}, ${esc(TEAMS[x.tm].name)}</span><b class="end num">${x.w}-${x.l}</b></div>`).join('')}</div></section>`:''}
 </div></div></div>`;
 $('#bk').onclick=coachHome;$('#afoc').onclick=e=>{const b=e.target.closest('[data-f]');if(b){A.focus=b.dataset.f;Snd.play('tap');save();asstHub()}};$('#aplay').onclick=asstSeason;
 $('#view').addEventListener('click',async e=>{const b=e.target.closest('[data-of]');if(!b)return;const o=A.off[+b.dataset.of];if(await ask(o.lv===2?'Take the '+short(TEAMS[o.t])+' job?':'Move to '+TEAMS[o.t].name+'?',o.lv===2?'<p>Your own program. Your roster, your call, your neck.</p>':'<p>You’ll run the whole '+esc(aSide(A.pos).toLowerCase())+' side of the ball.</p>',['Take it','Not yet']))return;
  if(o.lv===2)return asstPromote(o.t);A.lv=1;S.team=o.t;S.stage=TEAMS[o.t].stage;A.boss=newName();A.off=[];A.rep+=2;feed('Coaching Carousel',S.name+' is the new '+aTitle(A).toLowerCase()+' at '+TEAMS[o.t].name+'.');Snd.play('td');save();asstHub()})}
/* a whole season as an assistant, in one click */
async function asstSeason(){const A=S.asst,tm=S.team,st=TEAMS[tm].stage,n=st==='hs'?10:st==='col'?12:17,ids=(st==='hs'?HS_IDS:st==='col'?COL_IDS:PRO_IDS).filter(i=>i!==tm);
 const unit=cl(A.sk+gs()*7+(A.focus==='dev'?5:0)+(rat(tm)-stMid[st])*.25,30,99),bump=(unit-60)*(A.lv?.09:.04),r0=S.rats[tm];S.rats[tm]=rat(tm)+bump;let w=0,l=0;
 for(let k=0;k<n;k++){const[x,y]=simGame(tm,pickOf(ids),Math.random()<.5);x>y?w++:l++}S.rats[tm]=r0;const g=Math.round(unit),champ=w>=n-1&&Math.random()<(st==='hs'?.45:.3);
 const dr=(g-60)*.12+(w-l)*.12+(champ?4:0)+(A.focus==='net'?2.5:0)+(A.lv?1.2:.4);A.rep=cl(A.rep+dr,1,100);if(A.focus==='film')A.sk=cl(A.sk+2.6,30,95);A.sk=cl(A.sk+.8,30,95);
 A.log.unshift({s:S.season,role:aTitle(A),tm,w,l,c:champ?1:0});A.yrs++;
 const tl=champ?'Champions':w>=l+4?'A big year':w>l?'A winning year':'A tough year',bodyT=champ?`${team(tm).name} won it all, and people noticed who coached the ${A.lv?aSide(A.pos).toLowerCase()+' side':POS[A.pos].n.toLowerCase()+'s'}.`:g>=78?'Your unit was one of the best anywhere. Other programs are asking about you.':g>=62?'Your unit held up its end.':'Your unit struggled, and the head coach let you know.';
 A.res={t:tl,w,l,g,dr,tm,b:bodyT};
 /* who calls: a coordinator job after a year or two, head coach jobs once you run a side of the ball */
 A.off=[];const hot=(g-58)/25+A.yrs*.18+(champ?.4:0)+(A.focus==='net'?.25:0);
 const perf=(g-60)/6+(w-l)/3+(champ?3:0)+(A.focus==='net'?1:0),nO=cl(Math.round(perf/2+hot+R0(-.5,.8)),0,4);
 if(A.lv===0)A.off=aJobs(1,A.rep,Math.max(nO,A.yrs>=3?1:0),tm);
 else{const hc=A.yrs>=1?Math.max(nO-(g<62?1:0),A.yrs>=3?1:0):0;A.off=[...aJobs(2,A.rep,hc,tm),...(nO>hc||A.yrs<1&&nO?aJobs(1,A.rep+6,1,tm):[])]}
 if(Math.random()<.12){A.boss=newName();if(A.lv===1&&!A.off.some(o=>o.t===tm)&&g>=65)A.off.unshift({t:tm,lv:2})}
 S.season++;S.age++;drift();feed('Coaching Carousel',`${team(tm).name} went ${w}-${l}. ${S.name}’s ${A.lv?'side of the ball':'position group'} graded ${g}.`);Snd.play(champ?'td':'tap');save();asstHub();
 if(A.off.some(o=>o.lv===2))toast('A head coaching offer');else if(A.off.length)toast('A coordinator offer')}
/* the big chair */
async function asstPromote(id){const A=S.asst,keep={name:S.name,age:S.age,look:S.look,fam:S.fam,papers:S.papers,feed:S.feed},t=TEAMS[id];newCoach(keep.name,A.bg,t.stage,id);Object.assign(S,{age:keep.age,look:keep.look,fam:keep.fam,papers:keep.papers});
 const H=S.hc;H.rep=Math.max(H.rep,A.rep);H.pt=A.pt;H.ply=A.ply;H.asst=A.log.slice().reverse();
 if(A.nem){const c=confIds(id).filter(x=>x!==id);S.foeN={[pickOf(c)]:A.nem}}feed('Coaching Carousel',keep.name+' is the new head coach at '+t.name+'.');save();Snd.play('td');coachHub();
 await ask('Head coach '+lastN(keep.name),`<div class="row" style="flex-wrap:nowrap">${jers(t,'',92,{me:1})}<p style="flex:1">${A.yrs} year${A.yrs===1?'':'s'} as an assistant, and now ${esc(t.name)} hand you the keys. ${A.nem&&S.foeN?'One more thing: '+esc(A.nem)+' just took over at '+esc(TEAMS[Object.keys(S.foeN)[0]].name)+'.':''}</p></div>`,['Blow the whistle']);coachHub()}
const LcoachHub2=coachHub;
coachHub=function(){if(S&&S.asst&&!S.ret)return asstHub();return LcoachHub2()};
/* your years as an assistant show on your coach profile */
if(typeof coachMeHTML==='function'){const LcoachMe=coachMeHTML;coachMeHTML=function(){const h=LcoachMe(),A=S.hc&&S.hc.asst;if(!A||!A.length)return h;return h+`<div class="bio_g"><h3 class="bioh">Assistant years</h3>${A.map(x=>`<div><span>${x.s}, ${esc(TEAMS[x.tm].name)}</span><b>${esc(x.role)}, ${x.w}-${x.l}</b></div>`).join('')}</div>`}}

/* which kid carries on the name, and what the years together gave them */
function lgKid0(P){const k=P.life&&P.life.kids||[];return k.slice().sort((a,b)=>(b.i==='football')-(a.i==='football')||(b.b||0)-(a.b||0))[0]}
function lgKidPick(P){const k=P.life&&P.life.kids||[];if(!k.length)return'';return`<div class="lkkids">${k.map(c=>`<button type="button" data-kid="${esc(c.n)}" data-g="${c.g||'m'}"><b>${esc(c.n)}</b><small>${c.g==='f'?'Daughter':'Son'} · age ${Math.max(0,P.season-c.s)} · bond ${Math.round(c.b==null?55:c.b)}${c.i&&c.i!=='football'?' · into '+esc(c.i):''}</small></button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.lkkids [data-kid]');if(!b)return;const n=document.getElementById('kN'),g=document.getElementById('kG');if(n)n.value=b.dataset.kid;if(g)g.value=b.dataset.g;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
function lgBond(k){if(!k)return;const b=k.b==null?55:k.b,tr=k.tr||0;
 if(b>=70){AK.forEach(a=>S.at[a]=cl(S.at[a]+1.2,30,82));S.at.iq=cl(S.at.iq+2,30,82);S.coach=cl(S.coach+4,0,99);S.mor=cl(S.mor+6,10,99)}
 else if(b<35){S.at.str=cl(S.at.str+2,30,82);S.at.spd=cl(S.at.spd+1.5,30,82);S.at.iq=cl(S.at.iq-1.5,30,82);S.mor=cl(S.mor+3,10,99);S.chip=1}
 if(tr){const g=Math.min(4,tr*.45);S.at.skl=cl(S.at.skl+g,30,84);S.at.iq=cl(S.at.iq+g*.6,30,84)}
 if(k.res)S.mor=cl(S.mor-6,10,99);if(k.tough)S.mor=cl(S.mor+3,10,99)}
function lgBondT(k){if(!k)return'';const b=k.b==null?55:k.b;return b>=70?'You grew up at your parent’s side, and it shows: smarter, steadier, and the coaches already trust you. ':b<35?'You barely know your parent, and you play like you have something to prove. ':(k.tr?'You already know the backyard drills. ':'')}

/* ---- a daughter doesn't play: she starts on the coaching ladder, as a position coach at a high school, at 22 ---- */
async function lgCoachKid(P,d,entry,fam,papers,tr,ln){const cm=P.mode==='coach',sv=coachSave();
 if(!cm&&sv&&!sv.ret&&await ask('You already coach','<p>Your coaching career at '+esc(TEAMS[sv.team].name)+' will be replaced by your daughter’s.</p>',['Start hers instead','Go back']))return;
 const k=d.kid,yr=Math.max((P.season||2026)+1,k&&k.s!=null?k.s+22:0),age=k&&k.s!=null?Math.max(22,yr-k.s):22,b=k&&k.b!=null?k.b:55,hof=entry.hof||0;
 const rep=cl(6+hof*.3+(b-50)*.1+(cm?4:0),5,40),bg=d.pos==='QB'?'qb':POS[d.pos].side==='D'?'def':b>=70?'mot':'film',id=d.hs;
 S=null;newCoach(d.first+' '+ln,bg,TEAMS[id].stage,id,yr);S.alma={hs:id,hss:[id],cols:[],pros:[],np:1};S.home=TEAMS[id].name.replace(/\s*\(.*\)$/,'')+', PA';S.age=age;S.look={v:'k'+RI(1,9999),g:'f'};if(tr.tone!=null)S.look.tone=tr.tone;if(tr.hc&&tr.hc!=='gray'&&tr.hc!=='white')S.look.hc=tr.hc;if(tr.iris)S.look.iris=tr.iris;
 S.fam=fam;S.papers=papers;S.diff=P.diff||'normal';
 S.asst={lv:0,pos:d.pos,yrs:0,rep,sk:cl(50+hof*.2+(b-50)*.15+(k&&k.tr?k.tr*2:0)+(cm?3:0),45,80),boss:newName(),log:[],off:[],focus:'dev',bg,ply:null,nem:null,pt:1+(hof>=50?1:0)+(b>=70?1:0)};
 save();ctab='games';Snd.play('td');coachHub();
 const why=b>=70?'You grew up at '+esc(entry.n)+'’s side, charting plays from the stands. ':b<35?'You and '+esc(entry.n)+' barely talk, and you want to prove you got here on your own. ':'You grew up around '+esc(entry.n)+'’s teams. ';
 await ask(aTitle(S.asst),'<div class="row" style="flex-wrap:nowrap">'+jers(TEAMS[id],'',92,{me:1})+'<p style="flex:1">'+esc(TEAMS[id].name)+' hire you to coach the '+esc(POS[d.pos].n.toLowerCase())+'s. '+why+'Your boss is Coach '+esc(lastN(S.asst.boss))+'. Do the job, and you’ll have one like his someday.</p></div>',['Get to work']);coachHub()}
