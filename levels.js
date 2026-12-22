/* Your coaching record, level by level: high school, college and the pros, each with its own record, titles, awards and stats.
   Seasons, wins, titles and firings come from the season-by-season history, which is kept in full. Game stats (points, playoff
   record, shutouts, biggest win) are tallied as each game is booked; careers from before this were seeded from the recent game log. */
const LVN={hs:'High school',col:'College',pro:'The pros'},LVO=['hs','col','pro'];
const lvG0=()=>({g:0,pf:0,pa:0,pw:0,pl:0,sh:0,big:null,rv:[0,0]});
function lvTally(g){const H=S.hc;if(!H)return;H.lvlG=H.lvlG||{};const st=TEAMS[g.me]&&TEAMS[g.me].stage;if(!st)return;const L=H.lvlG[st]||(H.lvlG[st]=lvG0()),won=g.u>g.v,post=!/^Week /.test(g.w||'Week');
 L.g++;L.pf+=g.u;L.pa+=g.v;if(post)won?L.pw++:L.pl++;if(g.v===0&&won)L.sh++;if(isRiv(g.me,g.o))L.rv[won?0:1]++;const m=g.u-g.v;if(won&&(!L.big||m>L.big[0]))L.big=[m,g.s,g.o,g.u,g.v]}
function lvSeed(){const H=S.hc;if(!H||H.lvlG)return;H.lvlG={};if(S.clog.length){S.clog.slice().reverse().forEach(lvTally);H.lvlSeed=1}}
{const _bg=bookGame;bookGame=function(){try{lvSeed()}catch(e){}const top=S.clog[0];const r=_bg.apply(this,arguments);try{if(S.clog[0]&&S.clog[0]!==top)lvTally(S.clog[0])}catch(e){console.error(e)}return r}}
/* everything per level */
function lvStats(){const H=S.hc;lvSeed();const out={};const get=st=>out[st]||(out[st]={w:0,l:0,yrs:0,ch:0,fired:0,tm:new Set(),best:null,aw:{},asst:[],cur:null});
 for(const h of H.hist||[]){const st=TEAMS[h.t]&&TEAMS[h.t].stage;if(!st)continue;const L=get(st);L.w+=h.w;L.l+=h.l;L.yrs++;if(h.c)L.ch++;if(h.f)L.fired++;L.tm.add(h.t);const pct=h.w/((h.w+h.l)||1);if(!L.best||pct>L.best.p||pct===L.best.p&&h.w>L.best.w)L.best={p:pct,w:h.w,l:h.l,s:h.s,t:h.t,c:h.c}}
 /* this season, not graded yet */
 if(S.sea&&!S.asst&&!(H.hist||[]).some(h=>h.s===S.season&&h.t===S.team)){const gs=S.clog.filter(x=>x.s===S.season&&x.me===S.team),w=gs.filter(x=>x.u>x.v).length,l=gs.length-w;if(gs.length){const L=get(S.stage);L.w+=w;L.l+=l;L.tm.add(S.team);L.cur={w,l,s:S.season};if(S.sea.post&&S.sea.post.champ===S.team)L.ch++;L.yrs;const pct=w/((w+l)||1);if(!L.best||pct>L.best.p)L.best={p:pct,w,l,s:S.season,t:S.team,c:S.sea.post&&S.sea.post.champ===S.team?1:0}}}
 for(const x of S.tro||[]){const st=TEAMS[x[2]]&&TEAMS[x[2]].stage;if(!st)continue;const L=get(st),a=L.aw[x[0]]||(L.aw[x[0]]=[]);a.push(x[1])}
 for(const a of H.asst||[]){const st=TEAMS[a.tm]&&TEAMS[a.tm].stage;if(st)get(st).asst.push(a)}
 return out}
const pctS=(w,l)=>{const p=w/((w+l)||1);return(p>=1?'1.000':p.toFixed(3).replace(/^0/,''))};
function lvHTML(compact){const all=lvStats(),G=S.hc.lvlG||{},lv=LVO.filter(k=>all[k]&&(all[k].w+all[k].l||all[k].asst.length||Object.keys(all[k].aw).length));if(!lv.length)return'';
 const tot=lv.reduce((a,k)=>[a[0]+all[k].w,a[1]+all[k].l],[0,0]);
 const box=(v,k)=>`<div class="lvb"><b>${v}</b><span>${k}</span></div>`;
 return`<section class="sec lvr"><div class="hd"><h2>Record by level</h2><span class="mut">${tot[0]}-${tot[1]} overall</span></div>${lv.map(k=>{const L=all[k],g=G[k]||lvG0(),aw=Object.entries(L.aw).sort((a,b)=>b[1].length-a[1].length);
  const ppg=g.g?(g.pf/g.g).toFixed(1):null,opg=g.g?(g.pa/g.g).toFixed(1):null;
  return`<div class="lvl"><div class="lvh"><h3>${LVN[k]}</h3><b class="lvrec">${L.w}-${L.l}</b><span class="mut">${pctS(L.w,L.l)}</span></div>
   <div class="lvg">${box(L.yrs+(L.cur?1:0),L.yrs+(L.cur?1:0)===1?'Season':'Seasons')}${box(L.ch,L.ch===1?'Title':'Titles')}${box(g.pw+g.pl?g.pw+'-'+g.pl:'None','Playoff record')}${box(L.tm.size,L.tm.size===1?'Team':'Teams')}${compact?'':box(ppg?ppg+' / '+opg:'—','Points per game, for / against')+box(g.sh,'Shutouts')+box(g.rv[0]+g.rv[1]?g.rv[0]+'-'+g.rv[1]:'None','Rivalry games')+box(L.fired,'Times fired')}</div>
   ${compact?'':`<div class="list lvx">${L.best?`<div><b>Best season</b><span class="end">${L.best.w}-${L.best.l}, ${esc(TEAMS[L.best.t].name)}, ${L.best.s}${L.best.c?', champions':''}</span></div>`:''}${g.big?`<div><b>Biggest win</b><span class="end">${g.big[3]}-${g.big[4]} over ${esc(TEAMS[g.big[2]].name)}, ${g.big[1]}</span></div>`:''}${L.asst.length?`<div><b>As an assistant</b><span class="end">${L.asst.length} season${L.asst.length===1?'':'s'}, ${L.asst.map(a=>esc(a.role)).filter((x,i,a)=>a.indexOf(x)===i).join(', ')}</span></div>`:''}</div>`}
   <div class="lvaw">${aw.length?aw.map(([n,ys0])=>{const ys=[...new Set(ys0)].sort();return`<span class="chip"><b>${esc(n)}</b>${ys.length>1?' ×'+ys.length:''} <small>${ys.join(', ')}</small></span>`}).join(''):'<span class="mut">No awards at this level yet.</span>'}</div></div>`}).join('')}
  ${S.hc.lvlSeed&&!compact?'<p class="mut" style="margin-top:8px;font-size:13px">Points, playoff and rivalry stats count from the games on record. Win-loss, seasons, titles and awards cover your whole career.</p>':''}</section>`}
/* the Career tab gets the full breakdown; your profile gets the short one */
{const _vc=vCareer;vCareer=function(){const h=_vc.apply(this,arguments);try{const i=h.indexOf('</header>');return i<0?h+lvHTML():h.slice(0,i+9)+lvHTML()+h.slice(i+9)}catch(e){console.error(e);return h}}}
{const _cm=coachMeHTML;coachMeHTML=function(){const h=_cm.apply(this,arguments);try{const k=h.indexOf('<h3>Head coaching stops')>=0?'<h3>Head coaching stops':'<h3>Coaching stops',i=h.indexOf(k);return i<0?h+lvHTML(1):h.slice(0,i)+lvHTML(1)+h.slice(i)}catch(e){console.error(e);return h}}}
if(!document.getElementById('lvCSS')){const c=document.createElement('style');c.id='lvCSS';c.textContent=`
.lvr .lvl{padding:14px 0;border-top:1px solid rgba(255,255,255,.1)}.lvr .lvl:first-of-type{border-top:0}
.lvr .lvh{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.lvr .lvh h3{margin:0;font:800 20px/1 var(--d);text-transform:uppercase;letter-spacing:.02em}.lvr .lvrec{font:800 26px/1 var(--d)}
.lvr .lvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
.lvr .lvb{background:rgba(255,255,255,.05);border-radius:10px;padding:9px 11px;display:grid;gap:3px}.lvr .lvb b{font:800 19px/1.1 var(--d)}.lvr .lvb span{font-size:12px;opacity:.7}
.lvr .lvx{margin-top:10px}.lvr .lvaw{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.lvr .chip{background:rgba(255,255,255,.07);border-radius:999px;padding:5px 11px;font-size:13px}.lvr .chip small{opacity:.65;margin-left:4px}
.bio .lvr{margin:16px 0 6px;padding:0;background:none;border:0}`;document.head.append(c)}

/* ---- player mode: the same breakdown, level by level ---- */
const PTOP=/^(PIAA state|National|Super Bowl) champion$/;
function plvStats(){const out={},get=st=>out[st]||(out[st]={w:0,l:0,yrs:0,rs:0,tm:[],best:null,peak:0,ti:[],ch:[],aw:{},cur:null});
 for(const h of S.hist||[]){const st=TEAMS[h.team]&&TEAMS[h.team].stage;if(!st)continue;const L=get(st);L.yrs++;if(!L.tm.includes(h.team))L.tm.push(h.team);L.peak=Math.max(L.peak,h.ovr||0);if(h.rs){L.rs++;continue}
  const m=/^(\d+)-(\d+)$/.exec(h.rec||'');if(!m)continue;const w=+m[1],l=+m[2];L.w+=w;L.l+=l;const p=w/((w+l)||1);if(!L.best||p>L.best.p||p===L.best.p&&w>L.best.w)L.best={p,w,l,s:h.season,t:h.team,line:h.line}}
 /* the season being played, until it lands in the history */
 if(S.sea&&!(S.hist||[]).some(h=>h.season===S.season)){const r=S.sea.rec&&S.sea.rec[S.team];if(r&&r[0]+r[1]){const L=get(S.stage);L.w+=r[0];L.l+=r[1];L.cur={w:r[0],l:r[1]};if(!L.tm.includes(S.team))L.tm.push(S.team);L.peak=Math.max(L.peak,ovr())}}
 for(const x of S.tro||[]){const st=TEAMS[x[2]]&&TEAMS[x[2]].stage;if(!st||/Hall of Fame|retired$/.test(x[0]))continue;const L=get(st);if(PTOP.test(x[0]))L.ti.push(x);else if(/champion$/i.test(x[0]))L.ch.push(x);else(L.aw[x[0]]||(L.aw[x[0]]=[])).push(x[1])}
 return out}
function plvHTML(){const all=plvStats(),lv=LVO.filter(k=>all[k]&&(all[k].yrs||all[k].cur||Object.keys(S.career[k]||{}).length));if(!lv.length)return'<section class="sec"><h2>Record by level</h2><p class="mut">Play a game to start your totals.</p></section>';
 const tot=lv.reduce((a,k)=>[a[0]+all[k].w,a[1]+all[k].l],[0,0]),box=(v,k)=>`<div class="lvb"><b>${v}</b><span>${k}</span></div>`;
 const chips=(xs)=>{const g={};xs.forEach(x=>(g[x[0]]||(g[x[0]]=[])).push(x[1]));return Object.entries(g).map(([n,ys0])=>{const ys=[...new Set(ys0)].sort();return`<span class="chip"><b>${esc(n)}</b>${ys.length>1?' ×'+ys.length:''} <small>${ys.join(', ')}</small></span>`}).join('')};
 return`<section class="sec lvr"><div class="hd"><h2>Record by level</h2><span class="mut">${tot[0]}-${tot[1]} overall as a player</span></div>${lv.map(k=>{const L=all[k],sea=L.yrs+(L.cur?1:0),aw=Object.entries(L.aw).sort((a,b)=>b[1].length-a[1].length);
  return`<div class="lvl"><div class="lvh"><h3>${LVN[k]}</h3><b class="lvrec">${L.w}-${L.l}</b><span class="mut">${pctS(L.w,L.l)}</span></div>
   <div class="lvg">${box(sea,sea===1?'Season':'Seasons')}${box(L.ti.length,L.ti.length===1?'Title':'Titles')}${box(L.ch.length,'Other championships')}${box(aw.reduce((a,x)=>a+x[1].length,0),'Awards & trophies')}${box(L.peak||'—','Peak overall')}${box(L.tm.length,L.tm.length===1?'Team':'Teams')}${L.rs?box(L.rs,'Redshirt'):''}</div>
   <div class="list lvx">${L.tm.length?`<div><b>Played for</b><span class="end">${L.tm.map(t=>esc(TEAMS[t].name)).join(', ')}</span></div>`:''}${L.best?`<div><b>Best season</b><span class="end">${L.best.w}-${L.best.l}, ${esc(TEAMS[L.best.t].name)}, ${L.best.s}<br><span class="mut">${esc(L.best.line)}</span></span></div>`:''}</div>
   ${Object.keys(S.career[k]||{}).length?`<h4 class="lvs">Career stats</h4>${statGrid(S.career[k])}`:''}
   <div class="lvaw">${L.ti.length||L.ch.length||aw.length?chips(L.ti)+chips(L.ch)+aw.map(([n,ys0])=>{const ys=[...new Set(ys0)].sort();return`<span class="chip"><b>${esc(n)}</b>${ys.length>1?' ×'+ys.length:''} <small>${ys.join(', ')}</small></span>`}).join(''):'<span class="mut">No awards at this level yet.</span>'}</div></div>`}).join('')}</section>`}
/* swap the plain Career totals on the player tab for the full breakdown */
{const _vp=vPlayer;vPlayer=function(v){const r=_vp.apply(this,arguments);try{const sec=[...v.querySelectorAll('section.sec')].find(s=>{const h=s.querySelector('h2');return h&&h.textContent.trim()==='Career'});if(sec)sec.outerHTML=plvHTML()}catch(e){console.error(e)}return r}}
{const c=document.getElementById('lvCSS');if(c)c.textContent+=`.lvr .lvs{margin:14px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.08em;opacity:.7}`}
