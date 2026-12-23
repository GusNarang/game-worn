/* Live snaps in 3D. The home team's real stadium fills the whole game screen behind the score bug and the controls,
   and stays there between snaps (dimmed, with the camera drifting) so the game flows from play to play.
   During a snap a broadcast camera rides behind the offense; players are in their team's uniforms with numbers,
   run with real strides, crouch in their stance and go down when they're hit.
   play.js runs the play and draws the reads on top; without WebGL it keeps its flat diagram. */
const GM3=(()=>{const LK={};let R=null,PP=null,W=null,key='',fail=false,cam=null,figs=[],ball=null,los=null,fdl=null,ring=null,cring=null,last=0,host=null,raf=0,liveAt=0,ctx=null;
 const ZS=1.25,T_=()=>THREE,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const todFor=opp=>S.stage==='hs'?'night':['day','day','dusk','night'][pgH(opp+'|'+(S.sea&&S.sea.wk))%4];
 function renderer(){if(R||fail)return R;try{const T=T_();R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});if(!R.getContext())throw 0;
   VG.mob=matchMedia('(max-width:760px)').matches||(navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches);VG.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
   R.setPixelRatio(Math.min(devicePixelRatio||1,VG.mob?1.25:1.5));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
   try{if(R.capabilities.isWebGL2)PP=vgPost(R)}catch(e){PP=null}
   const c=R.domElement;c.className='film3';c.setAttribute('aria-hidden','true');
   cam=new T.PerspectiveCamera(46,1,.5,9000);cam.position.set(-30,16,0)}catch(e){fail=true;R=null}return R}
 /* ---------- players ---------- */
 let GEO=null,SKM=null;const MATS={},NUMS={};
 function geo(){if(GEO)return GEO;const T=T_(),cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
  GEO={thigh:cap(.105,.3),shin:cap(.085,.32),shoe:new T.BoxGeometry(.3,.1,.15),hip:cap(.2,.12),torso:cap(.24,.26),pad:new T.SphereGeometry(.3,14,10),up:cap(.075,.24),fore:cap(.065,.22),hand:new T.SphereGeometry(.075,8,6),
   neck:cap(.08,.06),helm:new T.SphereGeometry(.185,20,14),bar:new T.BoxGeometry(.02,.02,.26),strp:new T.BoxGeometry(.36,.035,.05),num:new T.PlaneGeometry(.34,.3)};return GEO}
 const SKIN=['#f0c9a4','#c9946c','#8d5a3b','#5e3a26','#3b241a'];
 const lum=h=>{const c=parseInt(String(h).slice(1),16);return((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255};
 function mats(tm,home){const k=tm.p+'|'+tm.s+'|'+home;if(MATS[k])return MATS[k];const T=T_(),M=(c,r=.62,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const alt=lum(tm.s)>.62?'#ecebe6':tm.s,jersey=home?tm.p:'#f3f2ee',pants=home?(lum(tm.p)<.2?'#d9d6cf':alt):(lum(tm.p)<.25?'#e2dfd8':tm.p);
  return MATS[k]={j:M(jersey,.72),p:M(pants,.55),h:M(tm.p,.18,.4),st:M(home?alt:tm.p,.3,.2),sock:M(tm.p,.7),shoe:M('#15171c',.5),mask:M('#d8dbe0',.3,.7),glove:M(home?alt:tm.p,.5),num:home?(lum(tm.p)>.6?'#14161b':'#ffffff'):tm.p,numE:home?alt:'#14161b'}}
 function numMat(n,c,e){const k=n+c+e;if(NUMS[k])return NUMS[k];const T=T_(),[cv,g]=vgCan(128,112);g.font='800 92px "Barlow Condensed",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle=e;g.strokeText(n,64,60);g.fillStyle=c;g.fillText(n,64,60);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return NUMS[k]=new T.MeshStandardMaterial({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2})}
 function fig(){const T=T_(),G_=geo(),g=new T.Group(),mk=(geo,p,x,y,z)=>{const m=new T.Mesh(geo);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
  const tilt=new T.Group();g.add(tilt);const hips=new T.Group();hips.position.y=.98;tilt.add(hips);const P={j:[],p:[],sock:[],shoe:[],h:[],st:[],mask:[],glove:[],skin:[],num:[]};
  const legs=[];for(const s of[-1,1]){const hp=new T.Group();hp.position.set(0,0,s*.12);hips.add(hp);P.p.push(mk(G_.thigh,hp,0,-.24,0));const kn=new T.Group();kn.position.y=-.48;hp.add(kn);P.sock.push(mk(G_.shin,kn,0,-.22,0));const an=new T.Group();an.position.y=-.45;kn.add(an);P.shoe.push(mk(G_.shoe,an,.06,-.02,0));legs.push({hp,kn,an})}
  const up=new T.Group();hips.add(up);const hp_=mk(G_.hip,up,0,.02,0);hp_.scale.set(1,1,1.1);P.p.push(hp_);const tor=mk(G_.torso,up,0,.36,0);tor.scale.set(.85,1,1.12);P.j.push(tor);
  const pad=mk(G_.pad,up,0,.62,0);pad.scale.set(.95,.48,1.45);P.j.push(pad);
  const arms=[];for(const s of[-1,1]){const sh=new T.Group();sh.position.set(0,.6,s*.36);up.add(sh);P.j.push(mk(G_.up,sh,0,-.17,0));const el=new T.Group();el.position.y=-.36;sh.add(el);P.skin.push(mk(G_.fore,el,0,-.15,0));P.glove.push(mk(G_.hand,el,0,-.31,0));arms.push({sh,el})}
  P.skin.push(mk(G_.neck,up,0,.76,0));const hd=new T.Group();hd.position.y=.94;up.add(hd);const hl=mk(G_.helm,hd,0,0,0);hl.scale.set(1.08,1,.95);P.h.push(hl);P.st.push(mk(G_.strp,hd,-.01,.178,0));
  for(const y of[-.02,-.08])P.mask.push(mk(G_.bar,hd,.2,y,0));{const v=mk(G_.bar,hd,.2,-.05,0);v.rotation.x=Math.PI/2;v.scale.z=.45;P.mask.push(v)}
  for(const s of[1,-1]){const n=mk(G_.num,up,s*.215,.36,0);n.rotation.y=s>0?Math.PI/2:-Math.PI/2;n.castShadow=false;P.num.push(n)}
  g.userData={tilt,j:{},F:0,fv:0,down:0,fdir:0,tuck:-1,hips,up,hd,legs,arms,parts:P,ph:Math.random()*6,px:null,pz:null,ry:0,lean:0,crouch:0,fall:0,bl:null,stride:0};return g}
 function dress(f,tm,home,num,skin){const u=f.userData,M=mats(tm,home),P=u.parts;for(const k of['j','p','sock','shoe','h','st','mask','glove'])P[k].forEach(m=>m.material=M[k]);
  SKM=SKM||SKIN.map(c=>new (T_().MeshStandardMaterial)({color:c,roughness:.6}));P.skin.forEach(m=>m.material=SKM[skin%SKIN.length]);P.num.forEach(m=>m.material=numMat(num,M.num,M.numE))}
 const numFor=(q,i)=>{if(q===ctx.me)return String(S.num);if(q.mt&&q.mt.num)return String(q.mt.num);const h=pgH(q.role+i+ctx.o.def),r={OL:[50,79],QB:[3,17],RB:[20,34],WR:[80,89],TE:[81,88],DL:[90,99],LB:[40,58],CB:[20,39],S:[21,45]}[q.role]||[1,99];return String(r[0]+h%(r[1]-r[0]+1))};
 /* ---------- body language ----------
    Every joint has a target from the player's situation (stance, sprint, backpedal, block, throw, catch, tackle,
    celebration) and eases toward it, so one move blends into the next instead of snapping. */
 const J0={hl:0,hr:0,kl:0,kr:0,sl:.05,sr:.05,xl:.14,xr:.14,el:.3,er:.3,pl:0,pr:0,lean:-.04,tw:0,hdz:0,hdy:0};
 const STN={three:{lean:-1.05,hl:1.3,kl:-1.95,hr:.8,kr:-1.35,sl:.55,el:.9,sr:1.2,er:.05,xr:.05,hdz:.9},
  two:{lean:-.3,hl:.45,kl:-.6,hr:.05,kr:-.45,sl:.3,el:1.0,sr:.3,er:1.0,hdz:.2},
  qb:{lean:-.22,hl:.32,kl:-.45,hr:.32,kr:-.45,pl:.12,pr:.12,sl:.42,el:1.55,sr:.42,er:1.55,xl:-.36,xr:-.36,hdz:.15},
  rb:{lean:-.62,hl:.75,kl:-.95,hr:.75,kr:-.95,pl:.1,pr:.1,sl:.6,el:.2,sr:.6,er:.2,hdz:.55},
  lb:{lean:-.55,hl:.78,kl:-1.05,hr:.78,kr:-1.05,pl:.15,pr:.15,sl:.55,el:1.3,sr:.55,er:1.3,hdz:.45},
  db:{lean:-.45,hl:.62,kl:-.8,hr:.2,kr:-.62,sl:.45,el:1.2,sr:.45,er:1.2,hdz:.35}};
 const stanceOf=(q,O)=>q.role==='OL'||q.role==='DL'?'three':q.role==='QB'?'qb':q.role==='RB'?'rb':q.role==='LB'?'lb':!O?'db':'two';
 function gait(t,s,ph,back){for(let i=0;i<2;i++){const a=ph+(i?Math.PI:0),sw=Math.sin(a),L=i?'r':'l';
   if(back){t['h'+L]=.35-sw*(.22+.2*s);t['k'+L]=-(.65+Math.max(0,-Math.sin(a-1.2))*.7)}
   else{t['h'+L]=sw*(.28+.6*s)+.05;t['k'+L]=-(.12+Math.max(0,Math.sin(a-1.3))*(.5+1.15*s))}
   t['s'+L]=-sw*(.22+.72*s)*(back?.5:1)+(back?.35:.05);t['e'+L]=.45+1.05*s}
  t.lean=back?-.42:-(.05+.24*s);t.tw=Math.sin(ph)*.16*s}
 /* how high the hips must sit for the lower foot to touch the turf */
 const legH=(h,k)=>.48*Math.cos(h)+.45*Math.cos(h+k);
 function apply(f,t,dt,rate=16){const u=f.userData,j=u.j,L=u.legs,A=u.arms;for(const k in J0){const v=t[k]??J0[k];j[k]=j[k]===undefined?v:damp(j[k],v,rate,dt)}
  L[0].hp.rotation.set(j.pl,0,j.hl);L[1].hp.rotation.set(-j.pr,0,j.hr);L[0].kn.rotation.z=j.kl;L[1].kn.rotation.z=j.kr;L[0].an.rotation.z=-(j.hl+j.kl)*.85;L[1].an.rotation.z=-(j.hr+j.kr)*.85;
  A[0].sh.rotation.set(j.xl,0,j.sl);A[1].sh.rotation.set(-j.xr,0,j.sr);A[0].el.rotation.z=j.el;A[1].el.rotation.z=j.er;
  u.up.rotation.set(0,j.tw,j.lean);u.hd.rotation.set(0,j.hdy,-j.lean*.5+j.hdz);
  const lh=Math.max(legH(j.hl,j.kl),legH(j.hr,j.kr))+.05;u.hips.position.y=damp(u.hips.position.y,lh,22,dt);
  /* a fall: gravity pulls him over in the direction of the hit; he gets back up slowly */
  if(u.down){u.fv+=dt*(u.F<.05?5:11);u.F+=u.fv*dt;if(u.F>1){u.F=1;u.fv=-u.fv*.22}}else{u.fv=0;u.F=damp(u.F,0,2.4,dt)}
  if(u.F>.002){const la=u.fdir-u.ry,dx=Math.cos(la),dz=-Math.sin(la);u.tilt.quaternion.setFromAxisAngle(V3.set(dz,0,-dx).normalize(),u.F*1.42);u.tilt.position.set(-dx*.62*u.F,.16*u.F,-dz*.62*u.F)}else{u.tilt.quaternion.identity();u.tilt.position.set(0,0,0)}}
 let V3=null;
 const turn=(u,to,k,dt)=>{let d=to-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));const r=d*Math.min(1,dt*k);u.yr=r/Math.max(dt,1e-3);u.ry+=r};
 /* ---------- the world ---------- */
 function world(vid,tod){const k=vid+'|'+tod;if(W&&key===k)return W;if(W){try{for(const f of figs)W.scene.remove(f);vgDispose(W.scene);W.scene.environment&&W.scene.environment.dispose()}catch(e){}}
  VG.game=1;try{W=vgWorld(vnOf(vid),tod,R)}finally{VG.game=0}key=k;const T=T_(),S_=W.scene;
  for(const f of figs)S_.add(f);
  ball=new T.Mesh(new T.SphereGeometry(.15,18,12),new T.MeshStandardMaterial({color:0x6e3518,roughness:.5}));ball.scale.set(1.75,1,1);ball.castShadow=true;S_.add(ball);
  const lace=new T.Mesh(new T.BoxGeometry(.16,.012,.025),new T.MeshStandardMaterial({color:0xffffff}));lace.position.y=.15;ball.add(lace);
  const ln=c=>{const m=new T.Mesh(new T.PlaneGeometry(.32,53.3),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=.1;m.renderOrder=3;S_.add(m);return m};
  los=ln(0x2f6dff);fdl=ln(0xffcf1a);
  const rg=(a,b,o)=>{const m=new T.Mesh(new T.RingGeometry(a,b,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=.11;m.renderOrder=4;S_.add(m);return m};
  ring=rg(.7,.84,.95);cring=rg(.95,1.03,.7);return W}
 function size(){const c=R.domElement,w=c.clientWidth|0,h=c.clientHeight|0,s=R.getSize(new (T_().Vector2)());if(w&&h&&(s.x!==w||s.y!==h)){R.setSize(w,h,false);if(PP)PP.setSize(w*R.getPixelRatio(),h*R.getPixelRatio())}return[w||1,h||1]}
 /* the part of the screen that isn't covered by the score bug or the controls: the camera aims into that window */
 function frameCam(w,h,base){const b=host.getBoundingClientRect(),a=host.querySelector('.arena'),d=host.querySelector('.dock');let top=0,bot=h;if(a)top=a.getBoundingClientRect().top-b.top;if(d){const r=d.getBoundingClientRect();if(r.height)bot=r.top-b.top+Math.min(60,r.height*.25)}
  const vis=Math.max(120,bot-top),vc=(top+bot)/2;cam.aspect=w/h;cam.fov=2*Math.atan(Math.tan(base*Math.PI/360)*h/vis)*180/Math.PI;cam.setViewOffset(w,h,0,h/2-vc,w,h);cam.updateProjectionMatrix()}
 function draw(now,dt){W.tick(now,dt*1000);if(PP)PP.render(W.scene,cam,W.post);else R.render(W.scene,cam)}
 /* between snaps: the players stand around, the camera drifts slowly over the field */
 function idle(now){raf=0;if(!R||!host||!R.domElement.isConnected){host=null;return}raf=requestAnimationFrame(idle);if(document.hidden||now-liveAt<150)return;if(VG.fans&&now-liveAt>2500)VG.fans.hype(.3);const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  const [w,h]=size(),port=h>w*1.05;frameCam(w,h,port?52:42);const t=now/1000,t0x=now/900,lx=ctx?ctx.losX:50,a=(calmMotion()?0:Math.sin(t*.06)*.55)-.35,dist=port?34:30;
  /* every so often (and right after a touchdown) the camera cuts away to the crowd, the way TV does */
  const since=now-liveAt,cs=!calmMotion()&&VG.fans&&(ctx&&ctx.endType==='td'&&since<7000||since>4000&&(since/1000)%17<6.5);
  if(cs){if(!LK.cs){LK.cs=1;if(VG.fans)VG.fans.cheer('home',ctx&&ctx.endType==='td'?1:.55)}const sd=LK.sd||(LK.sd=-1),hs=S.stage==='hs',tx=lx+Math.sin(t*.12)*14,tz=sd*(hs?26:40);
   cam.position.set(damp(cam.position.x,tx-6,1.6,dt),damp(cam.position.y,hs?3.2:6,1.6,dt),damp(cam.position.z,sd*(hs?4:8),1.6,dt));LK.x=damp(LK.x??lx,tx,1.6,dt);LK.y=damp(LK.y??0,hs?5:12,1.6,dt);LK.z=damp(LK.z??0,tz,1.6,dt);cam.lookAt(LK.x,LK.y,LK.z)}
  else{if(LK.cs){LK.cs=0;LK.sd=Math.random()<.7?-1:1}cam.position.set(damp(cam.position.x,lx-Math.cos(a)*dist,1.2,dt),damp(cam.position.y,port?20:13,1.2,dt),damp(cam.position.z,Math.sin(a)*dist,1.2,dt));LK.x=damp(LK.x??lx,lx+6,1.6,dt);LK.y=damp(LK.y??0,0,1.6,dt);LK.z=damp(LK.z??0,0,1.6,dt);cam.lookAt(LK.x,LK.y,LK.z)}
  figs.forEach((f,i)=>{if(!f.visible)return;const u=f.userData;if(u.down&&(u.upAt=(u.upAt||0)+dt)>.9)u.down=0;const t=u.down?{...u.j}:{...J0,lean:-.06+Math.sin(t0x+i)*.015};if(u.down){}else if(i%3===0){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75}else if(i%5===1){t.lean=-.75;t.hl=t.hr=.75;t.kl=t.kr=-.9;t.sl=t.sr=.55;t.el=t.er=.15}apply(f,t,dt,4)});draw(now,dt)}
 function stage(board,o){if(!window.THREE||fail||typeof vgWorld!=='function'||!renderer())return false;try{world(o.home,o.tod)}catch(e){console.error(e);fail=true;return false}
  if(host!==board||!R.domElement.isConnected){host=board;board.prepend(R.domElement)}board.classList.add('g3');if(!raf)raf=requestAnimationFrame(idle);return true}
 return{
  todFor,
  /* called when the game screen opens, so the stadium is already there before the first snap */
  prestage(board){try{if(typeof G==='undefined'||!G||!G.opp||!window.THREE)return;stage(board,{home:G.home?S.team:G.opp,tod:todFor(G.opp)})}catch(e){}},
  attach(el,o){const board=el.closest('.board');if(!board||!stage(board,o))return null;try{if(VG.fans){VG.fans.colors(TEAMS[o.home],TEAMS[o.off===o.home?o.def:o.off]);VG.fans.hype(.3+(G&&G.q===4?.12:0)+(G&&G.big?.1:0))}}catch(e){}
   ctx={lb:null,throwT:0,thr:null,lc:null,endT:0,tk:null,cel:null,miss:null,o,losX:50-o.left,offT:TEAMS[o.off],defT:TEAMS[o.def],col:o.col,me:null,cam:null};ring.material.color.set(o.col||'#fff');los.position.x=ctx.losX;fdl.visible=o.togo<o.left;fdl.position.x=ctx.losX+o.togo;
   for(const f of figs){const u=f.userData;u.bl={x:f.position.x,z:f.position.z,t:0,on:f.visible&&u.px!=null};u.down=0}return ctx},
  frame(sim,focus,now,el){if(!ctx||!R||!host)return;liveAt=now;if(VG.fans&&sim.live&&!sim.over){const cr=sim.car&&sim.car!==sim.qb?sim.car:null;VG.fans.hype(Math.min(.95,.42+(cr?Math.max(0,cr.d)/22:0)+(sim.ball?.15:0)))}const {losX,o}=ctx,dt=Math.min(.05,(now-(last||now))/1000);last=now;ctx.me=sim.u;
   const [w,h]=size(),port=h>w*1.05;ctx.w=w;ctx.h=h;if(el){const cr=R.domElement.getBoundingClientRect(),er=el.getBoundingClientRect();ctx.ox=cr.left-er.left;ctx.oy=cr.top-er.top}
   if(!V3)V3=new (T_().Vector3)();
   while(figs.length<sim.A.length){const f=fig();figs.push(f);W.scene.add(f)}figs.forEach((f,i)=>f.visible=i<sim.A.length);
   /* follow the throw and the end of the play */
   if(sim.ball&&sim.ball!==ctx.lb){ctx.lb=sim.ball;ctx.throwT=now;ctx.thr=sim.qb}
   if(sim.car&&sim.live)ctx.lc=sim.car;
   if(sim.over&&!ctx.endT){ctx.endT=now;const ty=sim.over.type,c=ctx.lc;ctx.endType=ty;if(VG.fans){const y=sim.over.y||0,gn=['gain','run'].includes(ty),offGood=ty==='td'?1:gn&&y>=10?.75:gn&&y>=4?.38:0,defGood=['int','fum','sack'].includes(ty)?.95:ty==='stuff'||gn&&y<=0?.6:ty==='inc'?.35:0,offHome=o.off===o.home;if(offGood)VG.fans.cheer(offHome?'home':'away',offGood);if(defGood)VG.fans.cheer(offHome?'away':'home',defGood);if(ty==='td')VG.fans.hype(.75)}
    if(c&&['gain','sack','stuff','run','fum'].includes(ty)){let b=null,m=9;for(const a of sim.A)if(a.s!==c.s&&a!==c){const d=hy(a.x-c.x,a.d-c.d);if(d<m){m=d;b=a}}
     const cf=figs[sim.A.indexOf(c)],cu=cf&&cf.userData;if(b&&m<4.5){const bu=figs[sim.A.indexOf(b)].userData;ctx.tk={c,b,dir:Math.atan2(-(cu.vz2+(cu.z-bu.z)*1.5),cu.vx2*.3+(cu.x-bu.x)*1.5+.01),t0:now}}else if(cu)ctx.tk={c,b:null,dir:cu.ry,t0:now}}
    if(ty==='inc'&&ctx.lb)ctx.miss=ctx.lb.r;if(ty==='td'||ty==='int')ctx.cel=ty==='int'?(ctx.lb&&ctx.lb.r&&sim.A.find(a=>a.s==='D'&&hy(a.x-ctx.lb.x,a.d-ctx.lb.d)<2.5))||null:c}
   const tk=ctx.tk,te=tk?(now-tk.t0)/1000:0,B=sim.ball,bw=B?[losX+B.d0+(B.d-B.d0)*Math.min(1,B.t/B.T),(B.x0+(B.x-B.x0)*Math.min(1,B.t/B.T))*ZS]:null,cr=ctx.lc,crW=cr?[losX+cr.d,cr.x*ZS]:[losX,0];
   sim.A.forEach((q,i)=>{const f=figs[i],u=f.userData,isO=q.s!=='D',tm=isO?ctx.offT:ctx.defT,home=isO?o.offHome:!o.offHome,num=numFor(q,i),dk=tm.p+home+num;if(u.dk!==dk){dress(f,tm,home,num,pgH(num+tm.p)%5);u.dk=dk}
    /* smooth the sim's path: a soft spring takes out the jitter, then speed and facing come from the smoothed path */
    let x=losX+q.d,z=q.x*ZS;if(u.bl&&u.bl.on){u.bl.t+=dt/.9;const e=ease(Math.min(1,u.bl.t));x=u.bl.x+(x-u.bl.x)*e;z=u.bl.z+(z-u.bl.z)*e;if(u.bl.t>=1)u.bl=null}else u.bl=null;
    if(tk&&q===tk.b&&te<.3){const k=ease(Math.min(1,te/.2));x+=(crW[0]-Math.cos(tk.dir)*.7-x)*k;z+=(crW[1]+Math.sin(tk.dir)*.7-z)*k}
    if(u.x==null||!sim.live&&!sim.over&&!u.bl){u.x=x;u.z=z}else{u.x=damp(u.x,x,u.bl?40:15,dt);u.z=damp(u.z,z,u.bl?40:15,dt)}
    const vx=dt>0&&u.px!=null?(u.x-u.px)/dt:0,vz=dt>0&&u.px!=null?(u.z-u.pz)/dt:0;u.px=u.x;u.pz=u.z;u.vx2=damp(u.vx2||0,vx,10,dt);u.vz2=damp(u.vz2||0,vz,10,dt);const sp=Math.hypot(u.vx2,u.vz2),acc=(sp-(u.sp||0))/Math.max(dt,1e-3);u.sp=sp;u.x=u.x;u.z=u.z;
    const t={...J0},live=sim.live&&!sim.over,eng=live&&q.eng,isQB=q===sim.qb,car=q===cr&&live&&!(isQB&&!sim.scr&&!sim.thrown&&!sim.car),faceBall=Math.atan2(-((bw?bw[1]:crW[1])-u.z),(bw?bw[0]:crW[0])-u.x);
    let back=false,face=null,rate=16;
    /* which way he faces */
    if(eng){const e=eng;face=Math.atan2(-(e.x*ZS-u.z),losX+e.d-u.x)}
    else if(live&&!isO&&sp<6.5&&u.vx2>.6&&q.role!=='DL'&&!sim.thrown&&(!cr||cr===sim.qb)){back=true;face=Math.PI}
    else if(live&&isQB&&!sim.scr&&!sim.thrown&&u.vx2<-.4){back=true;face=0}
    else if(sp>1.3)face=Math.atan2(-u.vz2,u.vx2);
    else if(live||sim.over)face=isO&&!sim.over?0:faceBall;
    else face=isO?0:Math.PI;
    if(face!=null)turn(u,face,sp>4?7:5,dt);
    /* stride: cadence and length grow with speed */
    u.ph+=dt*Math.min(15,1.4+sp*1.8)*(back?1.15:1);const s=Math.min(1,sp/7.2);
    if(!sim.live&&!sim.over){Object.assign(t,STN[stanceOf(q,isO)]);if(u.bl){gait(t,Math.min(1,sp/6),u.ph,false)}else t.lean+=Math.sin(now/700+i)*.02}
    else if(sp>.35||eng)gait(t,eng?.32:s,u.ph,back);
    if(!sim.live&&!sim.over){}else if(!eng&&sp<.35&&live&&!isQB){Object.assign(t,STN[q.role==='OL'?'two':stanceOf(q,isO)==='three'?'two':stanceOf(q,isO)]);t.lean*=.7}
    t.lean+=Math.max(-.12,Math.min(.12,-acc*.012));
    /* blocks: hands locked out, low, feet churning */
    if(eng){t.lean=-.55;t.sl=t.sr=1.42;t.el=t.er=.28;t.xl=t.xr=-.02;t.hdz=.35;t.kl-=.3;t.kr-=.3;const bob=Math.sin(now/90+i)*.06;u.x+=Math.cos(u.ry)*bob*dt*4}
    /* the quarterback: ball up by the ear, then the throw */
    if(isQB&&live&&!sim.thrown&&!sim.scr&&sim.car===q){t.sl=.42;t.el=1.6;t.sr=.5;t.er=1.65;t.xl=t.xr=-.38}
    if(ctx.thr===q&&ctx.throwT){const p=(now-ctx.throwT)/1000;if(p<.55){const k=Math.min(1,p/.18),w=p<.05?0:Math.min(1,(p-.05)/.12);t.sr=-.5+(1.5)*w+(p>.17?.4*Math.min(1,(p-.17)/.2):0);t.xr=1.4-1.0*w;t.er=1.7-1.35*w;t.tw=.55-1.05*k;t.sl=.75;t.el=1.1;t.xl=.35;t.lean=-.2-.25*w;rate=26}}
    /* carrying: ball tucked high and tight in the outside arm */
    if(car&&!(isQB&&!sim.scr)||car&&sim.scr){const sd=q.x>0?1:0;t[sd?'sr':'sl']=.3;t[sd?'er':'el']=2.15;t[sd?'xr':'xl']=.02;u.tuck=sd}else u.tuck=-1;
    /* the catch: hands up and out to the ball; a defender in the area goes up with him */
    if(B&&live&&B.T-B.t<.55&&(q===B.r||!isO&&hy(B.x-q.x,B.d-q.d)<2.6)){const k=1-Math.max(0,(B.T-B.t-.15)/.4);t.sl=t.sr=.6+1.8*k;t.el=t.er=.3;t.xl=t.xr=.22;t.hdz=.5*k;t.lean=-.1;rate=20}
    /* knocked down or stumbling */
    const hit=live&&q.stun>0;if(hit&&q.stun>.95&&!u.down){u.down=1;u.fdir=Math.atan2(u.vz2,-u.vx2+.01)+(Math.random()-.5);u.upAt=0}
    if(hit&&q.stun<=.95){t.lean=.16;t.sl=.75;t.sr=.35;t.xl=.5;t.xr=.38;t.el=t.er=.7;t.kl-=.35;t.kr-=.25;t.hdz=-.15}
    if(u.down&&live&&q.stun<=0)u.down=0;
    /* the end of the play: the tackle, the celebration, the frustration */
    if(sim.over){const ty=ctx.endType;
     if(tk&&q===tk.b){if(te<.35){t.lean=-1.0;t.sl=t.sr=1.55;t.el=t.er=.7;t.xl=t.xr=-.25;t.hl=.9;t.kl=-.3;t.hr=-.35;t.kr=-.9;rate=22}if(te>.14&&!u.down){u.down=1;u.fdir=tk.dir;u.fv=1.2}}
     else if(tk&&q===tk.c){t.sl=.3;t.el=2.1;if(te>(tk.b?.08:.02)&&!u.down){u.down=1;u.fdir=tk.dir;u.fv=tk.b?1.6:.6}}
     else if(ctx.cel===q){t.sr=3.0;t.er=.15;t.xr=.2;t.sl=-.3;t.el=1.4}
     else if(ty==='td'&&!isO&&sp<2.5){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75;t.lean=.05;t.hdz=-.25}
     else if(ty==='inc'&&q===ctx.miss){t.sl=t.sr=2.7;t.el=t.er=2.25;t.xl=t.xr=.55;t.hdz=.25}
     else if(ty==='td'&&isO&&sp<3){t.sl=t.sr=2.9;t.el=t.er=.25;t.xl=t.xr=.35}}
    /* going down: knees and hips give, the free arms reach out to break the fall */
    if(u.down){t.hl=t.hr=.6;t.kl=-1.05;t.kr=-.65;t.lean=-.35;if(!(tk&&q===tk.b&&te<.35)){if(u.tuck!==0){t.sl=1.7;t.el=.35;t.xl=.3}if(u.tuck!==1){t.sr=1.7;t.er=.35;t.xr=.3}}rate=10}
    /* head: eyes on the ball */
    if(sim.live||sim.over){let d=faceBall-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));t.hdy=Math.max(-1.1,Math.min(1.1,d))}
    f.position.set(u.x,0,u.z);f.rotation.set(0,u.ry,0);
    /* lean into the turn */
    u.bank=damp(u.bank||0,Math.max(-.28,Math.min(.28,(u.yr||0)*sp*-.02)),8,dt);u.hips.rotation.x=u.bank;
    apply(f,t,dt,rate)});
   /* the ball: under center, in his hands, or in the air with a spiral */
   if(B){const qq=Math.min(1,B.t/B.T),bx=B.x0+(B.x-B.x0)*qq,bd=B.d0+(B.d-B.d0)*qq,hh=Math.sin(qq*Math.PI)*B.L*.16+1.95-qq*.6;ball.position.set(losX+bd,hh,bx*ZS);ball.rotation.set(now/40,Math.atan2(-(B.x-B.x0)*ZS,B.d-B.d0),(.5-qq)*.7,'YZX')}
   else{const c=sim.car||(sim.live?sim.qb:null)||(sim.over&&!['inc','int','td'].includes(ctx.endType)?ctx.lc:null)||(ctx.endType==='td'?ctx.lc:null);const f=c&&figs[sim.A.indexOf(c)];
    if(f){f.updateMatrixWorld(true);const u=f.userData,G_=u.parts.glove;if(u.tuck>=0)G_[u.tuck].getWorldPosition(ball.position);else{G_[0].getWorldPosition(ball.position);G_[1].getWorldPosition(V3);ball.position.add(V3).multiplyScalar(.5)}ball.rotation.set(0,u.ry,.5)}else{ball.position.set(losX+.05,.16,0);ball.rotation.set(0,0,0)}}
   const me=sim.u;ring.visible=!!me;if(me){ring.position.set(losX+me.d,.11,me.x*ZS);ring.material.opacity=.75+Math.sin(now/260)*.2}const car=sim.car&&sim.live&&sim.car!==me?sim.car:null;cring.visible=!!car;if(car)cring.position.set(losX+car.d,.11,car.x*ZS);
   /* broadcast camera: eases in from wherever it was, follows the ball, and pushes in when the play is over */
   frameCam(w,h,port?50:40);const end=sim.over?Math.min(1,(1-Math.max(0,sim.stopT))*1.2):0,fx=losX+focus.d,want=(me?focus.x*.4+me.x*.6:focus.x)*ZS*(port?.8:.62);
   const back=(port?23:17)-end*(port?5:4),up=(port?14:9.5)-end*(port?3:2.5),k=sim.live?3.2:2.2;
   if(!ctx.cam)ctx.cam={lx:cam.position.x+14,lz:0};cam.position.set(damp(cam.position.x,fx-back,k,dt),damp(cam.position.y,up,k,dt),damp(cam.position.z,want*.8,k,dt));
   ctx.cam.lx=damp(ctx.cam.lx,fx+(port?10:7),k*1.3,dt);ctx.cam.lz=damp(ctx.cam.lz,want,k*1.3,dt);cam.lookAt(ctx.cam.lx,0,ctx.cam.lz);cam.updateMatrixWorld();
   draw(now,dt)},
  /* screen position, relative to the element given, of a spot on the field (x across, d downfield, y up) */
  proj(x,d,y){if(!ctx)return[0,0];const v=new (T_().Vector3)(ctx.losX+d,y||0,x*ZS).project(cam);return[(v.x+1)/2*ctx.w+(ctx.ox||0),(1-v.y)/2*ctx.h+(ctx.oy||0),v.z<1]},
  get on(){return!!(R&&host&&R.domElement.isConnected)},get dbg(){return{figs,ctx}}}})();
/* the stadium goes up as soon as a game screen opens */
{const _b=board;board=function(...a){try{vgLoad().catch(()=>{})}catch(e){}const r=_b.apply(this,a);try{const b=$('.board');if(b&&window.THREE)GM3.prestage(b)}catch(e){}return r}}
