/* ---------- coach mode in 3D, and game-day moments for both modes ----------
   The coaching engine decides every snap first (coach.js / coachpb.js). Here a handful of seeded 22-man sims run
   off screen, the one whose result matches is kept, and that exact sim is replayed in the real stadium. Gains are
   ended at the engine's spot, and incompletions, picks and sacks are forced, so the 3D always agrees with the score.
   Also here: the defense lining up while you pick a play, routes drawn on the field before the snap, the All-22
   camera, the 3D watch setting, and the run out of the tunnel, halftime, the handshake and the bucket dump. */
const C3={mode:'key',cam:'all22'};try{C3.mode=localStorage.getItem('f2s-c3d')||'key';C3.cam=localStorage.getItem('f2s-c3cam')||'all22'}catch(e){}
const C3_MODES={key:'3D: key plays',all:'3D: every snap',off:'3D: off'},C3_CAMS={all22:'Camera: All-22',tv:'Camera: TV',side:'Camera: Sideline'};let C3LAST=null;
function c3Cycle(k){const L=k==='cam'?Object.keys(C3_CAMS):Object.keys(C3_MODES),c=k==='cam'?C3.cam:C3.mode,n=L[(L.indexOf(c)+1)%L.length];if(k==='cam')C3.cam=n;else C3.mode=n;try{localStorage.setItem(k==='cam'?'f2s-c3cam':'f2s-c3d',n)}catch(e){}return n}
const c3Can=()=>typeof GM3!=='undefined'&&!!window.THREE&&!window.FAST&&C3.mode!=='off';
const c3Tod=h=>((typeof TEAMS!=='undefined'&&TEAMS[h]||{}).stage==='hs')?'night':['day','day','dusk','night'][pgH(h+'|'+((typeof S!=='undefined'&&S&&S.season)||''))%4];
/* is this snap worth watching? key = third and fourth downs, the red zone, the last two minutes of a half, scores, turnovers, sacks and big plays */
function c3Want(dn,pos,r,y,b){if(!c3Can())return false;if(C3.mode==='all')return true;const late=b&&(b.q===2||b.q===4)&&b.t<=120;return dn>=3||pos>=80||late||['td','int','fum','sack'].includes(r.type)||y>=15}
function c3Pre(dn,pos,b){return c3Can()&&(C3.mode==='all'||dn>=3||pos>=80||b&&(b.q===2||b.q===4)&&b.t<=120)}
/* seeded randomness, so the sim that was checked off screen replays move for move */
function c3Rng(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function c3With(rng,f){const o=Math.random;Math.random=rng;try{return f()}finally{Math.random=o}}
const C3_SHELL=['three','man','blitz','two','man'];
const C3_PB={slant:'Slants',stick:'Curls',out:'Curls',comeb:'Curls',mesh:'Mesh',smash:'Flood',flood:'Flood',four:'Verticals',fade:'Verticals',pap:'Dagger',boot:'Flood',rpo:'Slants',bub:'Slants',rbs:'Slants',hail:'Verticals'};
function c3Opts(o,k){const run=OFFC[o.oc].k==='run',P=o.P,play=run?null:(o.r.y>0&&o.r.y<6&&o.r.type!=='td'?'Slants':(P&&C3_PB[P.id])||['Slants','Slants','Slants','Slants','Flood','Verticals'][o.oc]),
  big=o.r.type==='td'||o.r.y>=12,low=o.r.type==='sack'||o.r.y<=1&&o.r.type!=='td';
 return{side:'D',pos:'AUTO',run,play,shell:C3_SHELL[o.dc]||'three',offR:o.oR+(big?k*4:low?-k*2:0),defR:o.dR+(low?k*3:big?-k*3:0),left:Math.max(1,100-o.pos),sk:()=>0,boost:0,at:{skl:o.oR,spd:o.oR}}}
/* build a sim for this snap with this seed, with the result forced where the sim allows it */
function c3Build(o,seed,k){const rng=c3Rng(seed),tg=o.r;let sim;c3With(rng,()=>{sim=new Sim(c3Opts(o,k))});sim.u={stun:1e9,x:0,d:0,isFree:0,eng:null,v:0,role:'X',s:'X',me:0};
 if(tg.type==='sack')sim.throwAt=99;if(k>5&&(tg.type==='td'||tg.y>=12))for(const a of sim.A)if(a.s==='D')a.v*=Math.max(.6,1-.05*(k-5));
 if(tg.type==='sack')for(const a of sim.dl)a.shed=Math.min(a.shed,.6+rng()*.3);
 if(k>=7&&(tg.type==='td'||tg.type==='gain'&&tg.y>0)){const oe=sim.end.bind(sim),goal=tg.type==='td'?sim.left:tg.y;sim.end=(ty,y,x)=>{if(['gain','stuff','run'].includes(ty)&&sim.car&&y<goal-.5){for(const a of sim.A)if(a.s==='D'&&Math.hypot(a.x-sim.car.x,a.d-sim.car.d)<2.5)a.stun=Math.max(a.stun||0,.9);return}return oe(ty,y,x)}}
 const ot=sim.toss.bind(sim);sim.toss=(r,kk,ok)=>{if(tg.type==='inc'||tg.type==='int'){const R=Math.random;let n=0;Math.random=()=>n++?R():tg.type==='int'?0:.999;try{ot(r,kk,false)}finally{Math.random=R}}else ot(r,kk,true)};
 return{sim,rng}}
/* end a gain at the engine's spot */
function c3Clip(sim,tg){if(sim.over||!(tg.type==='gain'||tg.type==='fum')||tg.y<=0)return;const c=sim.car;if(c&&(c!==sim.qb||sim.scr)&&c.d>=tg.y)sim.end(tg.type==='fum'?'fum':'gain',tg.y)}
function c3Trial(o,seed,k){const{sim,rng}=c3Build(o,seed,k),tg=o.r;let maxD=-9,catchD=null,n=0;sim.start();while(!sim.over&&n++<560){c3With(rng,()=>sim.step(1/60));if(sim.caught!=null&&catchD==null)catchD=sim.caught;const c=sim.car;if(c&&(c!==sim.qb||sim.scr))maxD=Math.max(maxD,c.d);c3Clip(sim,tg)}
 const ov=sim.over||{type:'none',y:0},T=tg.type;let ok=false,sc=99;
 if(T==='td'){ok=ov.type==='td';sc=ok?0:Math.max(0,o.r.y-maxD)}
 else if(T==='inc'||T==='int'||T==='sack'){ok=ov.type===T;sc=ok?0:50}
 else if(tg.y>0){ok=(ov.type==='gain'||ov.type==='fum')&&Math.abs(ov.y-tg.y)<=.5&&(catchD==null||catchD<=tg.y+1);sc=ok?0:Math.abs((ov.type==='td'?o.r.y+10:ov.y)-tg.y)+(catchD!=null&&catchD>tg.y?catchD-tg.y:0)}
 else{ok=['gain','run','stuff','sack'].includes(ov.type)&&ov.y<=tg.y+1&&ov.y>=tg.y-2;sc=ok?0:Math.abs(ov.y-tg.y)}
 return{ok,sc}}
async function c3Find(o){const base=pgH(String(o.pos)+o.oc+o.dc+o.r.type+o.r.y+(o.n||0))>>>0;let best={sc:1e9,seed:base,k:0};
 for(let k=0;k<14;k++){const seed=base+k*7919,r=c3Trial(o,seed,k);if(r.sc<best.sc)best={sc:r.sc,seed,k};if(r.ok)break;if(k%3===2)await new Promise(z=>setTimeout(z,0))}return best}
/* routes on the turf before the snap, like a telestrator */
function c3Over(el){let c=el.querySelector('canvas.c3o');if(!c){c=document.createElement('canvas');c.className='c3o';el.append(c)}const r=el.getBoundingClientRect(),D=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(r.width*D)){c.width=Math.round(r.width*D);c.height=Math.round(r.height*D)}const g=c.getContext('2d');g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,r.width,r.height);return g}
function c3Routes(g,sim,a,col){if(a<=0)return;g.save();g.globalAlpha=a;g.lineWidth=3.2;g.lineCap=g.lineJoin='round';const P=(x,d)=>GM3.proj(x,d,.05);
 const line=(pts,c)=>{const q=pts.map(p=>P(p[0],p[1]));g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5.5;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]+1):g.moveTo(p[0],p[1]+1));g.stroke();g.strokeStyle=c;g.lineWidth=3.2;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
  const e=q[q.length-1],f=q[q.length-2]||q[0],an=Math.atan2(e[1]-f[1],e[0]-f[0]);g.fillStyle=c;g.beginPath();g.moveTo(e[0]+Math.cos(an)*9,e[1]+Math.sin(an)*9);for(const k of[2.5,-2.5])g.lineTo(e[0]+Math.cos(an+k)*9,e[1]+Math.sin(an+k)*9);g.fill()};
 if(sim.run){const rb=sim.rb;line([[rb.x,rb.d],[rb.x*.4,-1],[(rb.x>0?-1:1)*2.4,4],[(rb.x>0?-1:1)*3.2,9]],'#ffd34d')}else for(const r of sim.rec)if(r.route)line([[r.x,r.d],...r.route],r===sim.rb?'#7fd3ff':'#ffd34d');g.restore()}
/* one board for the whole game: attach the 3D view to it */
function c3Attach(el,o,quick){return GM3.attach(el,{home:o.home,off:o.off,def:o.def,offHome:o.off===o.home,left:Math.max(1,100-o.pos),togo:Math.max(1,Math.min(o.tg||10,100-o.pos)),col:'#ffffff',tod:c3Tod(o.home),quick,cam:o.slow?'side':C3.cam==='all22'?'all22':C3.cam==='side'?'side':null,slow:!!o.slow})}
/* the defense (or their offense) lining up while you decide */
let C3L=null;
function c3Look(o){c3LookOff();const el=$('#arn');if(!el||!c3Can())return;const seed=pgH(o.home+o.pos+o.tg+(o.n||0))>>>0,{sim}=c3Build({...o,oc:o.oc??2,r:{type:'gain',y:5}},seed,0),view=Object.create(sim,{u:{value:null,writable:true}});
 if(!c3Attach(el,o,false))return;[...el.children].forEach(c=>{if(!c.classList.contains('pcl'))c.remove()});el.classList.add('a3','c3');const L={on:1,sim,view};C3L=L;const loop=now=>{if(!L.on||!el.isConnected)return;try{GM3.frame(view,{x:0,d:4},now,el)}catch(e){L.on=0;console.warn('look',e);return}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function c3LookOff(){if(C3L){C3L.on=0;C3L=null}}
/* play the snap the engine already decided. o: {us,oc,dc,P,r,y,pos,tg,off,def,home,oR,dR,n} */
async function c3Snap(o){const el=$('#arn');if(!el||!c3Can())return false;const fromLook=!!C3L;c3LookOff();let best;try{best=o.best||await c3Find(o)}catch(e){console.warn('c3 find',e);return false}C3LAST={o,best};
 const{sim,rng}=c3Build(o,best.seed,best.k),view=Object.create(sim,{u:{value:null,writable:true}}),tg=o.r;if(!c3Attach(el,o,fromLook))return false;[...el.children].forEach(c=>{if(!c.classList.contains('pcl'))c.remove()});el.classList.add('a3','c3');
 const tip=document.createElement('div');tip.className='c3tip';tip.textContent=o.slow?'Instant replay · tap to skip':'Tap to skip';el.append(tip);
 return new Promise(done=>{let acc=0,last=performance.now(),t0=last,snapAt=null,overAt=null,fin=false,teleA=o.us&&!sim.run?1:o.us?.85:0;const board=el.closest('.board');
  const end=()=>{if(fin)return;fin=true;board&&board.removeEventListener('pointerdown',skip);tip.remove();const c=el.querySelector('canvas.c3o');if(c)c.remove();el.classList.remove('c3');done(true)};const skip=e=>{if(e.target.closest('button'))return;end()};board&&board.addEventListener('pointerdown',skip);
  const loop=now=>{if(fin)return;if(!el.isConnected)return end();const dt=Math.min(.1,(now-last)/1000);last=now;
   const ready=(GM3.ready??1)>=1;if(!snapAt&&ready&&now-t0>(fromLook?(teleA?1150:350):600)){snapAt=now;sim.start()}
   if(snapAt&&!sim.over){acc+=dt*(o.slow?.42:1);let n=0;while(acc>=1/60&&n++<6){c3With(rng,()=>sim.step(1/60));c3Clip(sim,tg);acc-=1/60;if(sim.over)break}}
   if(sim.over){if(!overAt)overAt=now;if(Object.prototype.hasOwnProperty.call(view,'stopT'))view.stopT-=dt;else sim.step(dt);const hold=Math.max(1.5,Object.prototype.hasOwnProperty.call(view,'stopT')?view.stopT+1.6:1.5);if((now-overAt)/1000>Math.min(4.2,hold))return end()}
   if(!sim.over&&snapAt&&(now-snapAt)/1000>(o.slow?38:16))return end();
   const B=sim.ball,c=sim.car,f=B?{x:B.x0+(B.x-B.x0)*Math.min(1,B.t/B.T),d:B.d0+(B.d-B.d0)*Math.min(1,B.t/B.T)}:c&&sim.live?{x:c.x,d:c.d}:{x:0,d:4};
   try{GM3.frame(view,f,now,el)}catch(e){console.warn('c3 frame',e);return end()}
   const g=c3Over(el),a=!snapAt?teleA:Math.max(0,teleA*(1-(now-snapAt)/450));c3Routes(g,sim,a);requestAnimationFrame(loop)};requestAnimationFrame(loop)})}
/* ---------- game-day moments ---------- */
const gdCan=()=>typeof GM3!=='undefined'&&!!window.THREE&&!window.FAST;
async function gdScene(kind,o){if(!gdCan())return false;const el=$('#arn');if(!el)return false;try{const at=()=>c3Attach(el,{home:o.home,off:o.team,def:o.opp,pos:25,tg:10},true);let ok=at();for(let i=0;i<60&&!(ok&&GM3.on&&GM3.dbg.W);i++){await new Promise(r=>setTimeout(r,100));if(!el.isConnected)return false;if(i%10===9)ok=at()}if(!ok||!GM3.on)return false;if(window.ATH&&!ATH.ready&&ATH.load)try{await Promise.race([ATH.load(),new Promise(r=>setTimeout(r,6000))])}catch(e){}el.classList.add('a3');
 const cap={runout:'Taking the field',half:'Halftime',shake:'Postgame',bath:'The bucket',locker:'The locker room',press:'Press conference',trophy:'Champions',flag:'Challenge',argue:'Talking to the ref'}[kind];const r=await GM3.scene(kind,{...o,cap});return r}catch(e){console.warn('gameday',e);return false}}
/* after the final: the handshake, and the bucket for a big win */
async function gdEnd(o){if(!gdCan())return;await gdScene('shake',o);if(o.won&&o.big)await gdScene('bath',o);if(o.won&&o.title)await gdScene('trophy',o)}
/* a scene that plays behind a choice: start it, then end it when the choice is made */
function gdBehind(kind,o){if(!gdCan())return{cue(){},end:async()=>{}};const p=gdScene(kind,{...o,ui:1});return{cue(k){try{GM3.cue(k)}catch(e){}},async end(ms){if(ms)await new Promise(r=>setTimeout(r,ms));try{GM3.sceneEnd()}catch(e){}try{await Promise.race([p,new Promise(r=>setTimeout(r,800))])}catch(e){}}}}
const gdTitle=n=>/champ|title|bowl|super|final/i.test(n||'')&&!/semi|quarter|wild|division|conference final/i.test(n||'');

/* the instant replay: the same play again, from the sideline, in slow motion */
async function c3Replay(){if(!C3LAST||!c3Can())return false;const{o,best}=C3LAST;return c3Snap({...o,best,slow:1})}
