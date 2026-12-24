/* Sim years: run up to ten player seasons, offseasons included, without stopping.
   While AUTO.on every question is answered for you with a sensible pick, drills get a decent score,
   and ceremonies and screens are skipped. One summary of every year comes up at the end. */
const AUTO={on:0,log:[]};
const aTxt=o=>typeof o==='string'?o:(o&&o.t)||'';
const aRetireNow=()=>S.stage==='pro'&&(S.age>=35||ovr()<72&&S.age>=30);
function aPick(h,opts){const T=opts.map(aTxt),f=re=>T.findIndex(t=>re.test(t)),H=String(h||''),or=(i,d=0)=>i>=0?i:d;
 if(opts.length<2)return 0;
 if(/^Signing day/i.test(H)){let b=0,bv=-1;opts.forEach((o,i)=>{const d=String(o&&o.d||''),m=/rated (\d+)/.exec(d),v=(m?+m[1]:0)+(/right away/.test(d)?6:0);if(v>bv){bv=v;b=i}});return b}
 if(/Redshirt/i.test(H))return or(f(/redshirt/i));
 if(/What’s next|College is over/i.test(H)){const d=f(/Declare/);if(d>=0&&(/College is over/.test(H)||S.year>=4||stock().p<=64))return d;return or(f(/Come back/))}
 if(/Results are in/i.test(H))return stock().p>105?or(f(/back to school/i)):or(f(/Stay in|draft night/i));
 if(/Transfer portal/i.test(H))return opts.length-1;
 if(/Summer camp/i.test(H))return RI(0,2);
 if(/underpaid/i.test(H))return or(f(/fair raise/i),opts.length-1);
 const ret=f(/retire|hang (them|it) up/i);
 if(ret>=0)return aRetireNow()?ret:or(T.findIndex((t,i)=>i!==ret),0);
 return 0}
/* answer everything while the autopilot is on */
{const a0=ask;ask=function(h,body,opts){if(AUTO.on){const list=opts||[];if(list.length>1){const i=aPick(h,list);AUTO.dec.push(String(h||'')+': '+aTxt(list[i]));return Promise.resolve(i)}return Promise.resolve(0)}return a0.apply(this,arguments)}}
{const d0=drill;drill=function(){return AUTO.on?Promise.resolve(R0(.45,.85)):d0.apply(this,arguments)}}
{const w0=awardsShow;awardsShow=function(){return AUTO.on?Promise.resolve():w0.apply(this,arguments)}}
{const b0=bracketScreen;bracketScreen=function(){return AUTO.on?Promise.resolve():b0.apply(this,arguments)}}
{const v0=visits;visits=function(){if(!AUTO.on)return v0.apply(this,arguments);S.visL=S.visL||offerList();S.vis=[];return Promise.resolve('sign')}}
{const t0=toast;toast=function(m){if(AUTO.on)return;return t0.apply(this,arguments)}}

async function simYears(n){if(busy||!S||S.mode==='coach'||S.retired)return;n=Math.max(1,Math.min(10,n|0));busy=true;AUTO.on=1;AUTO.log=[];AUTO.dec=[];
 const sp=Snd.play;Snd.play=()=>{};const start={season:S.season,team:S.team,stage:S.stage,ovr:ovr()};
 try{for(let y=0;y<n&&!S.retired;y++){qStart();try{
   const was={team:S.team,stage:S.stage};AUTO.dec=[];let k=0;
   while(!S.sea.over&&k++<60){if(curGame()){newGame();simRest();finishGame()}else closeWeek(null);if(!S.sea.post){['film','drill','lift'].forEach(()=>grow(AK[RI(0,4)],.45));S.gpa=cl(S.gpa-.02,1.8,4)}}
   if(!S.off)S.off='recap';k=0;while(S.off&&k++<30){const step=OFF[S.off];if(!step){S.off=null;break}S.off=await step();save()}
   const h=(S.hist||[]).find(x=>!x.rs)||{},L=S.last||{};
   AUTO.log.push({season:h.season,team:h.team,rec:h.rec,line:h.line,ovr:h.ovr,aw:(L.aw||[]).slice(),won:!!L.won,moved:S.team!==was.team||S.stage!==was.stage?{team:S.team,stage:S.stage,dr:S.stage==='pro'&&was.stage!=='pro'?S.dr:''}:null,rs:(S.hist||[]).some(x=>x.rs&&x.season===h.season+1),dec:AUTO.dec.filter(d=>!/^Season recap|^Champions|^Summer camp/.test(d)).slice(0,3),retired:!!S.retired})}
  finally{qEnd()}save()}}
 catch(e){console.error('sim years',e)}finally{AUTO.on=0;Snd.play=sp;busy=false}
 save();hub();await yearsRecap(start);enter()}

function yearsRecap(st){const L=AUTO.log,stg={hs:'High school',col:'College',pro:'Pros'};
 const rows=L.map(y=>{const t=team(y.team)||{name:y.team||'?'},notes=[];if(y.won)notes.push('<b>Champions</b>');if(y.aw.length)notes.push(y.aw.map(esc).join(', '));
  if(y.rs)notes.push('Redshirted the next year');if(y.moved)notes.push(y.moved.stage==='pro'&&y.moved.dr?esc(y.moved.dr)+', '+esc(team(y.moved.team).name):'Now at '+esc(team(y.moved.team).name));if(y.retired)notes.push('<b>Retired</b>');
  return`<div style="padding:9px 0;border-top:1px solid rgba(255,255,255,.1)"><div style="display:flex;gap:8px;align-items:baseline"><b class="num">${y.season||""}</b><span style="flex:1">${esc(t.name)}</span><span class="num">${esc(y.rec||"")}</span><span class="mut num" style="min-width:52px;text-align:right">${y.ovr||""} OVR</span></div><div class="mut" style="font-size:13px;margin-top:2px">${esc(y.line||"")}</div>${notes.length?`<div style="font-size:13px;margin-top:2px">${notes.join(" · ")}</div>`:""}</div>`}).join('');
 const dec=[...new Set(L.flatMap(y=>y.dec))].slice(0,8);
 return ask(L.length===1?'A year in the books':L.length+' years in the books',`<p>${esc(S.name)} went from a ${st.ovr} to a ${ovr()} overall. ${S.retired?'The career is over.':'Now: '+esc(stg[S.stage]||'')+', '+esc(team(S.team).name)+'.'}</p>
  <div style="margin-top:12px">${rows}</div>
  ${dec.length?`<h3 style="margin-top:14px">Calls made for you</h3><ul class="bio_l">${dec.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:''}`,['Keep going'])}

/* the Week tab: pick how many years, then go */
{document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#simyrs');if(!b)return;e.preventDefault();const n=+(document.getElementById('simyrsN')||{}).value||1;
  const ok=await ask('Sim '+n+(n>1?' years':' year')+'?',`<p>Every game, offseason and decision runs on its own until ${n>1?'all '+n+' years are':'the year is'} done. You get one summary at the end.</p><ul class="bio_l"><li>Picks the best college offer, redshirts if you aren’t starting</li><li>Declares for the draft when projected in the first two rounds, or after senior year</li><li>Re-signs where you are, and retires at 35 or when your game falls off</li></ul>`,[{t:'Sim '+n+(n>1?' years':' year'),d:'This can’t be undone'},{t:'Not now'}]);if(ok===0)simYears(n)});
 new MutationObserver(()=>{if(!S||S.mode==='coach'||S.retired||document.getElementById('simyrsA'))return;const a=document.getElementById('simseason')||document.getElementById('simall');if(!a)return;
  a.insertAdjacentHTML('afterend',`<span id="simyrsA" style="display:inline-flex;gap:6px;align-items:center"><select id="simyrsN" aria-label="How many years" style="font:inherit;padding:8px;border-radius:8px">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<option value="${i}"${i===3?' selected':''}>${i} ${i>1?'years':'year'}</option>`).join('')}</select><button class="alt" id="simyrs">Sim years</button></span>`)}).observe(document.getElementById('app'),{childList:true,subtree:true})}
