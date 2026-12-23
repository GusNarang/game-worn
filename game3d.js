/* Live snaps in 3D. The home team's real stadium fills the whole game screen behind the score bug and the controls,
   and stays there between snaps (dimmed, with the camera drifting) so the game flows from play to play.
   During a snap a broadcast camera rides behind the offense; players are in their team's uniforms with numbers,
   run with real strides, crouch in their stance and go down when they're hit.
   play.js runs the play and draws the reads on top; without WebGL it keeps its flat diagram. */
const GM3=(()=>{let R=null,PP=null,W=null,key='',fail=false,cam=null,figs=[],ball=null,los=null,fdl=null,ring=null,cring=null,last=0,host=null,raf=0,liveAt=0,ctx=null;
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
  const hips=new T.Group();hips.position.y=.98;g.add(hips);const P={j:[],p:[],sock:[],shoe:[],h:[],st:[],mask:[],glove:[],skin:[],num:[]};
  const legs=[];for(const s of[-1,1]){const hp=new T.Group();hp.position.set(0,0,s*.12);hips.add(hp);P.p.push(mk(G_.thigh,hp,0,-.24,0));const kn=new T.Group();kn.position.y=-.48;hp.add(kn);P.sock.push(mk(G_.shin,kn,0,-.22,0));const an=new T.Group();an.position.y=-.45;kn.add(an);P.shoe.push(mk(G_.shoe,an,.06,-.02,0));legs.push({hp,kn,an})}
  const up=new T.Group();hips.add(up);const hp_=mk(G_.hip,up,0,.02,0);hp_.scale.set(1,1,1.1);P.p.push(hp_);const tor=mk(G_.torso,up,0,.36,0);tor.scale.set(.85,1,1.12);P.j.push(tor);
  const pad=mk(G_.pad,up,0,.62,0);pad.scale.set(.95,.48,1.45);P.j.push(pad);
  const arms=[];for(const s of[-1,1]){const sh=new T.Group();sh.position.set(0,.6,s*.36);up.add(sh);P.j.push(mk(G_.up,sh,0,-.17,0));const el=new T.Group();el.position.y=-.36;sh.add(el);P.skin.push(mk(G_.fore,el,0,-.15,0));P.glove.push(mk(G_.hand,el,0,-.31,0));arms.push({sh,el})}
  P.skin.push(mk(G_.neck,up,0,.76,0));const hd=new T.Group();hd.position.y=.94;up.add(hd);const hl=mk(G_.helm,hd,0,0,0);hl.scale.set(1.08,1,.95);P.h.push(hl);P.st.push(mk(G_.strp,hd,-.01,.178,0));
  for(const y of[-.02,-.08])P.mask.push(mk(G_.bar,hd,.2,y,0));{const v=mk(G_.bar,hd,.2,-.05,0);v.rotation.x=Math.PI/2;v.scale.z=.45;P.mask.push(v)}
  for(const s of[1,-1]){const n=mk(G_.num,up,s*.215,.36,0);n.rotation.y=s>0?Math.PI/2:-Math.PI/2;n.castShadow=false;P.num.push(n)}
  g.userData={hips,up,hd,legs,arms,parts:P,ph:Math.random()*6,px:null,pz:null,ry:0,lean:0,crouch:0,fall:0,bl:null,stride:0};return g}
 function dress(f,tm,home,num,skin){const u=f.userData,M=mats(tm,home),P=u.parts;for(const k of['j','p','sock','shoe','h','st','mask','glove'])P[k].forEach(m=>m.material=M[k]);
  SKM=SKM||SKIN.map(c=>new (T_().MeshStandardMaterial)({color:c,roughness:.6}));P.skin.forEach(m=>m.material=SKM[skin%SKIN.length]);P.num.forEach(m=>m.material=numMat(num,M.num,M.numE))}
 const numFor=(q,i)=>{if(q===ctx.me)return String(S.num);if(q.mt&&q.mt.num)return String(q.mt.num);const h=pgH(q.role+i+ctx.o.def),r={OL:[50,79],QB:[3,17],RB:[20,34],WR:[80,89],TE:[81,88],DL:[90,99],LB:[40,58],CB:[20,39],S:[21,45]}[q.role]||[1,99];return String(r[0]+h%(r[1]-r[0]+1))};
 /* a body in motion: stride, crouch, lean and the fall when he's hit */
 function pose(f,sp,dt,o={}){const u=f.userData,L=u.legs,A=u.arms;u.stride=damp(u.stride,Math.min(1,sp/6.5),8,dt);const s=u.stride,ph=u.ph;
  u.crouch=damp(u.crouch,o.crouch?1:0,6,dt);const c=u.crouch;u.fall=damp(u.fall,o.down?1:0,9,dt);
  for(let i=0;i<2;i++){const sw=Math.sin(ph+(i?Math.PI:0)),hip=sw*.8*s+c*1.05,knee=-(Math.max(0,-Math.sin(ph+(i?Math.PI:0)+.9))*1.4*s+.2*s)-c*1.6;L[i].hp.rotation.z=hip;L[i].kn.rotation.z=knee;L[i].an.rotation.z=-(hip+knee)*.7+.05;
   A[i].sh.rotation.z=-sw*.85*s+c*(i?1.05:.25)+(o.breathe?Math.sin(ph+i)*.03:0);A[i].sh.rotation.x=(i?-1:1)*(.14+.06*s);A[i].el.rotation.z=.25+1.15*s+c*.15}
  u.lean=damp(u.lean,-.22*s-c*.8,7,dt);u.up.rotation.z=u.lean;u.hd.rotation.z=-u.lean*.6;
  u.hips.position.y=.98-c*.36+Math.abs(Math.cos(ph))*.07*s+(o.breathe?Math.sin(ph*.7)*.008:0);
  f.rotation.z=-1.5*u.fall;f.position.y=.22*u.fall}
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
 function idle(now){raf=0;if(!R||!host||!R.domElement.isConnected){host=null;return}raf=requestAnimationFrame(idle);if(document.hidden||now-liveAt<150)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  const [w,h]=size(),port=h>w*1.05;frameCam(w,h,port?52:42);const t=now/1000,lx=ctx?ctx.losX:50,a=(calmMotion()?0:Math.sin(t*.06)*.55)-.35,dist=port?34:30;
  cam.position.set(damp(cam.position.x,lx-Math.cos(a)*dist,1.2,dt),damp(cam.position.y,port?20:13,1.2,dt),damp(cam.position.z,Math.sin(a)*dist,1.2,dt));cam.lookAt(lx+6,0,0);
  figs.forEach(f=>{if(!f.visible)return;f.userData.ph+=dt*.8;pose(f,0,dt,{breathe:1})});draw(now,dt)}
 function stage(board,o){if(!window.THREE||fail||typeof vgWorld!=='function'||!renderer())return false;try{world(o.home,o.tod)}catch(e){console.error(e);fail=true;return false}
  if(host!==board||!R.domElement.isConnected){host=board;board.prepend(R.domElement)}board.classList.add('g3');if(!raf)raf=requestAnimationFrame(idle);return true}
 return{
  todFor,
  /* called when the game screen opens, so the stadium is already there before the first snap */
  prestage(board){try{if(typeof G==='undefined'||!G||!G.opp||!window.THREE)return;stage(board,{home:G.home?S.team:G.opp,tod:todFor(G.opp)})}catch(e){}},
  attach(el,o){const board=el.closest('.board');if(!board||!stage(board,o))return null;
   ctx={o,losX:50-o.left,offT:TEAMS[o.off],defT:TEAMS[o.def],col:o.col,me:null,cam:null};ring.material.color.set(o.col||'#fff');los.position.x=ctx.losX;fdl.visible=o.togo<o.left;fdl.position.x=ctx.losX+o.togo;
   for(const f of figs)f.userData.bl={x:f.position.x,z:f.position.z,t:0,on:f.visible&&f.userData.px!=null};return ctx},
  frame(sim,focus,now,el){if(!ctx||!R||!host)return;liveAt=now;const {losX,o}=ctx,dt=Math.min(.05,(now-(last||now))/1000);last=now;ctx.me=sim.u;
   const [w,h]=size(),port=h>w*1.05;ctx.w=w;ctx.h=h;if(el){const cr=R.domElement.getBoundingClientRect(),er=el.getBoundingClientRect();ctx.ox=cr.left-er.left;ctx.oy=cr.top-er.top}
   while(figs.length<sim.A.length){const f=fig();figs.push(f);W.scene.add(f)}figs.forEach((f,i)=>f.visible=i<sim.A.length);
   sim.A.forEach((q,i)=>{const f=figs[i],u=f.userData,isO=q.s!=='D',tm=isO?ctx.offT:ctx.defT,home=isO?o.offHome:!o.offHome,num=numFor(q,i),dk=tm.p+home+num;if(u.dk!==dk){dress(f,tm,home,num,pgH(num+tm.p)%5);u.dk=dk}
    let x=losX+q.d,z=q.x*ZS;if(u.bl&&u.bl.on){u.bl.t+=dt/.9;const e=ease(Math.min(1,u.bl.t));x=u.bl.x+(x-u.bl.x)*e;z=u.bl.z+(z-u.bl.z)*e;if(u.bl.t>=1)u.bl=null}else u.bl=null;
    let vx=0,vz=0;if(u.px!=null&&dt>0){vx=(x-u.px)/dt;vz=(z-u.pz)/dt}u.px=x;u.pz=z;const sp=Math.hypot(vx,vz);
    if(sp>.8){const ry=Math.atan2(-vz,vx);let d=ry-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));u.ry+=d*Math.min(1,dt*9)}else if(!sim.live&&!u.bl){let d=(isO?0:Math.PI)-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));u.ry+=d*Math.min(1,dt*6)}
    u.ph+=dt*Math.min(13,1.2+sp*1.55);f.position.set(x,0,z);f.rotation.set(0,u.ry,0);
    pose(f,sp,dt,{crouch:!sim.live&&!u.bl&&(q.role==='OL'||q.role==='DL'),down:q.stun>0||!!(sim.over&&q===sim.car&&!['td','inc'].includes(sim.over.type)&&sim.stopT<.6)})});
   /* the ball: under center, carried, or in the air with a spiral */
   const B=sim.ball;if(B){const qq=Math.min(1,B.t/B.T),bx=B.x0+(B.x-B.x0)*qq,bd=B.d0+(B.d-B.d0)*qq,hh=Math.sin(qq*Math.PI)*B.L*.16+1.75;ball.position.set(losX+bd,hh,bx*ZS);ball.rotation.set(now/40,Math.atan2(-(B.x-B.x0)*ZS,B.d-B.d0),(.5-qq)*.7,'YZX')}
   else{const c=sim.car||(sim.live?sim.qb:null);if(c){const f=figs[sim.A.indexOf(c)],ry=f?f.userData.ry:0;ball.position.set(losX+c.d+Math.cos(ry)*.18-Math.sin(ry)*.28,c.stun>0?.3:1.28,c.x*ZS-Math.sin(ry)*.18-Math.cos(ry)*.28);ball.rotation.set(0,ry,.35)}else{ball.position.set(losX+.05,.16,0);ball.rotation.set(0,0,0)}}
   const me=sim.u;ring.visible=!!me;if(me){ring.position.set(losX+me.d,.11,me.x*ZS);ring.material.opacity=.75+Math.sin(now/260)*.2}const car=sim.car&&sim.live&&sim.car!==me?sim.car:null;cring.visible=!!car;if(car)cring.position.set(losX+car.d,.11,car.x*ZS);
   /* broadcast camera: eases in from wherever it was, follows the ball, and pushes in when the play is over */
   frameCam(w,h,port?50:40);const end=sim.over?Math.min(1,(1-Math.max(0,sim.stopT))*1.2):0,fx=losX+focus.d,want=(me?focus.x*.4+me.x*.6:focus.x)*ZS*(port?.8:.62);
   const back=(port?23:17)-end*(port?5:4),up=(port?14:9.5)-end*(port?3:2.5),k=sim.live?3.2:2.2;
   if(!ctx.cam)ctx.cam={lx:cam.position.x+14,lz:0};cam.position.set(damp(cam.position.x,fx-back,k,dt),damp(cam.position.y,up,k,dt),damp(cam.position.z,want*.8,k,dt));
   ctx.cam.lx=damp(ctx.cam.lx,fx+(port?10:7),k*1.3,dt);ctx.cam.lz=damp(ctx.cam.lz,want,k*1.3,dt);cam.lookAt(ctx.cam.lx,0,ctx.cam.lz);cam.updateMatrixWorld();
   draw(now,dt)},
  /* screen position, relative to the element given, of a spot on the field (x across, d downfield, y up) */
  proj(x,d,y){if(!ctx)return[0,0];const v=new (T_().Vector3)(ctx.losX+d,y||0,x*ZS).project(cam);return[(v.x+1)/2*ctx.w+(ctx.ox||0),(1-v.y)/2*ctx.h+(ctx.oy||0),v.z<1]},
  get on(){return!!(R&&host&&R.domElement.isConnected)}}})();
/* the stadium goes up as soon as a game screen opens */
{const _b=board;board=function(...a){try{vgLoad().catch(()=>{})}catch(e){}const r=_b.apply(this,a);try{const b=$('.board');if(b&&window.THREE)GM3.prestage(b)}catch(e){}return r}}
