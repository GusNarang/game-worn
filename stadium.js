/* The player's Week screen, under the lights: a matchup scoreboard, your player card, and the same
   stadium as the front page. It rebuilds the hero after the normal draw and moves the original
   buttons in, so every click handler and add-on keeps working. */
const STFX='<div class="fx" aria-hidden="true"><i class="sky"></i><i class="tw l"><i></i></i><i class="tw r"><i></i></i><i class="beam l"></i><i class="beam r"></i><div class="fld"><i class="fdl"></i></div><i class="haze"></i></div>';
const WXI={rain:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1 0 6Z"/><path d="M9 18l-1 3m5-3-1 3m5-3-1 3"/></svg>',snow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></svg>',clear:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'};
function stadCard(){let face='';try{face=meFace()}catch(e){}const t=team(S.team),cap=typeof capt==='function'&&capt();
 return`<aside class="scard" style="--tp:${t.p};--ts:${t.s}"><div class="pct">${helmet(t,34)}<span><b>${esc(t.name)}</b><small>${esc(t.nick)} · ${esc(cap1(yrName()))}</small></span><em>${esc(S.num)}</em></div><div class="pcm">${face?`<img class="pcbg" alt="" aria-hidden="true" src="${face}"><img id="pcf" alt="${esc(S.name)}" src="${face}">`:''}<b class="pcn">${esc(S.num)}</b></div><div class="pcb"><h2>${esc(S.name)}</h2><p>${POS[S.pos].n}${cap?' · Captain':''}</p><div class="sgr"><span><b>${ovr()}</b><small>Overall</small></span><span><b>${esc(S.role||'')}</b><small>Depth chart</small></span><span><b>${Math.round(S.mor)}</b><small>Morale</small></span></div></div></aside>`}
function stadHero(){const h=document.querySelector('#view .hero');if(!h||h.classList.contains('stad'))return;const g=curGame(),t=team(S.team),post=S.sea.post,row=h.querySelector('.row'),extra=[...h.querySelectorAll('.trl')],rvT=(h.querySelector('.riv')||{}).textContent||'';
 let mid='';
 if(S.retired)mid=`<h1 class="sbig">Retired</h1><p class="sedge">Your playing days are done. Your story is on the Story tab.</p>`;
 else if(g){const o=team(g.opp),ra=Math.round(rat(S.team)),rb=Math.round(rat(g.opp)),d=Math.round((ra-rb)*.6+(g.home&&!g.neu?1.5:g.neu?0:-1.5)),where=g.neu?'Neutral site':g.home?'Home':'Away',wx=S.wx||'clear';
  const side=(x,id,r,me)=>`<div class="stm ${me?'me':''}" style="--tp:${x.p}">${lvRank(id)?`<span class="srk">No. ${lvRank(id)}</span>`:''}${helmet(x,104)}<b>${esc(x.name)}</b><span class="stc">${esc(lvConf(id))}</span><small>${esc(x.nick)} · ${recS(id)||'0-0'}</small><em><i>Rated</i>${r}</em></div>`;
  mid=`<div class="schips"><span class="gch">${esc(weekName())}</span><span>${where}</span><span class="slot">${esc(kickSlot(g))}</span><span class="wx">${WXI[wx]||''}${wx==='clear'?'Clear skies':wx==='rain'?'Rain expected':'Snow expected'}</span>${rvT&&isRiv(S.team,g.opp)?`<span class="rvc">${esc(rvT)}</span>`:''}</div>
  <div class="svs">${side(t,S.team,ra,1)}<div class="svx"><b>VS</b></div>${side(o,g.opp,rb,0)}</div>
  <p class="sedge">${d===0?'Dead even. Somebody has to make a play.':d>0?`You’re favored by about ${d}. Don’t let them hang around.`:`They’re favored by about ${-d}. Nobody expects you to win this one.`}</p>`}
 else{const bye=post&&!S.sea.over;mid=`<div class="schips"><span class="gch">${bye?'Postseason':'Season '+S.season}</span></div><h1 class="sbig">${bye?'Bye week':'Season over'}</h1><p class="sedge">${bye?'You earned a week off. Rest up and watch who you get next.':'That’s the year. See how it ended and get ready for the offseason.'}</p>`}
 h.className='hero stad';h.style.setProperty('--c1',t.p);if(g)h.style.setProperty('--c2',team(g.opp).p);
 h.innerHTML=STFX+`<div class="sh"><div class="sl">${mid}<div class="sact"></div></div>${stadCard()}</div>`;
 const a=h.querySelector('.sact');if(row)a.appendChild(row);extra.forEach(x=>a.appendChild(x));
 document.body.classList.add('m-stad')}
const LhubS=hub;
hub=function(){LhubS();try{if(S&&S.mode!=='coach'&&tab==='week')stadHero()}catch(e){console.error(e)}};

/* ================= the playoffs, under the lights (every level, both modes) ================= */
const POEV={hs:['WPIAL & PIAA playoffs','Four teams in the WPIAL. Win it and the state is next.'],col:['College Football Playoff','Twelve teams. The top four get a week off.'],pro:['The road to the Super Bowl','Seven teams in each conference. Only the top seed rests.']};
function poStatus(T){const p=S.sea.post,me=S.team,live=fieldSet(),G_=live&&p.seeds||seedGroups(),g=G_.find(x=>x.includes(me)),sd=g?g.indexOf(me)+1:0;
 if(p&&p.champ===me)return['gold','Champions'];
 if(live){if(!g)return['out','Missed the field'];const all=T.cols.flatMap(c=>c[1]);if(all.some(m=>m.w&&(m.a===me||m.b===me)&&m.w!==me))return['out','Eliminated'];if(p&&p.champ)return['out','Season over'];if((p.bye||[]).includes(me))return['in','Bye · '+sd+' seed'];return['in','Alive · '+sd+' seed']}
 if(g)return['in','In · '+sd+' seed'];const l=poList(),k=l.L.indexOf(me)+1-l.cut;return k>0&&k<=2?['bub','On the bubble · '+k+' out']:['out',k>0?k+' spots out':'Out of the race']}
function poRoad(T){const me=S.team;let idx=T.cols.map((_,i)=>i);if(T.mirror){const nfc=(TEAMS[me].conf||'').startsWith('NFC');idx=nfc?[6,5,4,3]:[0,1,2,3]}
 let dead=false;return idx.map(i=>{const[n,ms]=T.cols[i],m=ms.find(x=>x.a===me||x.b===me);let st='ahead',sc='';if(dead)st='gone';else if(m){if(m.w){st=m.w===me?'won':'lost';sc=(m.a===me?m.x+'-'+m.y:m.y+'-'+m.x);if(st==='lost')dead=true}else{const o=m.a===me?m.b:m.a;st='next';sc=o?'vs '+short(team(o)):'Waiting'}}else if(S.stage==='col'&&i===0&&T.seed[me]&&T.seed[me]<=4){st='bye';sc='Bye'}return{n:n.replace(/^(AFC|NFC) championship/,'Conference title').replace(/^(AFC|NFC) wild card/,'Wild card'),st,sc}})}
function poList(){const me=S.team,st=S.stage;let L,cut;if(st==='hs'){L=tbl(HS_IDS);cut=4}else if(st==='col'){L=poll();cut=12}else{const cf=(TEAMS[me].conf||'AFC').slice(0,3),seeds=seedGroups()[cf==='AFC'?0:1],rest=tbl(Object.keys(PRO_RAW).filter(d=>d.startsWith(cf)).flatMap(d=>PRO_RAW[d].map(r=>r[0])).filter(i=>!seeds.includes(i)));L=[...seeds,...rest];cut=7}return{L,cut}}
function poBubble(){const me=S.team,st=S.stage,{L,cut}=poList();
 const show=L.slice(0,cut+3),mi=L.indexOf(me);
 const row=(id,i)=>`<div class="bw ${id===me?'me':''} ${i<cut?'in':'out'}"><i>${i+1}</i>${helmet(team(id),26)}<span>${esc(short(team(id)))}</span><b>${recS(id)||'0-0'}</b><em>${i<cut?'In':'Out'}</em></div>`;
 return`<section class="pos"><div class="poh2"><h2>Bubble watch</h2><span>${st==='col'?'Top 12 in the poll':st==='hs'?'Top 4 in the WPIAL':'Top 7 in the '+(TEAMS[me].conf||'').slice(0,3)}</span></div><div class="bws">${show.map((id,i)=>(i===cut?'<div class="cutl"><span>The cut line</span></div>':'')+row(id,i)).join('')}${mi>=show.length?'<div class="gapl">···</div>'+row(me,mi):''}</div></section>`}
const LbracketPage=bracketPage;
bracketPage=function(){try{const T=bracketTree(),[h,s]=bracketLead(),p=S.sea.post,ev=POEV[S.stage],stt=poStatus(T),road=poRoad(T),live=fieldSet(),left=p?0:S.sea.weeks.length-S.sea.wk,champ=p&&p.champ,old=LbracketPage(),tmp=document.createElement('div');tmp.innerHTML=old;
  const extra=[...tmp.querySelectorAll('.pad>.sec')].map(x=>x.outerHTML.replace('class="sec"','class="pos"')).join(''),t=team(S.team);
  queueMicrotask(()=>{document.body.classList.add('m-stad','m-po');document.body.style.setProperty('--po',t.p)});
  return`<div class="pad po" data-s="1"><header class="poh" style="--c1:${t.p}">${STFX}<div class="poc"><div class="pol"><p class="poev"><span>${S.season}</span>${esc(ev[0])}</p><h1>${esc(h)}</h1><p class="pos_">${esc(s)}</p><div class="schips"><span class="pst ${stt[0]}">${esc(stt[1])}</span>${left?`<span>${left} ${left>1?'weeks':'week'} left in the season</span>`:''}<span>${esc(ev[1])}</span></div></div><div class="potr"><img src="art/trophy1.webp" alt=""><b>${champ?esc(short(team(champ))):'Still out there'}</b><small>${champ?'Champions':'Champion'}</small></div></div></header>
  <section class="pos rdw"><div class="poh2"><h2>Your road</h2><span>${esc(team(S.team).name)}</span></div><ol class="rd">${road.map(r=>`<li class="${r.st}"><i></i><b>${esc(r.n)}</b><small>${esc(r.st==='won'?'Won '+r.sc:r.st==='lost'?'Lost '+r.sc:r.st==='next'?r.sc:r.st==='bye'?'Bye':r.st==='gone'?'—':live?'If you get there':'Get in first')}</small></li>`).join('')}</ol></section>
  ${!live?poBubble():''}
  <section class="pos bkp"><div class="poh2"><h2>The bracket</h2><span>${live?'Live':'Projected if it ended today'}</span></div>${bracketHTML()}</section>${extra}</div>`}catch(e){console.error(e);return LbracketPage()}};

/* ================= the other tabs, under the lights ================= */
const TABEYE={season:'The season',team:'The roster',player:'Your player',legacy:'Your story',bracket:''};
function nightTab(){const v=document.querySelector('#view');if(!v)return;const t=team(S.team),b=document.body;
 b.classList.add('m-stad','m-po','m-night');b.style.setProperty('--po',t.p);
 v.querySelectorAll('.pad>header.ph').forEach(h=>{if(h.classList.contains('phs'))return;h.classList.add('phs');h.style.setProperty('--c1',t.p);h.insertAdjacentHTML('afterbegin',STFX);
  const ey=TABEYE[tab];if(ey){const h1=h.querySelector('h1');if(h1)h1.insertAdjacentHTML('beforebegin',`<p class="phe"><span>${S.season}</span>${esc(ey)} · ${esc(t.name)}</p>`)}})}
const LhubN=hub;
hub=function(){LhubN();try{if(S&&S.mode!=='coach'&&tab!=='bracket')nightTab()}catch(e){console.error(e)}};

/* ================= the trophy case ================= */
const TCG='<defs><linearGradient id="tcg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".45" stop-color="#e0ae3a"/><stop offset="1" stop-color="#8a6413"/></linearGradient></defs>';
const TCI={bell:'<path d="M32 9c-10 0-15 8-15 19v10l-6 8h42l-6-8V28c0-11-5-19-15-19z"/><circle cx="32" cy="51" r="5"/><rect x="29" y="3" width="6" height="7" rx="3"/>',
 bucket:'<path d="M13 22h38l-6 34H19z"/><path d="M13 22c0-14 38-14 38 0" fill="none" stroke="url(#tcg)" stroke-width="3"/><rect x="11" y="20" width="42" height="5" rx="2"/>',
 axe:'<rect x="29" y="6" width="6" height="54" rx="3" transform="rotate(20 32 32)"/><path d="M30 8c10-4 22 0 24 12-6 4-16 4-22 0z"/>',
 boot:'<path d="M20 6h16v30l14 6c5 2 6 6 6 10v6H12V40c0-4 4-6 8-8z"/>',hat:'<path d="M20 38c0-16 4-28 12-28s12 12 12 28z"/><ellipse cx="32" cy="42" rx="26" ry="7"/>',
 egg:'<ellipse cx="32" cy="30" rx="15" ry="20"/><rect x="18" y="50" width="28" height="8" rx="2"/>',lantern:'<rect x="20" y="16" width="24" height="34" rx="5"/><rect x="24" y="8" width="16" height="8" rx="2"/><rect x="16" y="50" width="32" height="6" rx="2"/>',
 anvil:'<path d="M8 18h40c0 8 8 10 10 10H44v8h-6l6 12H18l6-12h-6v-8c-6 0-10-4-10-18z"/>',shield:'<path d="M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z"/>',
 helmet:'<path d="M10 36C10 20 20 10 34 10s22 10 22 22v8H38l-4 10H20c-6 0-10-6-10-14z"/><path d="M40 34h18" stroke="url(#tcg)" stroke-width="3"/>',
 hammer:'<rect x="29" y="20" width="6" height="40" rx="3"/><rect x="14" y="8" width="36" height="14" rx="3"/>',megaphone:'<path d="M10 26h10l26-14v40L20 38H10z"/><rect x="18" y="38" width="8" height="16" rx="3"/>',
 kettle:'<path d="M14 30c0-10 8-16 18-16s18 6 18 16v14c0 6-4 10-10 10H24c-6 0-10-4-10-10z"/><path d="M50 30l10-6"  stroke="url(#tcg)" stroke-width="4"/><rect x="28" y="8" width="8" height="6" rx="3"/>',
 oar:'<rect x="29" y="4" width="6" height="38" rx="3"/><path d="M24 40h16l-2 20h-12z"/>',cup:'<path d="M18 8h28v14c0 10-6 16-14 16S18 32 18 22z"/><path d="M18 12H8c0 10 4 14 10 14M46 12h10c0 10-4 14-10 14" fill="none" stroke="url(#tcg)" stroke-width="3"/><rect x="28" y="38" width="8" height="10"/><rect x="18" y="48" width="28" height="8" rx="2"/>',
 jersey:'<path d="M22 8l10 4 10-4 14 8-6 12-6-3v31H20V25l-6 3-6-12z"/>',star:'<path d="M32 6l7 16 17 1-13 11 4 17-15-9-15 9 4-17L8 23l17-1z"/>'};
function tcIcon(n){const l=n.toLowerCase(),k=Object.keys(TCI).find(k=>l.includes(k))||(/axe/.test(l)?'axe':/brawl|bowl trophy|game trophy|trophy/.test(l)?'cup':/boot/.test(l)?'boot':/shillelagh|spike|pickaxe|shovel|rail/.test(l)?'hammer':/mailbox/.test(l)?'lantern':'cup');return`<svg class="tci" viewBox="0 0 64 64" aria-hidden="true">${TCG}<g fill="url(#tcg)">${TCI[k]}</g></svg>`}
function tcKind(n){if(/champion$/i.test(n))return'ch';if(/winner$/i.test(n))return'bw';if(/Player of the Year|All-|Heisman|MVP|Rookie|Pro Bowl|Mr\.|Coach of the Year|Award|Hall of Fame/i.test(n))return'aw';if(/record:|retired/i.test(n))return'hn';return'rv'}
const TCK=[['ch','Championships','art/trophy1.webp'],['bw','Bowl games','art/trophy2.webp'],['rv','Rivalry trophies',''],['aw','Awards','art/trophy3.webp'],['hn','Records and honors','']];
function trophyCase(){const L=S.tro||[],by={};L.forEach(([n,y,tm])=>{const k=tcKind(n),key=k+'|'+n;const o=(by[key]=by[key]||{n,k,ys:[],tms:[],tm});o.ys.push(y);o.tms.push(tm)});const all=Object.values(by);
 const tile=x=>{const art=TCK.find(c=>c[0]===x.k)[2];return`<div class="tct k_${x.k}"><div class="tcm">${art?`<img src="${art}" alt="">`:x.k==='hn'?tcIcon(/retired/i.test(x.n)?'jersey':'star'):tcIcon(x.n)}${x.ys.length>1?`<em>×${x.ys.length}</em>`:''}</div><b>${esc(x.n.replace(/ winner$/,''))}</b><small>${new Set(x.tms).size>1?x.ys.map((y,i)=>y+' '+esc(short(team(x.tms[i])))).join(', '):x.ys.join(', ')+(x.tm&&x.tm!==S.team?' · '+esc(short(team(x.tm))):'')}</small></div>`};
 const cnt=k=>L.filter(t=>tcKind(t[0])===k).length;
 return`<section class="sec tcs"><div class="tch"><h2>Trophy case</h2><div class="tcc">${TCK.filter(c=>c[0]!=='hn').map(c=>`<span><b>${cnt(c[0])}</b>${c[1]}</span>`).join('')}</div></div>${all.length?TCK.filter(c=>all.some(x=>x.k===c[0])).map(c=>`<div class="tcg"><p class="tcl">${c[1]}</p><div class="tcsh">${all.filter(x=>x.k===c[0]).map(tile).join('')}</div></div>`).join(''):`<div class="tcemp"><div class="tcsh ghost">${['Championships','Bowl games','Rivalry trophies'].map(x=>`<div class="tct"><div class="tcm"></div><b>${x}</b><small>Not yet</small></div>`).join('')}</div><p class="mut">Empty shelves for now. Win a rivalry game, a bowl or a title and it shows up here.</p></div>`}</section>`}
function tcPlace(){const v=document.querySelector('#view');if(!v||v.querySelector('.tcs'))return;
 if(S.mode!=='coach'&&tab==='legacy'){const h=[...v.querySelectorAll('h2')].find(h=>h.textContent.trim()==='Trophy case'),sec=h&&h.closest('section');if(!sec)return;sec.outerHTML=trophyCase();const sc=v.querySelector('.tcs'),sh=sc.closest('.sheet'),ph=v.querySelector('.pad>header.ph');if(sh)sh.prepend(sc);else if(ph)ph.after(sc)}
 else if(S.mode==='coach'){const h=[...v.querySelectorAll('h2')].find(h=>h.textContent.trim()==='Trophies');if(!h)return;const l=h.nextElementSibling;if(l&&l.classList.contains('list'))l.remove();const sec=h.closest('section');h.remove();sec.insertAdjacentHTML('afterend',trophyCase())}
 else if(tab==='player'){const ph=v.querySelector('.pad>header.ph');if(ph&&!ph.querySelector('.tcgo')){const n=(S.tro||[]).length;const b=document.createElement('button');b.className='tcgo';b.innerHTML=`${tcIcon('cup')}<span>Trophy case · ${n}</span>`;b.onclick=()=>{Snd.play('tap');tab='legacy';hub();setTimeout(()=>{const s=document.querySelector('.tcs');s&&s.scrollIntoView({behavior:'smooth',block:'start'})},60)};(ph.querySelector('.row')||ph).append(b)}}}
const LhubT=hub;hub=function(){LhubT();try{tcPlace()}catch(e){console.error(e)}};
const LcoachHubT=coachHub;coachHub=function(...a){const r=LcoachHubT(...a);try{tcPlace()}catch(e){console.error(e)}return r};

/* level flavor: rankings, conferences, TV windows */
function lvRank(id){if(S.stage!=='col')return 0;try{const i=poll().indexOf(id);return i>=0&&i<25?i+1:0}catch(e){return 0}}
function lvConf(id){const c=TEAMS[id]&&TEAMS[id].conf||'';if(S.stage!=='pro')return c;try{const d=Object.keys(PRO_RAW).find(k=>PRO_RAW[k].some(r=>r[0]===id));if(!d)return c;const ids=tbl(PRO_RAW[d].map(r=>r[0])),i=ids.indexOf(id)+1;return d+' · '+i+(i===1?'st':i===2?'nd':i===3?'rd':'th')}catch(e){return c}}
function kickSlot(g){const st=S.stage,op=g.opp,big=typeof pgWhy==='function'&&pgWhy(S.team,op),h=(S.sea.wk*7+(op.charCodeAt(0)||0))%4;
 if(st==='hs')return S.sea.post?'Friday 7:00 PM · Playoffs':'Friday Night · 7:00 PM';
 if(st==='col')return big&&big.big?'Saturday Primetime · 7:30 PM':['Saturday · Noon','Saturday · 3:30 PM','Saturday · 3:30 PM','Saturday · 8:00 PM'][h];
 if(S.sea.post)return'Playoffs · '+(['Saturday 4:30 PM','Sunday 1:00 PM','Sunday 4:30 PM','Saturday 8:15 PM'][h]);
 return big&&big.big?['Sunday Night · 8:20 PM','Monday Night · 8:15 PM','Thursday Night · 8:15 PM'][h%3]:['Sunday · 1:00 PM','Sunday · 1:00 PM','Sunday · 4:25 PM','Sunday · 4:05 PM'][h]}