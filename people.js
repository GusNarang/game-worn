/* People: click any face to see who that is (stats, size, hometown, major, fun facts), and edit how your own player looks.
   Bios are built from the person's name, so they stay the same every time you open them. */

const HOMES=['Aliquippa, PA','McKeesport, PA','Erie, PA','Altoona, PA','Johnstown, PA','Beaver Falls, PA','Monessen, PA','Allentown, PA','Scranton, PA','Harrisburg, PA','Philadelphia, PA','Lancaster, PA','Reading, PA','York, PA','Canton, OH','Massillon, OH','Youngstown, OH','Cleveland, OH','Columbus, OH','Cincinnati, OH','Detroit, MI','Flint, MI','Chicago, IL','Gary, IN','Baltimore, MD','Newark, NJ','Paterson, NJ','Bronx, NY','Buffalo, NY','Atlanta, GA','Valdosta, GA','Miami, FL','Fort Lauderdale, FL','Tampa, FL','Jacksonville, FL','Birmingham, AL','Mobile, AL','New Orleans, LA','Baton Rouge, LA','Jackson, MS','Memphis, TN','Nashville, TN','Charlotte, NC','Columbia, SC','Houston, TX','Dallas, TX','Austin, TX','San Antonio, TX','Odessa, TX','Oklahoma City, OK','Los Angeles, CA','Long Beach, CA','Sacramento, CA','Phoenix, AZ','Las Vegas, NV','Denver, CO','Salt Lake City, UT','Seattle, WA','Honolulu, HI','Omaha, NE'];
const HS_HOMES=['Fox Chapel','Aspinwall','Sharpsburg','O’Hara','Natrona Heights','Tarentum','Brackenridge','Freeport','Sarver','Cheswick','Springdale','Oakmont','Verona','Gibsonia','Wexford','Allison Park','Cranberry','Butler','Kittanning','Harmar','Lower Burrell','New Kensington','Penn Hills','Monroeville'].map(t=>t+', PA');
const MAJORS=['Kinesiology','Business Administration','Communications','Sport Management','Criminal Justice','Psychology','Sociology','Finance','Marketing','Exercise Science','Mechanical Engineering','Civil Engineering','Computer Science','Biology','Nursing','Economics','Political Science','History','Journalism','Film Studies','Education','Supply Chain Management','Accounting','Architecture','Music','Agricultural Science','Hospitality Management','Public Health','Environmental Science','Graphic Design'];
const VIBE=['Quiet leader','Locker room DJ','Film junkie','Class clown','First in, last out','Trash talker','Gentle giant','Perfectionist','Hothead','Team dad','Free spirit','All business'];
const FACTS=[
 'Can solve a Rubik’s Cube in under a minute.','Grew up on a dairy farm and still wakes up at 4:30.','Has a pet tortoise named {pet}.','Taught himself to play the {inst} on YouTube.',
 'Holds his high school record in the {event}.','His {rel} played {sport} in college.','Wears the same pair of socks under his cleats every game day. They have not been washed.','Wants to be a {job} when he’s done playing.',
 'Speaks fluent {lang}.','Pregame meal, every single time: {food}.','Collects {coll}.','Was a state finalist in {sport}.','Hasn’t missed a class since seventh grade.',
 'Has never seen a single {movie} movie and refuses to start.','Can dunk, despite what the scouting report says about his vertical.','Reads two books a month, mostly history.','Owns {n} pairs of sneakers.',
 'Cuts his teammates’ hair before every road trip.','Is scared of birds. All birds.','Built his own gaming PC in eighth grade.','Has a 4.0 GPA in his major.','Drives a {car} with 200,000 miles on it.',
 'Learned to cook from his grandmother and makes Sunday dinner for the whole position room.','Started playing football only because his older brother needed a ride to practice.','Ran a lemonade stand that made $3,000 one summer.','Volunteers at a youth camp back home every summer.',
 'Is the team’s best ping-pong player and will tell you about it.','Got his number from his {rel}.','Writes the date of every game on his wrist tape.','Can name every state capital in under a minute.'];
const COACH_FACTS=['Gets to the office at 4:{mm} every morning.','Has not missed a practice in {yrs} years.','Keeps every game ball in his basement.','Draws up plays on napkins at dinner, then takes the napkins home.','Played {sport} in college before switching to football.','Married with {kids} kids. All of them can read a defense.','Drinks {cups} cups of coffee a day.','Was a high school {job} before he got into coaching.','Has a whiteboard in his shower.','Runs a marathon every spring.','Never wears a headset on the sideline. Says it slows him down.','Grew up a ballboy for a pro team.'];
const FILL={pet:['Tank','Shelly','Coach','Rocket','Bubba','Turbo'],inst:['piano','guitar','drums','saxophone','violin','trumpet'],event:['100 meters','shot put','long jump','high jump','400 meters','discus'],rel:['dad','uncle','mom','grandpa','older brother','aunt'],sport:['basketball','baseball','wrestling','track','soccer','lacrosse','hockey','volleyball'],job:['firefighter','teacher','dentist','engineer','chef','pilot','lawyer','nurse','architect'],lang:['Spanish','French','Portuguese','Tagalog','Arabic','Polish','Italian','Korean'],food:['chicken parm and a sleeve of saltines','pancakes and grits','a turkey sub with extra pickles','his mom’s jollof rice','pierogies','spaghetti and two bananas','a cheesesteak','plain white rice and salmon'],coll:['vintage jerseys','vinyl records','sports cards','sneakers','comic books','coins'],movie:['Star Wars','Harry Potter','Marvel','Fast & Furious','Lord of the Rings'],car:['minivan','1998 pickup','hatchback','station wagon'],n:['3','6','11','40','85','140'],mm:['30','45','15','50'],kids:['two','three','four','five'],cups:['2','3','4','6'],yrs:['9','14','19','23']};
const NICK=['Tank','Flash','Hammer','Smooth','Ice','Showtime','Rook','Boogie','Diesel','Biscuit','Moose','Juice','Mighty Mouse','Sauce','Hollywood','Bulldog','Professor','Truck'];
const HTW={QB:[73,77,205,235],RB:[68,72,195,225],WR:[70,76,180,215],TE:[75,78,240,262],OL:[75,79,295,330],DL:[73,78,265,315],LB:[72,76,225,250],CB:[69,73,180,200],S:[71,74,195,215],K:[70,74,180,205],EDGE:[74,78,245,270]};
const CLS=['Freshman','Sophomore','Junior','Senior'];
const posName=k=>typeof PGN!=='undefined'&&PGN[k]?PGN[k][1]:typeof POS!=='undefined'&&POS[k]?POS[k].n:(k||'');
const ft=v=>Math.floor(v/12)+'′'+(v%12)+'″';

/* the facts about one person, always the same for the same name */
/* where a player actually played, from the season-by-season history, in order */
function almaOf(P){if(!P)return null;const seen=[],add=i=>{if(i&&TEAMS[i]&&!seen.includes(i))seen.push(i)};add(P.alma&&P.alma.hs);(P.hist||[]).slice().reverse().forEach(h=>add(h.team));add(P.alma&&P.alma.col);add(P.team);
 const by=st=>seen.filter(i=>TEAMS[i].stage===st);return{hs:by('hs')[0]||(P.alma&&P.alma.hs)||null,hss:by('hs'),cols:by('col'),pros:by('pro')}}
/* a coach who used to be your player: recover the schools from the retired player save */
function myAlma(){if(!S)return null;if(S.mode!=='coach')return almaOf(S);if(S.alma&&S.alma.cols)return S.alma;try{const sv=load();if(sv&&sv.retired&&sv.name===S.name){S.alma=almaOf(sv);if(!S.home&&sv.home)S.home=sv.home;if(!S.major&&sv.major)S.major=sv.major;return S.alma}}catch(e){}return null}
const almaN=l=>l.map(i=>TEAMS[i].name).join(', ');
function bio(who,t){const me=who.me,coach=!!who.k,nm=me?S.name:who.n||'',r=FACE.rnd(nm+'|bio'),R=(a,b)=>a+r()*(b-a),pk=l=>l[Math.floor(r()*l.length)],st=(t&&t.stage)||S.stage;
 const pos=me?S.pos:who.p,h=HTW[pos]||HTW.LB,yr=me?(S.stage==='pro'?null:Math.min(4,S.year)):who.y,age=me?S.age:coach?who.age:who.a||(st==='hs'?14+(yr||1):st==='col'?17+(yr||1):Math.round(R(22,31)));
 const fill=s=>s.replace(/\{(\w+)\}/g,(_,k)=>pk(FILL[k]||['']));const facts=[];const pool=(coach?COACH_FACTS:FACTS).slice().filter(f=>!(me&&coach&&/in college before|before he got into coaching|Married with/.test(f)));for(let i=0;i<3;i++)facts.push(fill(pool.splice(Math.floor(r()*pool.length),1)[0]));if(me&&coach&&typeof isF==='function'&&isF())facts.forEach((f,i)=>facts[i]=f.replace(/\bhis\b/g,'her').replace(/\bhim\b/g,'her').replace(/\bhe\b/g,'she'));
 const col=pk(COL_IDS.map(i=>TEAMS[i].name)),inches=Math.round(R(h[0],h[1])-(st==='hs'&&yr<3?1.5:0)),lbs=Math.round(R(h[2],h[3])*(st==='hs'?.88+(yr||1)*.02:1)/1)*1;
 return{nm,pos,age,yr,coach,me,
  home:me&&S.home?S.home:st==='hs'&&!coach?pk(HS_HOMES):pk(HOMES),major:me&&S.major?S.major:pk(MAJORS),col:me&&S.colT?TEAMS[S.colT].name:me&&myAlma()?(almaN(myAlma().cols)||null):col,hs:me&&myAlma()&&myAlma().hs?TEAMS[myAlma().hs].name:null,pro:me&&myAlma()&&myAlma().pros.length?almaN(myAlma().pros):null,vibe:pk(VIBE),nick:r()<.45?pk(NICK):null,
  ht:ft(inches),wt:Math.round(lbs/1)+' lb',facts,stops:coach?[...Array(Math.max(1,Math.min(4,Math.floor((age-26)/7))))].map(()=>[pk([...COL_IDS,...HS_IDS].map(i=>TEAMS[i].name)),pk(['Graduate assistant','Position coach','Recruiting coordinator','Special teams coordinator','Assistant head coach'])]):[]}}

function bioHTML(who,t){t=t||team(S.team);const b=bio(who,t),st=t.stage,row=(k,v)=>v?`<div><span>${k}</span><b>${esc(String(v))}</b></div>`:'';let rows='',stats='';
 if(b.coach){const q=who;rows=row('Job',coRole(q.k))+row('Style',coName(q))+row('Age',b.age)+row('Salary',money(coSal(q))+' a year')+row('Hometown',b.home)+row('Played at',b.col)+row('Degree',b.major)+row('Personality',b.vibe);
  stats=`<p class="bio_s">${esc(coWhat(q))}.</p><h3>Coaching stops</h3><ul class="bio_l">${b.stops.map(([s,j])=>`<li>${esc(j)}, ${esc(s)}</li>`).join('')}</ul>`}
 else{const cls=st==='pro'?null:b.yr?CLS[Math.max(0,Math.min(3,b.yr-1))]:null,ovr_=b.me?Math.round(ovr()):who.o!=null?Math.round(who.o):null;
  rows=row('Position',posName(b.pos))+row('Number',b.me?S.num:who.num)+row(cls?'Class':'Age',cls||b.age)+row('Height',b.ht)+row('Weight',b.wt)+row('Hometown',b.home)+(st==='col'?row('Major',b.major):st==='pro'?row('College',b.col)+row('Studied',b.major):row('Wants to study',b.major))+row('Personality',b.vibe)+(b.nick?row('Nickname','“'+b.nick+'”'):'');
  if(ovr_!=null)rows+=row('Rating',ovr_);if(who.dv)rows+=row('Potential',who.dv>1.35?'Rising fast':who.dv>1.05?'Still growing':who.dv<.65?'Maxed out':'Steady');
  if(who.inj>0)rows+=row('Status','Hurt, out '+wks(who.inj));if(st==='pro'&&who.sal)rows+=row('Contract','$'+who.sal+'M, '+who.yrs+(who.yrs===1?' year':' years'));
  const sl=b.me?(S.sea&&S.sea.stats&&S.sea.grades&&S.sea.grades.length?statLine(S.sea.stats):''):who.s&&typeof pline==='function'?pline(who):'';
  if(b.me)stats=`<h3>This season</h3><p class="bio_s">${esc(sl||'No stats yet.')}</p>`;else if(sl)stats=`<h3>This season</h3><p class="bio_s">${esc(sl)}</p>`;
  if(who.w!=null&&who.l!=null&&S.nem&&who===S.nem)stats+=nemG`<h3>Against you</h3><p class="bio_s">You’re ${who.w}-${who.l} against him.</p>`}
 return`<div class="bio"><div class="bio_g">${rows}</div>${stats}<h3>${b.me?'About you':'Fun facts'}</h3><ul class="bio_l">${b.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`}

async function showBio(e){if(!e||!e.who)return;const{who,t,n}=e;if(who.me)return showMe();const nm=who.n||t.name,big=jers(t,who.k?'':(who.num!=null?who.num:n),150,who);
 await ask(nm,`<div class="bioh">${big}<div><b>${esc(t.name)}</b><span>${who.k?coRole(who.k):posName(who.p)}</span></div></div>${bioHTML(who,t)}`,['Close'])}
async function showMe(){const t=team(S.team);const i=await ask(S.name,`<div class="bioh">${jers(t,S.num,150,{me:1})}<div><b>${esc(t.name)}</b><span>${posName(S.pos)}</span></div></div>${bioHTML({me:1},t)}`,['Edit your player','Close']);if(i===0)editMe()}

/* any face opens its profile; on the coach roster the row's own card shows it instead */
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('svg.fc[data-pf]');if(!f||f.closest('.dlg')||f.closest('[data-pl]'))return;const r=FACE.REG.get(+f.dataset.pf);if(!r)return;e.preventDefault();e.stopPropagation();Snd.play('tap');showBio(r)},true);

/* ---- edit your player ---- */
const HS_STY=[['fade','Fade'],['buzz','Buzz'],['waves','Waves'],['crop','Crop'],['part','Side part'],['messy','Messy'],['slick','Slicked'],['hightop','High top'],['twists','Twists'],['locs','Locs'],['bald','Bald']];
const HC_L=[['black','Black'],['dkbrown','Dark brown'],['brown','Brown'],['ltbrown','Light brown'],['blond','Blond'],['red','Red']];
const BD_L=[['none','Clean'],['stubble','Stubble'],['mus','Mustache'],['goatee','Goatee'],['full','Full beard']];
const IR_L=[['dkbrown','Dark brown'],['brown','Brown'],['hazel','Hazel'],['green','Green'],['blue','Blue'],['gray','Gray']];
function editMe(){const t=team(S.team),cm=S.mode==='coach',d={col:S.colT||(myAlma()&&myAlma().cols.slice(-1)[0])||'',name:S.name,num:S.num,major:S.major||bio({me:1},t).major,home:S.home||bio({me:1},t).home,look:{...(S.look||{})}};let busyE=0;
 const prev=()=>{const L=d.look,o={p:t.p,s:t.s,coach:cm,age:cm?(S.age||40)+(S.hc.yrs||0):S.age,look:Object.keys(L).length?L:null},seed=d.name+'|me'+(L.v||'');const img=modal.querySelector('#lkI');if(img)img.src=FACE.url(seed,o)};
 const chips=(g,l,cur)=>`<div class="lk_c" data-g="${g}">${l.map(([k,n])=>`<button type="button" data-v="${k}" aria-pressed="${cur===k}">${n}</button>`).join('')}</div>`;
 const draw=()=>{const L=d.look;modal.innerHTML=`<div class="dlg lk" role="dialog" aria-modal="true" aria-label="Edit your ${cm?'coach':'player'}"><h2>Edit your ${cm?'coach':'player'}</h2><div class="lk_w"><div class="lk_p"><img id="lkI" alt="Your player" width="200" height="200"><button type="button" class="alt sm" id="lkN">New face shape</button></div><div class="lk_f">
  <div class="f2"><div><label for="lkName">Name</label><input id="lkName" maxlength="22" value="${esc(d.name)}"></div>${cm?`<div><label for="lkCol">Played at</label><select id="lkCol" class="sel"><option value="">Pick a school</option>${COL_IDS.slice().sort((a,b)=>TEAMS[a].name.localeCompare(TEAMS[b].name)).map(i=>`<option value="${i}" ${i===d.col?'selected':''}>${esc(TEAMS[i].name)}</option>`).join('')}</select></div>`:`<div><label for="lkNum">Number</label><input id="lkNum" inputmode="numeric" maxlength="2" value="${esc(String(d.num))}"></div>`}</div>
  <div class="f2"><div><label for="lkHome">Hometown</label><input id="lkHome" maxlength="28" value="${esc(d.home)}"></div><div><label for="lkMaj">${cm?'Degree':'Major'}</label><select id="lkMaj" class="sel">${MAJORS.map(m=>`<option ${m===d.major?'selected':''}>${m}</option>`).join('')}</select></div></div>
  <span class="lab">Skin tone</span><div class="lk_c lk_sk" data-g="tone">${FACE.SKIN.map((c,i)=>`<button type="button" data-v="${i}" aria-pressed="${L.tone===i}" aria-label="Tone ${i+1}" style="background:rgb(${c.join(',')})"></button>`).join('')}</div>
  <span class="lab">Hair</span>${chips('hs',HS_STY,L.hs)}<span class="lab">Hair color</span>${chips('hc',HC_L,L.hc)}<span class="lab">Facial hair</span>${chips('beard',BD_L,L.beard)}<span class="lab">Eyes</span>${chips('iris',IR_L,L.iris)}
  <span class="lab">Extras</span><div class="lk_c" data-g="x"><button type="button" data-v="eb" aria-pressed="${!!L.eb}">Eye black</button><button type="button" data-v="gl" aria-pressed="${!!L.gl}">Glasses</button></div>
  </div></div><div class="opts"><button id="lkS" class="hot"><span>Save</span></button><button id="lkX"><span>Cancel</span></button></div></div>`;prev()};
 draw();
 modal.onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.parentElement&&b.parentElement.dataset.g,L=d.look;
  if(b.id==='lkX'){modal.innerHTML='';modal.onclick=modal.oninput=modal.onchange=null;return}
  if(b.id==='lkS'){S.name=d.name.trim()||S.name;if(cm){S.hc.name=S.name;if(d.col)S.colT=d.col}else{const n=parseInt(d.num,10);if(n>=0&&n<=99)S.num=n}S.major=d.major;S.home=d.home.trim()||d.home;S.look=L;save();modal.innerHTML='';modal.onclick=modal.oninput=modal.onchange=null;Snd.play('good');toast('Looking good.');cm?coachHub():hub();return}
  if(b.id==='lkN'){L.v=(L.v||0)+1;prev();return}
  if(!g)return;const v=b.dataset.v;Snd.play('tap');if(g==='x')L[v]=L[v]?0:1;else if(g==='tone')L.tone=+v;else L[g]=v;
  b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(g==='x'?!!L[x.dataset.v]:String(L[g])===x.dataset.v)));prev()};
 modal.oninput=e=>{const id=e.target.id;if(id==='lkName'){d.name=e.target.value;prev()}else if(id==='lkNum'){e.target.value=e.target.value.replace(/\D/g,'');d.num=e.target.value}else if(id==='lkHome')d.home=e.target.value};
 modal.onchange=e=>{if(e.target.id==='lkMaj')d.major=e.target.value;if(e.target.id==='lkCol')d.col=e.target.value}}

/* the Player tab gets a way in */
const _vPlayer2=vPlayer;
vPlayer=function(v){_vPlayer2(v);const h=v.querySelector('.ph');if(h&&S.mode!=='coach'){h.classList.add('mph');h.insertAdjacentHTML('afterbegin',`<button class="mface" id="faceMe" aria-label="Your profile">${jers(team(S.team),S.num,200,{me:1})}</button>`);$('#faceMe').onclick=e=>{e.stopPropagation();showMe()}}if(h&&S.mode!=='coach'&&!S.retired){h.insertAdjacentHTML('beforeend',`<div class="row" style="gap:10px;margin-top:12px"><button class="alt sm" id="edMe">Edit your player</button><button class="alt sm" id="bioMe">Your profile</button></div>`);$('#edMe').onclick=editMe;$('#bioMe').onclick=showMe}};

/* ---- your head coach's profile ---- */
function coachMeHTML(){const H=S.hc,t=team(S.team),b=bio({me:1,k:'hc'},t),row=(k,v)=>v!=null&&v!==''?`<div><span>${k}</span><b>${esc(String(v))}</b></div>`:'',bg=BGS.find(x=>x[0]===H.bg),titles=S.tro.filter(x=>/champion$/i.test(x[0])).length;
 const stops=[];(H.hist||[]).slice().reverse().forEach(h=>{const l=stops[stops.length-1];if(l&&l.t===h.t){l.e=h.s;l.w+=h.w;l.l+=h.l}else stops.push({t:h.t,b:h.s,e:h.s,w:h.w,l:h.l})});
 return`<div class="bio"><div class="bio_g">${row('Record',S.cr[0]+'-'+S.cr[1])+row('Seasons',H.yrs||0)+row('Titles',titles)+row('Age',(S.age||40)+(H.yrs||0))+row('Known as',bg&&bg[1])+row('Reputation',repWord(H.rep))+row('Job security',jobWord(H.sec))+row('Team morale',morWord(H.mor))+row('Hometown',b.home)+row('High school',b.hs)+row(b.hs&&!b.col?'College':'Played at',b.col||(b.hs?'Did not play':null))+row('Pro',b.pro)+row('Degree',b.major)+row('Personality',b.vibe)}</div>
 ${bg?`<p class="bio_s">${esc(bg[2])}.</p>`:''}${(()=>{const A=myAlma(),P2=H.ply||(S.asst&&S.asst.ply);if(!P2&&!(A&&A.cols.length))return'';const path=A?[almaN(A.hss),almaN(A.cols),almaN(A.pros)].filter(Boolean).join(', then '):'';return`<h3>Playing career</h3><p class="bio_s">${P2?esc(POS[P2.pos].n)+'. ':''}${path?esc(path)+'. ':''}${P2?P2.yrs+' pro season'+(P2.yrs===1?'':'s')+'. '+esc(P2.line||''):''}</p>`})()}
 <h3>${stops.length||!S.asst?'Head coaching stops':'Coaching stops'}</h3><ul class="bio_l">${!stops.length&&S.asst&&typeof aTitle==='function'?`<li>${esc(t.name)}, ${S.season}: ${esc(aTitle(S.asst))}</li>`:''}${stops.length?stops.map(s=>`<li>${esc(TEAMS[s.t].name)}, ${s.b===s.e?s.b:s.b+' to '+s.e}: ${s.w}-${s.l}</li>`).join(''):(S.asst?'':`<li>${esc(t.name)}, ${S.season}: first season</li>`)}</ul>
 <h3>Fun facts</h3><ul class="bio_l">${b.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`}
async function showCoachMe(){const t=team(S.team);const i=await ask(S.hc.name,`<div class="bioh">${jers(t,'',150,{me:1})}<div><b>${esc(t.name)}</b><span>Head coach</span></div></div>${coachMeHTML()}`,['Edit your coach','Close']);if(i===0)editMe()}
const _showMe=showMe;
showMe=function(){return S.mode==='coach'?showCoachMe():_showMe()};
