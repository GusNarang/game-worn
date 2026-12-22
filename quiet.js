/* Quiet sims: run a stretch of the season without a stream of popups, then show one summary.
   While QUIET.on, messages with a single button (newspapers, notices, recaps) and toasts are collected instead of shown.
   Real decisions, with two or more choices, still come up. */
const QUIET={on:0,notes:[],news:[]};
{const a0=ask;ask=function(h,body,opts){if(QUIET.on&&(!opts||opts.length<=1)){QUIET.notes.push([String(h||''),String(body||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()]);return Promise.resolve(0)}return a0.apply(this,arguments)}}
{const t0=toast;toast=function(m){if(QUIET.on){QUIET.news.push(String(m));return}return t0.apply(this,arguments)}}
const qStart=()=>{QUIET.on=1;QUIET.notes=[];QUIET.news=[];QUIET.p0=(S.pops||[]).length;QUIET.f0=(S.fpq||[]).length};
/* papers written during a quiet run stay in the archive but do not pop up afterward */
const qEnd=()=>{QUIET.on=0;if(S&&Array.isArray(S.pops)){const keep=S.pops.slice(0,QUIET.p0||0),add=S.pops.slice(QUIET.p0||0).filter(p=>p&&p.fp==null&&!/morning paper/i.test(p.t||""));S.pops=keep.concat(add)}if(S&&Array.isArray(S.fpq))S.fpq.length=Math.min(S.fpq.length,QUIET.f0||0)};
/* the few things worth reading from a simmed stretch */
function qNotes(){const seen=new Set(),out=[];for(const[h,b]of QUIET.notes){if(/morning paper|regular season done|keep going/i.test(h))continue;const k=h+'|'+b.slice(0,40);if(seen.has(k))continue;seen.add(k);out.push(`<li><b>${esc(h)}</b>${b?' '+esc(b.split(/(?<=[.!?])\s/)[0].slice(0,140)):''}</li>`)}
 for(const n of QUIET.news.slice(-4))out.push(`<li>${esc(n)}</li>`);return out.slice(0,7)}
const qPost=(id)=>{const s=S.sea,p=s.post;if(!p)return'';if(p.champ===id)return'Champions.';const lost=(p.log||[]).filter(l=>l.indexOf(id)>0).pop();return lost?'Your season ended in the playoffs.':'You missed the playoffs.'};

/* ---- player: sim to the postseason, or the whole season, quietly ---- */
async function simQuiet(all){if(busy)return;busy=true;const r0=S.sea.rec[S.team].slice(),g0=S.sea.grades.length;qStart();let n=0;
 try{while(!S.sea.post&&n++<20){if(curGame()){newGame();simRest();finishGame()}else closeWeek(null);['film','drill','lift'].forEach(()=>grow(AK[RI(0,4)],.45));S.gpa=cl(S.gpa-.02,1.8,4)}
  if(all){n=0;while(S.sea.post&&!S.sea.over&&n++<14){if(curGame()){newGame();simRest();finishGame()}else closeWeek(null)}}}
 catch(e){console.error(e)}finally{qEnd();busy=false}
 save();hub();const r=S.sea.rec[S.team],gr=S.sea.grades.slice(g0),avg=gr.length?Math.round(gr.reduce((a,b)=>a+b,0)/gr.length):null,notes=qNotes();
 await ask(all?'Season in the books':'Regular season done',`<p>${team(S.team).name} went ${r[0]-r0[0]}-${r[1]-r0[1]} over the stretch and finished ${r[0]}-${r[1]}.${all?' '+qPost(S.team):''}</p><p style="margin-top:8px">${statLine(S.sea.stats)} on the year${avg!=null?`, averaging a ${avg} grade`:''}.</p>${notes.length?`<h3 style="margin-top:14px">What happened</h3><ul class="bio_l">${notes.join('')}</ul>`:''}`,['Keep going']);
 if(!all)enter();hub()}
simAll=()=>simQuiet(false);

/* the player Week tab gets a second button: the whole season */
{const _vW=typeof vWeek==='function'?vWeek:null;
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#simseason');if(b){e.preventDefault();simQuiet(true)}});
 new MutationObserver(()=>{const a=document.getElementById('simall');if(a&&!document.getElementById('simseason')&&S&&S.mode!=='coach'){a.insertAdjacentHTML('afterend','<button class="alt" id="simseason">Sim the whole season</button>')}}).observe(document.getElementById('app'),{childList:true,subtree:true})}

/* ---- coach: a sim area on the Week tab ---- */
async function coachSimQuiet(mode){if(!S||S.mode!=='coach'||busy)return;busy=true;const s=S.sea,r0=(s.rec[S.team]||[0,0]).slice();qStart();let n=0;
 try{if(mode==='week')coachAdvance();else while(!s.over&&n++<40){if(mode==='post'&&s.post)break;coachAdvance();if(S.pop){const p=S.pop;delete S.pop;QUIET.notes.push([p.t,String(p.b||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()])}if(S.news&&S.news.length)QUIET.news.push(...S.news.splice(0))}}
 catch(e){console.error(e)}finally{qEnd();busy=false}
 save();const r=s.rec[S.team]||[0,0],notes=qNotes();
 if(mode!=='week')await ask(mode==='post'?'Regular season done':'Season in the books',`<p>${team(S.team).name} went ${r[0]-r0[0]}-${r[1]-r0[1]} over the stretch and finished ${r[0]}-${r[1]}.${mode==='season'?' '+qPost(S.team):''}</p><p style="margin-top:8px">The goal was ${S.goal?S.goal.w:'?'} wins. ${esc(boss())} will have something to say about it.</p>${notes.length?`<h3 style="margin-top:14px">What happened</h3><ul class="bio_l">${notes.join('')}</ul>`:''}`,['Keep going']);
 coachHub()}
{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-csim]');if(b){e.preventDefault();coachSimQuiet(b.dataset.csim)}});
 new MutationObserver(()=>{if(!S||S.mode!=='coach'||S.asst||ctab!=='games'||S.sea.over||document.getElementById('csimA'))return;const pad=document.querySelector('#view .pad');if(!pad)return;
  pad.insertAdjacentHTML('afterbegin',`<section class="sec" id="csimA"><h2>Sim ahead</h2><p class="mut">Skip ahead without a stream of messages. You get one summary at the end, and real decisions still come to you.</p><div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="alt" data-csim="week">Sim the week</button>${S.sea.post?'':'<button class="alt" data-csim="post">Sim to the postseason</button>'}<button class="go" data-csim="season">Sim the whole season</button></div></section>`)}).observe(document.getElementById('app'),{childList:true,subtree:true})}

/* ---- athletic directors: stingier, quicker to fire, most of all at the top ---- */
const ADS={hs:{base:9,up:6,dn:8,cap:20,g2:[7,-7],ch:35,fire:20,mid:30,fy:-4},col:{base:6,up:4.5,dn:10,cap:15,g2:[5,-10],ch:30,fire:30,mid:42,fy:-3},pro:{base:6,up:3.5,dn:12,cap:12,g2:[4,-12],ch:30,fire:38,mid:48,fy:-2}};
const adOf=()=>{const a={...(ADS[S.stage]||ADS.hs)},dv=S.diff==='easy'?-1:S.diff==='hard'?1:0;a.fire+=dv*5;a.mid+=dv*5;a.base-=dv*1.5;return a};
