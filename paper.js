/* The morning paper, filled out: a full game story, a box score by quarter, team stats, standings and notes.
   newsGame decides IF a game makes the paper; this file adds the facts at game time and writes the full page. */
let npHome=null;
const LrecordN=record;
record=function(h,a,x,y,post){if(S&&(h===S.team||a===S.team))npHome=h===S.team;return LrecordN(h,a,x,y,post)};
const LadvPostN=advPost;
advPost=function(res){try{const g=res.find(q=>q[0]===S.team||q[1]===S.team);npHome=g?(S.stage==='hs'||S.stage==='col'&&!S.sea.post.r?g[0]===S.team:null):null}catch(e){}return LadvPostN(res)};
const LnewsGame=newsGame;
newsGame=function(me,o,us,them,post){const top=S&&S.papers&&S.papers[0]&&S.papers[0].id;LnewsGame(me,o,us,them,post);
 try{const p=S.papers&&S.papers[0];if(!p||p.id===top)return;p.o=o;p.us=us;p.them=them;p.home=npHome;p.post=!!post;p.fin=!!(post&&post.fin);p.cm=isCo();p.pos=S.pos;p.nm=S.name;p.fg=typeof isF==='function'&&isF()?1:0;
  const g=!p.cm&&S.sea.games.length?S.sea.games[S.sea.games.length-1]:null;if(g&&g.opp===o&&g.us===us){p.gr=g.gr;p.sl=g.gr!=null?statLine(g.st):''}
  const r=S.sea.rec[me];if(r&&!post)p.rec=[r[0],r[1],r[4]||0,r[5]||0];
  const cf=TEAMS[me].conf,ids=Object.keys(S.sea.rec).filter(i=>TEAMS[i]&&TEAMS[i].conf===cf);
  if(ids.length>2){const so=ids.sort((a,b)=>(S.sea.rec[b][0]-S.sea.rec[b][1])-(S.sea.rec[a][0]-S.sea.rec[a][1])||(S.sea.rec[b][2]-S.sea.rec[b][3])-(S.sea.rec[a][2]-S.sea.rec[a][3]));p.cf=cf;p.std=so.map((i,k)=>[i,S.sea.rec[i][0],S.sea.rec[i][1],k+1]);const at=so.indexOf(me);p.std=p.std.filter((x,k)=>k<5||k===at)}
  try{if(!p.cm){const m=matchup(o);p.mu=[m.n,m.p]}}catch(e){}
  try{if(S.sea.games)p.wk2=S.sea.games.length}catch(e){}
 }catch(e){console.error(e)}};

/* ---- helpers ---- */
const npR=(p,k)=>pgH(String(p.id)+'|'+k);
const npPick=(p,k,a)=>a[npR(p,k)%a.length];
const npName=(p,k)=>FN2[npR(p,k+'f')%FN2.length]+' '+LN2[npR(p,k+'l')%LN2.length];
const npTeam=n=>Object.values(TEAMS).find(t=>t.name===n);
const npNum=n=>n.toLocaleString('en-US');
/* fill in what old papers never stored */
function npFacts(p){if(p.us!=null&&p.o)return p;const m=String(p.d||'').match(/^(.*) (\d+), (.*) (\d+)$/);if(m){const a=npTeam(m[1]),b=npTeam(m[3]);p.us=+m[2];p.them=+m[4];if(b)p.o=b.id;if(a&&!p.t)p.t=a.id}return p}
/* split a score into believable scoring plays, then into quarters */
function npQtrs(p,pts,side){const out=[0,0,0,0];let best=null;
 for(let t=0;t*7<=pts;t++)for(let f=0;t*7+f*3<=pts;f++){const r=pts-t*7-f*3,extra={0:[],6:[6],8:[8],2:[2],12:[6,6],14:[6,8],4:[2,2],5:[2,3]}[r];if(!extra)continue;const w=extra.length*2.5+f*.4+(npR(p,side+t+'-'+f)%10)/20;if(!best||w<best.w)best={w,plays:[...Array(t).fill(7),...Array(f).fill(3),...extra]}}
 const plays=best?best.plays:[pts];plays.forEach((v,k)=>{const q=npR(p,side+'q'+k)%8;out[q<2?0:q<4?1:q<6?2:3]+=v});return{q:out,plays}}
const NPBOX=new Map();
function npBox(p){const k=p.id+'|'+p.us+'|'+p.them;if(!NPBOX.has(k))NPBOX.set(k,{a:npQtrs(p,p.us,'u'),b:npQtrs(p,p.them,'t')});return NPBOX.get(k)}
function npStats(p){const won=p.us>p.them,st=p.st||'hs',base=st==='hs'?140:st==='col'?220:230;
 const yd=(pts,k)=>base+pts*7+npR(p,k)%90,ya=yd(p.us,'ya'),yb=yd(p.them,'yb'),ra=Math.round(ya*(.3+npR(p,'rp')%30/100)),rb=Math.round(yb*(.3+npR(p,'rq')%30/100));
 const to=(w,k)=>w?npR(p,k)%2:1+npR(p,k)%3,top=27*60+npR(p,'top')%360+(won?120:-120),fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 return[['Total yards',ya,yb],['Passing',ya-ra,yb-rb],['Rushing',ra,rb],['First downs',Math.round(ya/17),Math.round(yb/17)],['Turnovers',to(won,'ta'),to(!won,'tb')],['Penalties',(3+npR(p,'pa')%6)+'-'+(25+npR(p,'pya')%40),(3+npR(p,'pb')%6)+'-'+(25+npR(p,'pyb')%40)],['Possession',fmt(top),fmt(3600-top)]]}
const npW=n=>['no','one','two','three','four','five','six','seven','eight','nine'][n]||String(n);
const npQ=q=>q.replace(/\.$/,',');
const npPos=k=>({QB:'quarterback',RB:'running back',WR:'receiver',TE:'tight end',OL:'lineman',DL:'defensive lineman',LB:'linebacker',CB:'cornerback',S:'safety',K:'kicker'})[k]||k;
const NP_DAY={hs:'Friday night',col:'Saturday',pro:'Sunday'};
const NP_CROWD={hs:[2200,5200],col:[48000,106000],pro:[61000,73000]};
/* ---- the writer ---- */
function npStory(p){npFacts(p);const t=TEAMS[p.t]||team(S.team),ot=TEAMS[p.o],st=p.st||t.stage||'hs',won=p.us>p.them,mg=Math.abs(p.us-p.them),nk=t.nick,onk=ot?ot.nick:'the visitors',on=ot?(ot.stage==='pro'?'the '+ot.name:ot.name):'their opponent',onC=ot?(ot.stage==='pro'?ot.city:ot.name):'';
 const day=NP_DAY[st],cr=NP_CROWD[st],crowd=cr[0]+npR(p,'crowd')%(cr[1]-cr[0]),place=p.home===true?' at home':p.home===false?' on the road':p.post?' on a neutral field':'';
 const city=(p.home===false&&ot?ot.city:t.city).toUpperCase(),npc=i=>FN2[pgH(i+'|'+p.s+'f')%FN2.length]+' '+LN2[pgH(i+'|'+p.s+'l')%LN2.length],hc=npc(p.t),ohc=ot?npc(p.o):'',coachMe=p.cm?String(p.cap||'').replace(/ after the game\.$/,'')||(S.hc&&S.hc.name)||hc:hc,old=!p.nm&&p.us!=null&&p.o&&p.gr===undefined&&!("rec" in p),pl=p.nm||String(p.cap||'').replace(/ after the game\.$/,'').replace(/\.$/,'')||S.name,ln=lastN(pl);
 const {a,b}=npBox(p),cum=(q,n)=>q.slice(0,n).reduce((x,y)=>x+y,0),ha=cum(a.q,2),hb=cum(b.q,2),ta=cum(a.q,3),tb=cum(b.q,3);
 const P=[];
 /* lede */
 const verb=won?(mg>=24?npPick(p,'v',['rolled past','ran away from','buried','overwhelmed']):mg<=3?npPick(p,'v',['edged','held off','survived','squeaked past']):npPick(p,'v',['beat','handled','took care of','knocked off'])):(mg>=24?npPick(p,'v',['were run over by','were routed by','had no answer for']):mg<=3?npPick(p,'v',['fell just short against','came up a play short against','lost a heartbreaker to']):npPick(p,'v',['fell to','lost to','couldn’t keep up with']));
 const stake=p.fin?(won?(/Super Bowl/.test(p.wk)?', winning the Super Bowl':', winning the championship'):', ending a season that came one game short'):p.post?(won?' to keep their season alive':' to end their season'):p.rec?`, moving to ${p.rec[0]}-${p.rec[1]} on the year`:'';
 P.push(`${city} — The ${nk} ${verb} ${on} ${Math.max(p.us,p.them)}-${Math.min(p.us,p.them)} ${day}${place}${stake}, in front of ${npNum(crowd)} ${st==='hs'?'fans who packed the bleachers':'fans'}.`);
 /* how it went */
 const lead=(x,y,w)=>x===y?`were tied ${x}-${y}`:x>y?`led ${x}-${y}`:`trailed ${y}-${x}`;
 let flow=`The ${nk} ${lead(cum(a.q,1),cum(b.q,1))} after one quarter, and it was ${Math.max(ha,hb)}-${Math.min(ha,hb)}${ha===hb?'':ha>hb?' in their favor':' the other way'} at halftime. `;
 if(won&&ta<tb)flow+=`They were still behind ${tb}-${ta} heading to the fourth, and that’s where it turned: the ${nk} outscored the ${onk} ${a.q[3]}-${b.q[3]} in the final 15 minutes.`;
 else if(!won&&ta>tb)flow+=`They took a ${ta}-${tb} lead into the fourth quarter, but the ${onk} scored ${b.q[3]} points in the final 15 minutes and the ${nk} couldn’t answer.`;
 else if(won&&mg>=21)flow+=`By the end of the third it was ${ta}-${tb}, and the starters spent most of the fourth quarter on the sideline.`;
 else if(!won&&mg>=21)flow+=`It was ${tb}-${ta} after three quarters, and the ${onk} cruised from there.`;
 else flow+=ta===tb?`It was tied ${ta}-${tb} after three, and the fourth quarter decided it.`:`It was ${Math.max(ta,tb)}-${Math.min(ta,tb)}, ${ta>tb?nk:onk}, after three quarters${won===(ta>tb)?', and they held it from there':', and the fourth quarter flipped it'}.`;
 const big=a.plays.filter(v=>v>=6).length,sf=a.plays.filter(v=>v===2).length,fg=a.plays.filter(v=>v===3).length;
 flow+=` The ${nk} scored ${npW(big)} touchdown${big===1?'':'s'}${fg?` and kicked ${npW(fg)} field goal${fg>1?'s':''}`:''}${sf?' and picked up a safety':''}.`;P.push(flow);
 /* you */
 const _g0=P.length;
 if(!p.cm&&!old&&p.nm){const gr=p.gr;if(gr==null)P.push(`${pl} didn’t see the field. ${npPick(p,'dnp',[`He spent the night on the sideline with a headset he wasn’t plugged into, watching and waiting.`,`He’s still working his way up the depth chart, and the coaches say he’s closer than people think.`,`“He’ll get his chance,” ${lastN(hc)} said. “He practices like a guy who knows it.”`])}`);
  else if(gr>=75)P.push(`${pl} was the story. ${p.sl?`He finished with ${p.sl}, `:''}${npPick(p,'star',[`and he made the kind of plays that get a crowd out of its seats.`,`and the ${onk} spent the whole night trying to figure out where he was.`,`and by the fourth quarter the opposing sideline was pointing at him before every snap.`])}${p.mu&&p.mu[0]?` He was matched up against ${p.mu[0]} most of the night and won that battle clearly.`:''}`);
  else if(gr>=55)P.push(`${pl} put together a solid game${p.sl?`: ${p.sl}`:''}. ${npPick(p,'mid',[`Not flashy, but the coaches will like what they see on film.`,`He had a couple of plays he’ll want back and a couple he’ll remember.`,`It was the kind of steady night that keeps a player on the field.`])}${p.mu&&p.mu[0]?` ${p.mu[0]}, the ${onC} ${npPos(p.mu[1])}, made him earn everything.`:''}`);
  else P.push(`It was a quiet night for ${pl}${p.sl?`: ${p.sl}`:''}. ${p.mu&&p.mu[0]?`${p.mu[0]}, the ${onC} ${npPos(p.mu[1])}, had his number for most of the game. `:''}${npPick(p,'low',[`He’ll see this one on film Monday, and he won’t like all of it.`,`He’s had better nights, and he knows it.`,`The good news: there’s another game next week.`])}`)}
 else if(p.cm)P.push(`Coach ${lastN(coachMe)}’s game plan ${won?npPick(p,'cp',['worked the way it was drawn up','had '+onk+' guessing all night','took away what '+onk+' does best']):npPick(p,'cp',['never found a rhythm','left too many points on the field','couldn’t solve what '+onk+' threw at it'])}. ${S.cr?`He’s now ${S.cr[0]}-${S.cr[1]} as a head coach.`:''}`);
 if(p.fg&&!p.cm&&P.length>_g0)P[_g0]=npG(P[_g0]);
 /* the extras newsGame wrote (rivalry, family, coaching tree) */
 const ex=String(p.b||'').replace(/“[^”]*”\s*$/,'').split(/(?<=\.)\s+/).filter(s=>s&&old&&!p.cm||s&&!/^(A quiet night|.* was the best player|.* finished with|.* didn’t play|Coach .* is \d)/.test(s));
 if(ex.length)P.push(ex.join(' '));
 /* quotes */
 const qp=String(p.b||'').match(/“([^”]*)”\s*$/),q1=qp?qp[1]:pickOf(won?Q_WIN:Q_LOSS);
 const myQ=won?npPick(p,'mq',['We talked all week about finishing. Tonight we finished.','I’m proud of the way we answered every time they hit us.','That’s a complete game. Offense, defense, special teams.','We’re not done. Enjoy it tonight, back to work tomorrow.']):npPick(p,'mq',['We made too many mistakes against a good team. That’s on me first.','We’ve got to watch the film and be honest with ourselves.','I liked our fight. I didn’t like our execution.','You lose one like that and you find out who you are. We’ll find out.']);
 const opQ=won?npPick(p,'oq',[`They were better than us tonight. No excuses.`,`We had our chances. You can’t give a team like that extra possessions.`,`Give them credit. They made the plays when it mattered.`]):npPick(p,'oq',[`Our kids played as hard as I’ve seen them play.`,`We knew we had to win the turnover battle, and we did.`,`That’s a good football team over there. We were just a little better today.`]);
 const spk=p.cm||p.nm&&p.gr==null?'senior captain '+npName(p,'cap'):pl;P.push(`“${npQ(q1)}” said ${spk}. ${p.cm?'':`“${npQ(myQ)}” said ${p.cm?'':'head coach '+hc}.`}${p.cm?` “${npQ(myQ)}” said Coach ${lastN(coachMe)}.`:''}`);
 if(ot)P.push(`Across the field, ${onC} coach ${ohc} kept it short. “${opQ}”`);
 /* what it means */
 let wh='';if(p.fin)wh=won?`It’s the first thing anyone in ${t.city} will be talking about for years. The ${nk} finish as champions.`:`The ${nk} were one win from a title. They’ll carry that into the offseason.`;
 else if(p.post)wh=won?`The ${nk} move on in the ${String(p.wk||'playoffs')}. ${npPick(p,'pn',['One more week of practice in the cold.','Win and keep playing. That’s all that matters now.'])}`:`The loss ends the ${nk}’ season. ${npPick(p,'pe',['The seniors walked off the field slowly.','The locker room was quiet for a long time.'])}`;
 else if(p.rec&&p.std){const me=p.std.find(x=>x[0]===p.t);wh=`The ${nk} are ${p.rec[0]}-${p.rec[1]}${p.rec[2]+p.rec[3]?` (${p.rec[2]}-${p.rec[3]} ${st==='pro'?'in the division':'in conference'})`:''}${me?`, ${['','first','second','third','fourth','fifth','sixth','seventh','eighth'][me[3]]||me[3]+'th'} in the ${p.cf}`:''}. ${npPick(p,'nx',['They’re back on the practice field Monday.','Next week’s opponent was in the press box taking notes.','There’s a lot of season left.'])}`}
 if(wh)P.push(wh);
 return P.map(x=>x.replace(/\s{2,}/g,' ').trim())}
function npNotes(p){const t=TEAMS[p.t]||team(S.team),ot=TEAMS[p.o],won=p.us>p.them,st=p.st||'hs',n=[];
 n.push(npPick(p,'n1',['Weather: '+(46+npR(p,'tmp')%30)+' degrees at kickoff, wind out of the northwest.','Kickoff was delayed '+(5+npR(p,'dl')%15)+' minutes for a pregame ceremony.','The band played the fight song '+(9+npR(p,'bd')%12)+' times, by one count.']));
 n.push(won?npPick(p,'n2',['The defense forced a three-and-out on '+(3+npR(p,'3o')%4)+' straight drives in the second half.','The '+t.nick+' did not punt in the second half.','The kicking unit went perfect on the night.']):npPick(p,'n2',['The '+t.nick+' went '+(npR(p,'3d')%4)+' for '+(9+npR(p,'3dd')%5)+' on third down.','Two drives stalled inside the opponent 20.','A missed field goal in the third quarter loomed large.']));
 n.push(st==='hs'?npPick(p,'n3',['A scout from a Division I program was spotted in the stands.','The student section wore all '+(won?'white':'black')+'.','The concession stand ran out of hot dogs by halftime.']):st==='col'?npPick(p,'n3',['The game was carried on regional TV.','Several NFL scouts were in the press box.','Attendance was the '+(['second','third','fifth'][npR(p,'at')%3])+'-largest of the season.']):npPick(p,'n3',['The game drew strong TV ratings in both markets.','Both teams came out of it without a major injury.','The '+(ot?ot.nick:'visitors')+' were playing on short rest.']));
 return n}
function paperHTML(p){npFacts(p);if(p.us==null||isNaN(p.us))return npFeature(p);let img='';try{img=meFace()}catch(e){}const t=TEAMS[p.t]||team(S.team),ot=TEAMS[p.o],st=p.st||t.stage||'hs',P=npStory(p),box=p.us!=null?npBox(p):null,stats=p.us!=null?npStats(p):null;
 const rep=npName(p,'rep'),abA=(t.nick||t.name).slice(0,14),abB=ot?(ot.nick||ot.name).slice(0,14):'Opp';
 const boxH=box?`<div class="npx"><h4>Box score</h4><table class="npbx"><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>F</th></tr><tr class="${p.us>p.them?'w':''}"><td>${esc(abA)}</td>${box.a.q.map(x=>`<td>${x}</td>`).join('')}<td><b>${p.us}</b></td></tr><tr class="${p.them>p.us?'w':''}"><td>${esc(abB)}</td>${box.b.q.map(x=>`<td>${x}</td>`).join('')}<td><b>${p.them}</b></td></tr></table></div>`:'';
 const statH=stats?`<div class="npx"><h4>By the numbers</h4><table class="npst"><tr><th></th><th>${esc(abA)}</th><th>${esc(abB)}</th></tr>${stats.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>`:'';
 const stdH=p.std?`<div class="npx"><h4>${esc(p.cf)} standings</h4><table class="npst">${p.std.map(r=>`<tr class="${r[0]===p.t?'me':''}"><td>${r[3]}. ${esc(TEAMS[r[0]].nick||TEAMS[r[0]].name)}</td><td>${r[1]}-${r[2]}</td></tr>`).join('')}</table></div>`:'';
 const mineH=!p.cm&&p.sl?`<div class="npx"><h4>${esc(lastN(p.nm||S.name))}’s line</h4><p class="npln">${esc(p.sl)}</p>${p.gr!=null?`<p class="npgr">Game grade <b>${Math.round(p.gr)}</b></p>`:''}</div>`:'';
 const notes=npNotes(p);
 return`<article class="np npx2"><div class="np_t"><span>${esc(String(p.s))}</span><span>${esc(LV[st]||'')} football</span><span>${st==='hs'?'50 cents':st==='col'?'$1.00':'$2.50'}</span></div><div class="np_m">${esc(paperName(st,p.t))}</div><div class="np_r"><span>${esc(p.wk)}</span><span>Final edition</span></div>
 <h3 class="np_h">${esc(p.h)}</h3><p class="np_d">${esc(p.d)}</p><p class="npby">By ${esc(rep)}, staff writer</p>
 <div class="npg"><div class="npmain"><figure>${img&&!p.cm?`<img src="${img}" alt="">`:helmet(t,110)}<figcaption>${esc(p.cap)}</figcaption></figure>${P.map((x,i)=>`<p${i?'':' class="npl"'}>${esc(x)}</p>`).join('')}</div>
 <aside class="npside">${boxH}${mineH}${statH}${stdH}</aside></div>
 <div class="npnotes"><h4>Notes from the press box</h4><ul>${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div></article>`}

/* ---- feature stories: records, milestones, anything that isn't one game ---- */
function npFeature(p){let img='';try{img=meFace()}catch(e){}const t=TEAMS[p.t]||team(S.team),st=p.st||t.stage||'hs',pro=st==='pro',nm=String(p.cap||'').replace(/ after the game\.$/,'').replace(/\.$/,'')||S.name,ln=lastN(nm),cm=/^Coach /.test(p.b||'');
 const fix=x=>(p.fg?npG:String)(pro?String(x).replace(/school record/gi,'franchise record'):String(x)).replace(/It lasted (\d+) games against [^.]*\./,'He broke it in game $1 of the season.');
 const h=fix(p.h),d=fix(p.d),rec=/record/i.test(h+' '+d),hist=/^History$/.test(p.h);
 const P=[];
 P.push(`${(t.city||t.name).toUpperCase()} — ${rec?(hist?`Nobody has ever done what ${nm} just did.`:`Add ${nm} to the record book.`):`${nm} is the talk of ${t.city||t.name} this week.`} ${d}.`);
 String(p.b||'').split(/(?<=\.)\s+/).filter(Boolean).forEach((x,i,a)=>{if(i===0||i%2===0)P.push(a.slice(i,i+2).join(' '))});
 const cur=p.s===S.season&&p.t===S.team&&S.sea&&S.sea.rec&&S.sea.rec[p.t];
 if(cur){const r=S.sea.rec[p.t];P.push(`It came in a ${r[0]>r[1]?'winning':r[0]<r[1]?'tough':'up-and-down'} season for the ${t.nick}, who are ${r[0]}-${r[1]}${S.sea.post?' and playing in the postseason':''}.`)}
 P.push(`“${npQ(npPick(p,'fq',rec?['I didn’t even know until the guys told me on the sideline. That one belongs to the whole line.','You don’t play for records. But I’ll be honest, that one feels good.','My dad is going to frame this page. I’m sure of it.','The guys I’m passing are legends here. I don’t take that lightly.']:['It’s a team game. I just try to do my part.','We’re not done yet.']))}” said ${ln}.`);
 const hc=FN2[pgH(p.t+'|'+p.s+'f')%FN2.length]+' '+LN2[pgH(p.t+'|'+p.s+'l')%LN2.length];
 if(!cm)P.push(`“${npQ(npPick(p,'fc',['You coach a long time to see a player like that. Every day '+(p.fg?'she':'he')+' shows up and does the work.',(p.fg?'She':'He')+' earned every bit of it. Nobody outworks '+(p.fg?'her':'him')+'.','We knew it was coming. It was just a matter of when.']))}” said head coach ${hc}.`);
 P.push(npPick(p,'fe',[`The ball from the record play is headed for the trophy case.`,`Teammates mobbed ${ln} on the sideline after the announcement.`,`The public address announcer read the news to a standing ovation.`]));
 const ss=cur&&!cm&&S.sea.stats&&FIELDS[S.pos]?FIELDS[S.pos].filter(f=>S.sea.stats[f[0]]!=null).slice(0,6):[];
 const side=ss.length?`<aside class="npside"><div class="npx"><h4>${esc(ln)}’s season</h4><table class="npst">${ss.map(f=>`<tr><td>${esc(f[1])}</td><td>${esc(String(statV(S.sea.stats,f[0])))}</td></tr>`).join('')}</table></div><div class="npx"><h4>${esc(t.nick)}</h4><table class="npst"><tr><td>Record</td><td>${S.sea.rec[p.t][0]}-${S.sea.rec[p.t][1]}</td></tr><tr><td>Points for</td><td>${S.sea.rec[p.t][2]}</td></tr><tr><td>Points against</td><td>${S.sea.rec[p.t][3]}</td></tr></table></div></aside>`:'';
 return`<article class="np npx2"><div class="np_t"><span>${esc(String(p.s))}</span><span>${esc(LV[st]||'')} football</span><span>${st==='hs'?'50 cents':st==='col'?'$1.00':'$2.50'}</span></div><div class="np_m">${esc(paperName(st,p.t))}</div><div class="np_r"><span>${esc(p.wk)}</span><span>Final edition</span></div>
 <h3 class="np_h">${esc(h)}</h3><p class="np_d">${esc(d)}</p><p class="npby">By ${esc(npName(p,'rep'))}, staff writer</p>
 <div class="npg${side?'':' npg1'}"><div class="npmain"><figure>${img?`<img src="${img}" alt="">`:helmet(t,110)}<figcaption>${esc(nm)}.</figcaption></figure>${P.map((x,i)=>`<p${i?'':' class="npl"'}>${esc(fix(x))}</p>`).join('')}</div>${side}</div>
 <div class="npnotes"><h4>Notes from the press box</h4><ul>${npNotes(Object.assign({},p,{us:1,them:0})).map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div></article>`}

/* a story about a daughter: she and her, not he and his */
function npG(s){return String(s).replace(/\bHe\b/g,'She').replace(/\bhe\b/g,'she').replace(/\bHis\b/g,'Her').replace(/\bhis\b/g,'her').replace(/\bhimself\b/g,'herself').replace(/\bhim\b/g,'her').replace(/a guy who/g,'someone who')}
const _npAP=addPaper;addPaper=function(){_npAP.apply(this,arguments);try{const p=S.papers&&S.papers[0];if(p&&p.fg==null)p.fg=isF()?1:0}catch(e){}};
